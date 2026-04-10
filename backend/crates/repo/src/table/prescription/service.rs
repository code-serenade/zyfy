use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::entity::{prescription_items, prescriptions};

impl_repository!(
    PrescriptionsRepo,
    prescriptions::Entity,
    prescriptions::Model
);
impl_repository!(
    PrescriptionItemsRepo,
    prescription_items::Entity,
    prescription_items::Model
);

pub struct PrescriptionService {
    prescription_repo: PrescriptionsRepo,
    item_repo: PrescriptionItemsRepo,
}

pub struct CreatePrescriptionInput {
    pub consultation_id: Uuid,
    pub patient_id: Uuid,
    pub doctor_id: Uuid,
    pub diagnosis: Option<String>,
    pub method: Option<String>,
    pub doses: Option<String>,
    pub cooking_method: Option<String>,
    pub precautions: Option<String>,
    pub advice: Option<String>,
    pub items: Vec<CreatePrescriptionItemInput>,
}

pub struct CreatePrescriptionItemInput {
    pub item_type: String,
    pub medicine_name: String,
    pub dosage_text: Option<String>,
    pub unit: Option<String>,
    pub usage_text: Option<String>,
    pub sort_order: i32,
}

impl PrescriptionService {
    pub fn new(db: DbContext) -> Self {
        Self {
            prescription_repo: PrescriptionsRepo::new(db.clone()),
            item_repo: PrescriptionItemsRepo::new(db),
        }
    }

    pub async fn create(&self, input: CreatePrescriptionInput) -> BizResult<prescriptions::Model> {
        let now = OffsetDateTime::now_utc();
        let prescription_id = Uuid::new_v4();

        let active = prescriptions::ActiveModel {
            id: Set(prescription_id),
            consultation_id: Set(input.consultation_id),
            patient_id: Set(input.patient_id),
            doctor_id: Set(input.doctor_id),
            diagnosis: Set(input.diagnosis),
            method: Set(input.method),
            doses: Set(input.doses),
            cooking_method: Set(input.cooking_method),
            precautions: Set(input.precautions),
            advice: Set(input.advice),
            status: Set("issued".to_owned()),
            issued_at: Set(Some(now)),
            created_at: Set(now),
            updated_at: Set(now),
        };

        let created = self.prescription_repo.insert(active).await?;

        for item in input.items {
            let item_active = prescription_items::ActiveModel {
                id: Set(Uuid::new_v4()),
                prescription_id: Set(prescription_id),
                item_type: Set(item.item_type),
                medicine_name: Set(item.medicine_name),
                dosage_text: Set(item.dosage_text),
                unit: Set(item.unit),
                usage_text: Set(item.usage_text),
                sort_order: Set(item.sort_order),
            };
            self.item_repo.insert(item_active).await?;
        }

        Ok(created)
    }

    pub async fn list_by_patient(
        &self,
        patient_id: Uuid,
        status: Option<&str>,
    ) -> BizResult<Vec<prescriptions::Model>> {
        let mut cond = Condition::all().add(prescriptions::Column::PatientId.eq(patient_id));
        if let Some(status) = status {
            cond = cond.add(prescriptions::Column::Status.eq(status.to_owned()));
        }
        self.prescription_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn list_items_by_prescription(
        &self,
        prescription_id: Uuid,
    ) -> BizResult<Vec<prescription_items::Model>> {
        self.item_repo
            .find_with_filter(
                Condition::all()
                    .add(prescription_items::Column::PrescriptionId.eq(prescription_id)),
            )
            .await
            .map_err(Into::into)
    }

    pub async fn get_by_id(&self, id: Uuid) -> BizResult<Option<prescriptions::Model>> {
        self.prescription_repo
            .find_by_id(id)
            .await
            .map_err(Into::into)
    }

    pub async fn get_by_consultation_id(
        &self,
        consultation_id: Uuid,
    ) -> BizResult<Option<prescriptions::Model>> {
        let mut rows = self
            .prescription_repo
            .find_with_filter(
                Condition::all().add(prescriptions::Column::ConsultationId.eq(consultation_id)),
            )
            .await?;
        Ok(rows.drain(..).next())
    }

    pub async fn update_status(
        &self,
        id: Uuid,
        status: &str,
    ) -> BizResult<Option<prescriptions::Model>> {
        let Some(model) = self.prescription_repo.find_by_id(id).await? else {
            return Ok(None);
        };

        let mut active: prescriptions::ActiveModel = model.into();
        active.status = Set(status.to_owned());
        active.updated_at = Set(OffsetDateTime::now_utc());

        let updated = self.prescription_repo.update(active).await?;
        Ok(Some(updated))
    }
}
