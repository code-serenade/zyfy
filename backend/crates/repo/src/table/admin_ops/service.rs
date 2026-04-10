use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition};
use time::{Date, OffsetDateTime};
use uuid::Uuid;

use crate::entity::{clinics, doctor_subscriptions, import_jobs};

impl_repository!(ClinicsRepo, clinics::Entity, clinics::Model);
impl_repository!(
    DoctorSubscriptionsRepo,
    doctor_subscriptions::Entity,
    doctor_subscriptions::Model
);
impl_repository!(ImportJobsRepo, import_jobs::Entity, import_jobs::Model);

pub struct AdminOpsService {
    clinic_repo: ClinicsRepo,
    subscription_repo: DoctorSubscriptionsRepo,
    import_job_repo: ImportJobsRepo,
}

pub struct CreateClinicInput {
    pub name: String,
    pub contact_phone: Option<String>,
    pub address: Option<String>,
    pub status: Option<String>,
}

pub struct UpdateClinicInput {
    pub name: Option<String>,
    pub contact_phone: Option<String>,
    pub address: Option<String>,
    pub status: Option<String>,
}

pub struct UpdateSubscriptionInput {
    pub status: Option<String>,
    pub end_date: Option<Date>,
}

pub struct CreateImportJobInput {
    pub created_by_user_id: Uuid,
    pub job_type: String,
    pub file_name: String,
}

impl AdminOpsService {
    pub fn new(db: DbContext) -> Self {
        Self {
            clinic_repo: ClinicsRepo::new(db.clone()),
            subscription_repo: DoctorSubscriptionsRepo::new(db.clone()),
            import_job_repo: ImportJobsRepo::new(db),
        }
    }

    pub async fn list_clinics(&self, status: Option<&str>) -> BizResult<Vec<clinics::Model>> {
        let mut cond = Condition::all();
        if let Some(status) = status {
            cond = cond.add(clinics::Column::Status.eq(status.to_owned()));
        }
        self.clinic_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn create_clinic(&self, input: CreateClinicInput) -> BizResult<clinics::Model> {
        let now = OffsetDateTime::now_utc();
        let active = clinics::ActiveModel {
            id: Set(Uuid::new_v4()),
            name: Set(input.name),
            contact_phone: Set(input.contact_phone),
            address: Set(input.address),
            status: Set(input.status.unwrap_or_else(|| "active".to_owned())),
            created_at: Set(now),
            updated_at: Set(now),
        };
        self.clinic_repo.insert(active).await.map_err(Into::into)
    }

    pub async fn update_clinic(
        &self,
        id: Uuid,
        input: UpdateClinicInput,
    ) -> BizResult<Option<clinics::Model>> {
        let Some(model) = self.clinic_repo.find_by_id(id).await? else {
            return Ok(None);
        };
        let mut active: clinics::ActiveModel = model.into();
        if let Some(v) = input.name {
            active.name = Set(v);
        }
        if input.contact_phone.is_some() {
            active.contact_phone = Set(input.contact_phone);
        }
        if input.address.is_some() {
            active.address = Set(input.address);
        }
        if let Some(v) = input.status {
            active.status = Set(v);
        }
        active.updated_at = Set(OffsetDateTime::now_utc());
        let updated = self.clinic_repo.update(active).await?;
        Ok(Some(updated))
    }

    pub async fn list_subscriptions(
        &self,
        status: Option<&str>,
    ) -> BizResult<Vec<doctor_subscriptions::Model>> {
        let mut cond = Condition::all();
        if let Some(status) = status {
            cond = cond.add(doctor_subscriptions::Column::Status.eq(status.to_owned()));
        }
        self.subscription_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn update_subscription(
        &self,
        id: Uuid,
        input: UpdateSubscriptionInput,
    ) -> BizResult<Option<doctor_subscriptions::Model>> {
        let Some(model) = self.subscription_repo.find_by_id(id).await? else {
            return Ok(None);
        };
        let mut active: doctor_subscriptions::ActiveModel = model.into();
        if let Some(status) = input.status {
            active.status = Set(status);
        }
        if input.end_date.is_some() {
            active.end_date = Set(input.end_date);
        }
        active.updated_at = Set(OffsetDateTime::now_utc());
        let updated = self.subscription_repo.update(active).await?;
        Ok(Some(updated))
    }

    pub async fn create_import_job(
        &self,
        input: CreateImportJobInput,
    ) -> BizResult<import_jobs::Model> {
        let now = OffsetDateTime::now_utc();
        let active = import_jobs::ActiveModel {
            id: Set(Uuid::new_v4()),
            created_by_user_id: Set(input.created_by_user_id),
            job_type: Set(input.job_type),
            file_name: Set(input.file_name),
            status: Set("pending".to_owned()),
            total_count: Set(0),
            success_count: Set(0),
            failed_count: Set(0),
            error_message: Set(None),
            created_at: Set(now),
            updated_at: Set(now),
        };
        self.import_job_repo
            .insert(active)
            .await
            .map_err(Into::into)
    }

    pub async fn get_import_job(&self, id: Uuid) -> BizResult<Option<import_jobs::Model>> {
        self.import_job_repo
            .find_by_id(id)
            .await
            .map_err(Into::into)
    }
}
