use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::entity::well_point_measurements;

impl_repository!(
    WellPointMeasurementsRepo,
    well_point_measurements::Entity,
    well_point_measurements::Model
);

pub struct WellPointService {
    repo: WellPointMeasurementsRepo,
}

pub struct CreateWellPointInput {
    pub consultation_id: Uuid,
    pub patient_id: Uuid,
    pub meridian_code: String,
    pub point_name: String,
    pub side: Option<String>,
    pub score: f64,
}

impl WellPointService {
    pub fn new(db: DbContext) -> Self {
        Self {
            repo: WellPointMeasurementsRepo::new(db),
        }
    }

    pub async fn create_batch(
        &self,
        items: Vec<CreateWellPointInput>,
    ) -> BizResult<Vec<well_point_measurements::Model>> {
        let mut out = Vec::with_capacity(items.len());
        for item in items {
            let active = well_point_measurements::ActiveModel {
                id: Set(Uuid::new_v4()),
                consultation_id: Set(item.consultation_id),
                patient_id: Set(item.patient_id),
                meridian_code: Set(item.meridian_code),
                point_name: Set(item.point_name),
                side: Set(item.side),
                score: Set(item.score),
                created_at: Set(OffsetDateTime::now_utc()),
            };
            out.push(self.repo.insert(active).await?);
        }
        Ok(out)
    }

    pub async fn list_by_consultation(
        &self,
        consultation_id: Uuid,
    ) -> BizResult<Vec<well_point_measurements::Model>> {
        self.repo
            .find_with_filter(
                Condition::all()
                    .add(well_point_measurements::Column::ConsultationId.eq(consultation_id)),
            )
            .await
            .map_err(Into::into)
    }
}
