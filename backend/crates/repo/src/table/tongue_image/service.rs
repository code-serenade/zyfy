use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition, JsonValue};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::entity::tongue_exam_images;

impl_repository!(
    TongueExamImagesRepo,
    tongue_exam_images::Entity,
    tongue_exam_images::Model
);

pub struct TongueImageService {
    repo: TongueExamImagesRepo,
}

pub struct CreateTongueImageInput {
    pub consultation_id: Uuid,
    pub uploaded_by_user_id: Uuid,
    pub image_url: String,
    pub shot_part: Option<String>,
    pub ai_analysis: Option<JsonValue>,
}

impl TongueImageService {
    pub fn new(db: DbContext) -> Self {
        Self {
            repo: TongueExamImagesRepo::new(db),
        }
    }

    pub async fn create(
        &self,
        input: CreateTongueImageInput,
    ) -> BizResult<tongue_exam_images::Model> {
        let active = tongue_exam_images::ActiveModel {
            id: Set(Uuid::new_v4()),
            consultation_id: Set(input.consultation_id),
            uploaded_by_user_id: Set(input.uploaded_by_user_id),
            image_url: Set(input.image_url),
            shot_part: Set(input.shot_part),
            ai_analysis: Set(input.ai_analysis),
            created_at: Set(OffsetDateTime::now_utc()),
        };

        self.repo.insert(active).await.map_err(Into::into)
    }

    pub async fn list_by_consultation(
        &self,
        consultation_id: Uuid,
    ) -> BizResult<Vec<tongue_exam_images::Model>> {
        self.repo
            .find_with_filter(
                Condition::all()
                    .add(tongue_exam_images::Column::ConsultationId.eq(consultation_id)),
            )
            .await
            .map_err(Into::into)
    }
}
