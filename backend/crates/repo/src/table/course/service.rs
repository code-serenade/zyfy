use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition};
use time::{Date, OffsetDateTime};
use uuid::Uuid;

use crate::entity::medical_courses;

impl_repository!(
    MedicalCoursesRepo,
    medical_courses::Entity,
    medical_courses::Model
);

pub struct CourseService {
    repo: MedicalCoursesRepo,
}

pub struct CreateCourseInput {
    pub patient_id: Uuid,
    pub primary_doctor_id: Uuid,
    pub disease_name: String,
    pub mode: String,
    pub start_date: Date,
    pub initial_symptoms: Option<String>,
}

impl CourseService {
    pub fn new(db: DbContext) -> Self {
        Self {
            repo: MedicalCoursesRepo::new(db),
        }
    }

    pub async fn create(&self, input: CreateCourseInput) -> BizResult<medical_courses::Model> {
        let now = OffsetDateTime::now_utc();
        let active = medical_courses::ActiveModel {
            id: Set(Uuid::new_v4()),
            patient_id: Set(input.patient_id),
            primary_doctor_id: Set(input.primary_doctor_id),
            disease_name: Set(input.disease_name),
            mode: Set(input.mode),
            status: Set("ongoing".to_owned()),
            start_date: Set(input.start_date),
            end_date: Set(None),
            initial_symptoms: Set(input.initial_symptoms),
            summary: Set(None),
            created_at: Set(now),
            updated_at: Set(now),
        };

        self.repo.insert(active).await.map_err(Into::into)
    }

    pub async fn list_by_patient(
        &self,
        patient_id: Uuid,
        status: Option<&str>,
    ) -> BizResult<Vec<medical_courses::Model>> {
        let mut cond = Condition::all().add(medical_courses::Column::PatientId.eq(patient_id));
        if let Some(status) = status {
            cond = cond.add(medical_courses::Column::Status.eq(status.to_owned()));
        }
        self.repo.find_with_filter(cond).await.map_err(Into::into)
    }

    pub async fn list_by_doctor(
        &self,
        doctor_id: Uuid,
        status: Option<&str>,
        keyword: Option<&str>,
    ) -> BizResult<Vec<medical_courses::Model>> {
        let mut cond = Condition::all().add(medical_courses::Column::PrimaryDoctorId.eq(doctor_id));
        if let Some(status) = status {
            cond = cond.add(medical_courses::Column::Status.eq(status.to_owned()));
        }
        if let Some(keyword) = keyword {
            if !keyword.trim().is_empty() {
                cond = cond.add(medical_courses::Column::DiseaseName.contains(keyword.trim()));
            }
        }
        self.repo.find_with_filter(cond).await.map_err(Into::into)
    }

    pub async fn get_by_id(&self, id: Uuid) -> BizResult<Option<medical_courses::Model>> {
        self.repo.find_by_id(id).await.map_err(Into::into)
    }

    pub async fn list_all(&self, status: Option<&str>) -> BizResult<Vec<medical_courses::Model>> {
        let mut cond = Condition::all();
        if let Some(status) = status {
            cond = cond.add(medical_courses::Column::Status.eq(status.to_owned()));
        }
        self.repo.find_with_filter(cond).await.map_err(Into::into)
    }
}
