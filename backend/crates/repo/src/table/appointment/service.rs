use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition};
use time::{Date, OffsetDateTime, Time};
use uuid::Uuid;

use crate::entity::appointments;

impl_repository!(AppointmentsRepo, appointments::Entity, appointments::Model);

pub struct AppointmentService {
    repo: AppointmentsRepo,
}

pub struct CreateAppointmentInput {
    pub patient_id: Uuid,
    pub doctor_id: Uuid,
    pub mode: String,
    pub appointment_date: Date,
    pub appointment_time: Time,
    pub reason: Option<String>,
    pub source: String,
}

impl AppointmentService {
    pub fn new(db: DbContext) -> Self {
        Self {
            repo: AppointmentsRepo::new(db),
        }
    }

    pub async fn create(&self, input: CreateAppointmentInput) -> BizResult<appointments::Model> {
        let now = OffsetDateTime::now_utc();
        let active = appointments::ActiveModel {
            id: Set(Uuid::new_v4()),
            patient_id: Set(input.patient_id),
            doctor_id: Set(input.doctor_id),
            mode: Set(input.mode),
            appointment_date: Set(input.appointment_date),
            appointment_time: Set(input.appointment_time),
            reason: Set(input.reason),
            status: Set("pending".to_owned()),
            source: Set(input.source),
            created_at: Set(now),
            updated_at: Set(now),
        };

        self.repo.insert(active).await.map_err(Into::into)
    }

    pub async fn list_by_patient(
        &self,
        patient_id: Uuid,
        status: Option<&str>,
    ) -> BizResult<Vec<appointments::Model>> {
        let mut cond = Condition::all().add(appointments::Column::PatientId.eq(patient_id));
        if let Some(status) = status {
            cond = cond.add(appointments::Column::Status.eq(status.to_owned()));
        }
        self.repo.find_with_filter(cond).await.map_err(Into::into)
    }

    pub async fn list_by_doctor(
        &self,
        doctor_id: Uuid,
        status: Option<&str>,
    ) -> BizResult<Vec<appointments::Model>> {
        let mut cond = Condition::all().add(appointments::Column::DoctorId.eq(doctor_id));
        if let Some(status) = status {
            cond = cond.add(appointments::Column::Status.eq(status.to_owned()));
        }
        self.repo.find_with_filter(cond).await.map_err(Into::into)
    }

    pub async fn list_all(&self, status: Option<&str>) -> BizResult<Vec<appointments::Model>> {
        let mut cond = Condition::all();
        if let Some(status) = status {
            cond = cond.add(appointments::Column::Status.eq(status.to_owned()));
        }
        self.repo.find_with_filter(cond).await.map_err(Into::into)
    }

    pub async fn get_by_id(&self, id: Uuid) -> BizResult<Option<appointments::Model>> {
        self.repo.find_by_id(id).await.map_err(Into::into)
    }

    pub async fn update_status(
        &self,
        id: Uuid,
        status: &str,
    ) -> BizResult<Option<appointments::Model>> {
        let Some(model) = self.repo.find_by_id(id).await? else {
            return Ok(None);
        };

        let mut active: appointments::ActiveModel = model.into();
        active.status = Set(status.to_owned());
        active.updated_at = Set(OffsetDateTime::now_utc());

        let updated = self.repo.update(active).await?;
        Ok(Some(updated))
    }
}
