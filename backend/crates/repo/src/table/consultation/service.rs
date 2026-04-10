use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::entity::consultations;

impl_repository!(
    ConsultationsRepo,
    consultations::Entity,
    consultations::Model
);

pub struct ConsultationService {
    repo: ConsultationsRepo,
}

pub struct CreateConsultationInput {
    pub course_id: Uuid,
    pub appointment_id: Option<Uuid>,
    pub patient_id: Uuid,
    pub doctor_id: Uuid,
    pub consultation_type: String,
    pub consultation_time: OffsetDateTime,
    pub chief_complaint: Option<String>,
    pub present_illness: Option<String>,
    pub past_history: Option<String>,
    pub tongue_exam_text: Option<String>,
    pub pulse_exam_text: Option<String>,
    pub tcm_diagnosis: Option<String>,
    pub syndrome: Option<String>,
    pub treatment_principle: Option<String>,
    pub method: Option<String>,
    pub doctor_notes: Option<String>,
}

impl ConsultationService {
    pub fn new(db: DbContext) -> Self {
        Self {
            repo: ConsultationsRepo::new(db),
        }
    }

    pub async fn create(&self, input: CreateConsultationInput) -> BizResult<consultations::Model> {
        let now = OffsetDateTime::now_utc();
        let active = consultations::ActiveModel {
            id: Set(Uuid::new_v4()),
            course_id: Set(input.course_id),
            appointment_id: Set(input.appointment_id),
            patient_id: Set(input.patient_id),
            doctor_id: Set(input.doctor_id),
            consultation_type: Set(input.consultation_type),
            consultation_time: Set(input.consultation_time),
            chief_complaint: Set(input.chief_complaint),
            present_illness: Set(input.present_illness),
            past_history: Set(input.past_history),
            tongue_exam_text: Set(input.tongue_exam_text),
            pulse_exam_text: Set(input.pulse_exam_text),
            tcm_diagnosis: Set(input.tcm_diagnosis),
            syndrome: Set(input.syndrome),
            treatment_principle: Set(input.treatment_principle),
            method: Set(input.method),
            doctor_notes: Set(input.doctor_notes),
            created_at: Set(now),
            updated_at: Set(now),
        };

        self.repo.insert(active).await.map_err(Into::into)
    }

    pub async fn list_by_course(&self, course_id: Uuid) -> BizResult<Vec<consultations::Model>> {
        self.repo
            .find_with_filter(Condition::all().add(consultations::Column::CourseId.eq(course_id)))
            .await
            .map_err(Into::into)
    }

    pub async fn get_by_id(&self, id: Uuid) -> BizResult<Option<consultations::Model>> {
        self.repo.find_by_id(id).await.map_err(Into::into)
    }

    pub async fn list_by_courses(
        &self,
        course_ids: &[Uuid],
    ) -> BizResult<Vec<consultations::Model>> {
        if course_ids.is_empty() {
            return Ok(Vec::new());
        }
        self.repo
            .find_with_filter(
                Condition::all()
                    .add(consultations::Column::CourseId.is_in(course_ids.iter().copied())),
            )
            .await
            .map_err(Into::into)
    }
}
