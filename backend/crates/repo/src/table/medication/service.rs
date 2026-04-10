use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition, JsonValue};
use time::{Date, OffsetDateTime};
use uuid::Uuid;

use crate::entity::{medication_logs, medication_plans};

impl_repository!(
    MedicationPlansRepo,
    medication_plans::Entity,
    medication_plans::Model
);
impl_repository!(
    MedicationLogsRepo,
    medication_logs::Entity,
    medication_logs::Model
);

pub struct MedicationService {
    plan_repo: MedicationPlansRepo,
    log_repo: MedicationLogsRepo,
}

pub struct CreateMedicationPlanInput {
    pub prescription_id: Uuid,
    pub start_date: Option<Date>,
    pub end_date: Option<Date>,
    pub total_doses: Option<i32>,
    pub reminder_scheme: Option<JsonValue>,
}

pub struct CreateMedicationLogInput {
    pub plan_id: Uuid,
    pub patient_id: Uuid,
    pub taken_at: Option<OffsetDateTime>,
    pub status: String,
    pub feedback: Option<String>,
}

impl MedicationService {
    pub fn new(db: DbContext) -> Self {
        Self {
            plan_repo: MedicationPlansRepo::new(db.clone()),
            log_repo: MedicationLogsRepo::new(db),
        }
    }

    pub async fn create_plan(
        &self,
        input: CreateMedicationPlanInput,
    ) -> BizResult<medication_plans::Model> {
        let active = medication_plans::ActiveModel {
            id: Set(Uuid::new_v4()),
            prescription_id: Set(input.prescription_id),
            start_date: Set(input.start_date),
            end_date: Set(input.end_date),
            total_doses: Set(input.total_doses),
            reminder_scheme: Set(input.reminder_scheme),
            status: Set("active".to_owned()),
        };
        self.plan_repo.insert(active).await.map_err(Into::into)
    }

    pub async fn get_plan_by_id(&self, id: Uuid) -> BizResult<Option<medication_plans::Model>> {
        self.plan_repo.find_by_id(id).await.map_err(Into::into)
    }

    pub async fn get_plan_by_prescription(
        &self,
        prescription_id: Uuid,
    ) -> BizResult<Option<medication_plans::Model>> {
        let mut rows = self
            .plan_repo
            .find_with_filter(
                Condition::all().add(medication_plans::Column::PrescriptionId.eq(prescription_id)),
            )
            .await?;
        Ok(rows.drain(..).next())
    }

    pub async fn list_plans_by_prescriptions(
        &self,
        prescription_ids: &[Uuid],
        status: Option<&str>,
    ) -> BizResult<Vec<medication_plans::Model>> {
        if prescription_ids.is_empty() {
            return Ok(Vec::new());
        }

        let mut cond = Condition::all()
            .add(medication_plans::Column::PrescriptionId.is_in(prescription_ids.iter().copied()));
        if let Some(status) = status {
            cond = cond.add(medication_plans::Column::Status.eq(status.to_owned()));
        }

        self.plan_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn create_log(
        &self,
        input: CreateMedicationLogInput,
    ) -> BizResult<medication_logs::Model> {
        let active = medication_logs::ActiveModel {
            id: Set(Uuid::new_v4()),
            plan_id: Set(input.plan_id),
            patient_id: Set(input.patient_id),
            taken_at: Set(input.taken_at),
            status: Set(input.status),
            feedback: Set(input.feedback),
            created_at: Set(OffsetDateTime::now_utc()),
        };
        self.log_repo.insert(active).await.map_err(Into::into)
    }
}
