use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition, JsonValue};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::entity::patient_reports;

impl_repository!(
    PatientReportsRepo,
    patient_reports::Entity,
    patient_reports::Model
);

pub struct ReportService {
    repo: PatientReportsRepo,
}

pub struct CreateReportInput {
    pub course_id: Uuid,
    pub consultation_id: Option<Uuid>,
    pub uploaded_by_user_id: Uuid,
    pub report_type: String,
    pub title: String,
    pub content_json: Option<JsonValue>,
    pub attachment_url: Option<String>,
    pub report_time: OffsetDateTime,
}

impl ReportService {
    pub fn new(db: DbContext) -> Self {
        Self {
            repo: PatientReportsRepo::new(db),
        }
    }

    pub async fn create(&self, input: CreateReportInput) -> BizResult<patient_reports::Model> {
        let now = OffsetDateTime::now_utc();
        let active = patient_reports::ActiveModel {
            id: Set(Uuid::new_v4()),
            course_id: Set(input.course_id),
            consultation_id: Set(input.consultation_id),
            uploaded_by_user_id: Set(input.uploaded_by_user_id),
            report_type: Set(input.report_type),
            title: Set(input.title),
            content_json: Set(input.content_json),
            attachment_url: Set(input.attachment_url),
            report_time: Set(input.report_time),
            created_at: Set(now),
            updated_at: Set(now),
        };

        self.repo.insert(active).await.map_err(Into::into)
    }

    pub async fn list_by_course(&self, course_id: Uuid) -> BizResult<Vec<patient_reports::Model>> {
        self.repo
            .find_with_filter(Condition::all().add(patient_reports::Column::CourseId.eq(course_id)))
            .await
            .map_err(Into::into)
    }
}
