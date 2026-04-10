use db_core::{DbContext, error::BizError};
use repo::table::{
    consultation::ConsultationService, doctor::DoctorService, medication::MedicationService,
    prescription::PrescriptionService, user::UserService,
};
use uuid::Uuid;

use crate::dto::prescription::{
    AcceptPrescriptionRequest, CreatePrescriptionRequest, PrescriptionDetail, PrescriptionItem,
};

pub struct PrescriptionApi {
    prescription_svc: PrescriptionService,
    consultation_svc: ConsultationService,
    doctor_svc: DoctorService,
    medication_svc: MedicationService,
    user_svc: UserService,
}

impl PrescriptionApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            prescription_svc: PrescriptionService::new(db.clone()),
            consultation_svc: ConsultationService::new(db.clone()),
            doctor_svc: DoctorService::new(db.clone()),
            medication_svc: MedicationService::new(db.clone()),
            user_svc: UserService::new(db),
        }
    }

    pub async fn create_doctor_prescription(
        &self,
        req: CreatePrescriptionRequest,
    ) -> Result<PrescriptionDetail, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let doctor = self
            .doctor_svc
            .get_by_user_id(user.id)
            .await?
            .ok_or_else(|| BizError::new(4041, "doctor profile not found".to_owned()))?;

        if req.items.is_empty() {
            return Err(BizError::new(
                4001,
                "prescription items cannot be empty".to_owned(),
            ));
        }

        let consultation_id = Uuid::parse_str(&req.consultation_id)
            .map_err(|e| BizError::new(4001, format!("invalid consultation_id: {e}")))?;

        let consultation = self
            .consultation_svc
            .get_by_id(consultation_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "consultation not found".to_owned()))?;

        if consultation.doctor_id != doctor.id {
            return Err(BizError::new(
                4031,
                "no permission to create prescription for this consultation".to_owned(),
            ));
        }

        if self
            .prescription_svc
            .get_by_consultation_id(consultation_id)
            .await?
            .is_some()
        {
            return Err(BizError::new(
                4091,
                "prescription already exists for this consultation".to_owned(),
            ));
        }

        let created = self
            .prescription_svc
            .create(repo::table::prescription::CreatePrescriptionInput {
                consultation_id,
                patient_id: consultation.patient_id,
                doctor_id: consultation.doctor_id,
                diagnosis: req.diagnosis,
                method: req.method,
                doses: req.doses,
                cooking_method: req.cooking_method,
                precautions: req.precautions,
                advice: req.advice,
                items: req
                    .items
                    .into_iter()
                    .map(|i| repo::table::prescription::CreatePrescriptionItemInput {
                        item_type: i.item_type,
                        medicine_name: i.medicine_name,
                        dosage_text: i.dosage_text,
                        unit: i.unit,
                        usage_text: i.usage_text,
                        sort_order: i.sort_order,
                    })
                    .collect(),
            })
            .await?;

        self.get_detail_by_model(created).await
    }

    pub async fn list_patient_prescriptions(
        &self,
        auth_user_id: &str,
        status: Option<&str>,
    ) -> Result<Vec<PrescriptionDetail>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let patient = self.user_svc.ensure_patient_profile(user.id).await?;

        let rows = self
            .prescription_svc
            .list_by_patient(patient.id, status)
            .await?;

        let mut out = Vec::with_capacity(rows.len());
        for row in rows {
            out.push(self.get_detail_by_model(row).await?);
        }

        Ok(out)
    }

    pub async fn get_prescription_detail(
        &self,
        auth_user_id: &str,
        prescription_id: &str,
    ) -> Result<PrescriptionDetail, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let prescription_id = Uuid::parse_str(prescription_id)
            .map_err(|e| BizError::new(4001, format!("invalid prescription_id: {e}")))?;

        let row = self
            .prescription_svc
            .get_by_id(prescription_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "prescription not found".to_owned()))?;

        self.ensure_prescription_access(user.id, &row).await?;
        self.get_detail_by_model(row).await
    }

    pub async fn accept_patient_prescription(
        &self,
        req: AcceptPrescriptionRequest,
        prescription_id: &str,
    ) -> Result<PrescriptionDetail, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let patient = self.user_svc.ensure_patient_profile(user.id).await?;

        let prescription_id = Uuid::parse_str(prescription_id)
            .map_err(|e| BizError::new(4001, format!("invalid prescription_id: {e}")))?;

        let prescription = self
            .prescription_svc
            .get_by_id(prescription_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "prescription not found".to_owned()))?;

        if prescription.patient_id != patient.id {
            return Err(BizError::new(
                4031,
                "no permission to accept this prescription".to_owned(),
            ));
        }

        match req.delivery_type.as_str() {
            "pharmacy" | "drugstore" => {
                if req
                    .shipping_address
                    .as_deref()
                    .unwrap_or_default()
                    .trim()
                    .is_empty()
                    || req
                        .receiver_name
                        .as_deref()
                        .unwrap_or_default()
                        .trim()
                        .is_empty()
                    || req
                        .receiver_phone
                        .as_deref()
                        .unwrap_or_default()
                        .trim()
                        .is_empty()
                {
                    return Err(BizError::new(
                        4001,
                        "shipping_address/receiver_name/receiver_phone are required".to_owned(),
                    ));
                }
            }
            "pickup" => {}
            _ => {
                return Err(BizError::new(
                    4001,
                    "invalid delivery_type, must be pharmacy/drugstore/pickup".to_owned(),
                ));
            }
        }

        if prescription.status != "issued" {
            return Err(BizError::new(
                4091,
                "only issued prescriptions can be accepted".to_owned(),
            ));
        }

        let updated = self
            .prescription_svc
            .update_status(prescription_id, "accepted")
            .await?
            .ok_or_else(|| BizError::new(4041, "prescription not found".to_owned()))?;

        if self
            .medication_svc
            .get_plan_by_prescription(updated.id)
            .await?
            .is_none()
        {
            let total_doses = updated
                .doses
                .as_deref()
                .and_then(|s| s.trim().parse::<i32>().ok());

            let _ = self
                .medication_svc
                .create_plan(repo::table::medication::CreateMedicationPlanInput {
                    prescription_id: updated.id,
                    start_date: None,
                    end_date: None,
                    total_doses,
                    reminder_scheme: None,
                })
                .await?;
        }

        self.get_detail_by_model(updated).await
    }

    async fn ensure_prescription_access(
        &self,
        user_id: Uuid,
        prescription: &repo::entity::prescriptions::Model,
    ) -> Result<(), BizError> {
        let roles = self.user_svc.list_roles(user_id).await?;
        if roles.iter().any(|r| r == "admin") {
            return Ok(());
        }

        if let Some(doctor) = self.doctor_svc.get_by_user_id(user_id).await? {
            if doctor.id == prescription.doctor_id {
                return Ok(());
            }
        }

        if let Some(patient) = self
            .user_svc
            .find_patient_profile_by_id(prescription.patient_id)
            .await?
        {
            if patient.user_id == user_id {
                return Ok(());
            }
        }

        Err(BizError::new(
            4031,
            "no permission to access this prescription".to_owned(),
        ))
    }

    async fn get_detail_by_model(
        &self,
        model: repo::entity::prescriptions::Model,
    ) -> Result<PrescriptionDetail, BizError> {
        let items = self
            .prescription_svc
            .list_items_by_prescription(model.id)
            .await?
            .into_iter()
            .map(|item| PrescriptionItem {
                item_id: item.id.to_string(),
                item_type: item.item_type,
                medicine_name: item.medicine_name,
                dosage_text: item.dosage_text,
                unit: item.unit,
                usage_text: item.usage_text,
                sort_order: item.sort_order,
            })
            .collect();

        Ok(PrescriptionDetail {
            prescription_id: model.id.to_string(),
            consultation_id: model.consultation_id.to_string(),
            patient_id: model.patient_id.to_string(),
            doctor_id: model.doctor_id.to_string(),
            diagnosis: model.diagnosis,
            method: model.method,
            doses: model.doses,
            cooking_method: model.cooking_method,
            precautions: model.precautions,
            advice: model.advice,
            status: model.status,
            issued_at: model.issued_at.map(|t| t.to_string()),
            created_at: model.created_at.to_string(),
            updated_at: model.updated_at.to_string(),
            items,
        })
    }
}
