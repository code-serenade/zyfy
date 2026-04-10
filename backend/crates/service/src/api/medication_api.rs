use db_core::{DbContext, error::BizError};
use repo::table::{
    medication::MedicationService, prescription::PrescriptionService, user::UserService,
};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::dto::medication::{CreateMedicationLogRequest, MedicationLogItem, MedicationPlanItem};

pub struct MedicationApi {
    medication_svc: MedicationService,
    prescription_svc: PrescriptionService,
    user_svc: UserService,
}

impl MedicationApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            medication_svc: MedicationService::new(db.clone()),
            prescription_svc: PrescriptionService::new(db.clone()),
            user_svc: UserService::new(db),
        }
    }

    pub async fn create_medication_log(
        &self,
        req: CreateMedicationLogRequest,
    ) -> Result<MedicationLogItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let patient = self.user_svc.ensure_patient_profile(user.id).await?;

        let plan_id = Uuid::parse_str(&req.plan_id)
            .map_err(|e| BizError::new(4001, format!("invalid plan_id: {e}")))?;

        let plan = self
            .medication_svc
            .get_plan_by_id(plan_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "medication plan not found".to_owned()))?;

        let prescription = self
            .prescription_svc
            .get_by_id(plan.prescription_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "prescription not found".to_owned()))?;

        if prescription.patient_id != patient.id {
            return Err(BizError::new(
                4031,
                "no permission to submit medication log for this plan".to_owned(),
            ));
        }

        match req.status.as_str() {
            "taken" | "skipped" => {}
            _ => {
                return Err(BizError::new(
                    4001,
                    "invalid status, must be taken/skipped".to_owned(),
                ));
            }
        }

        let taken_at = match req.taken_at {
            Some(ts) => Some(
                OffsetDateTime::parse(&ts, &time::format_description::well_known::Rfc3339)
                    .map_err(|e| BizError::new(4001, format!("invalid taken_at: {e}")))?,
            ),
            None => None,
        };

        let created = self
            .medication_svc
            .create_log(repo::table::medication::CreateMedicationLogInput {
                plan_id,
                patient_id: patient.id,
                taken_at,
                status: req.status,
                feedback: req.feedback,
            })
            .await?;

        Ok(MedicationLogItem {
            log_id: created.id.to_string(),
            plan_id: created.plan_id.to_string(),
            patient_id: created.patient_id.to_string(),
            taken_at: created.taken_at.map(|t| t.to_string()),
            status: created.status,
            feedback: created.feedback,
            created_at: created.created_at.to_string(),
        })
    }

    pub async fn list_medication_plans(
        &self,
        auth_user_id: &str,
        status: Option<&str>,
    ) -> Result<Vec<MedicationPlanItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let patient = self.user_svc.ensure_patient_profile(user.id).await?;

        let prescriptions = self
            .prescription_svc
            .list_by_patient(patient.id, Some("accepted"))
            .await?;

        let ids: Vec<Uuid> = prescriptions.into_iter().map(|p| p.id).collect();
        let plans = self
            .medication_svc
            .list_plans_by_prescriptions(&ids, status)
            .await?;

        Ok(plans
            .into_iter()
            .map(|p| MedicationPlanItem {
                plan_id: p.id.to_string(),
                prescription_id: p.prescription_id.to_string(),
                start_date: p.start_date.map(|d| d.to_string()),
                end_date: p.end_date.map(|d| d.to_string()),
                total_doses: p.total_doses,
                reminder_scheme: p.reminder_scheme,
                status: p.status,
            })
            .collect())
    }
}
