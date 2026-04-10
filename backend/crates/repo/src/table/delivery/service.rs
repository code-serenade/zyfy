use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition};
use time::{Date, OffsetDateTime};
use uuid::Uuid;

use crate::entity::{delivery_order_events, delivery_orders};

impl_repository!(
    DeliveryOrdersRepo,
    delivery_orders::Entity,
    delivery_orders::Model
);
impl_repository!(
    DeliveryOrderEventsRepo,
    delivery_order_events::Entity,
    delivery_order_events::Model
);

pub struct DeliveryService {
    order_repo: DeliveryOrdersRepo,
    event_repo: DeliveryOrderEventsRepo,
}

pub struct CreateDeliveryOrderInput {
    pub order_no: String,
    pub prescription_id: Option<Uuid>,
    pub patient_id: Uuid,
    pub order_type: String,
    pub shipping_address: Option<String>,
    pub receiver_name: Option<String>,
    pub receiver_phone: Option<String>,
    pub courier: Option<String>,
    pub tracking_no: Option<String>,
    pub estimated_delivery_date: Option<Date>,
}

pub struct UpdateDeliveryStatusInput {
    pub status: String,
    pub note: Option<String>,
    pub courier: Option<String>,
    pub tracking_no: Option<String>,
    pub operator_user_id: Option<Uuid>,
}

impl DeliveryService {
    pub fn new(db: DbContext) -> Self {
        Self {
            order_repo: DeliveryOrdersRepo::new(db.clone()),
            event_repo: DeliveryOrderEventsRepo::new(db),
        }
    }

    pub async fn create_order(
        &self,
        input: CreateDeliveryOrderInput,
    ) -> BizResult<delivery_orders::Model> {
        let now = OffsetDateTime::now_utc();
        let event_courier = input.courier.clone();
        let event_tracking_no = input.tracking_no.clone();
        let active = delivery_orders::ActiveModel {
            id: Set(Uuid::new_v4()),
            order_no: Set(input.order_no),
            prescription_id: Set(input.prescription_id),
            patient_id: Set(input.patient_id),
            order_type: Set(input.order_type),
            status: Set("pending".to_owned()),
            shipping_address: Set(input.shipping_address),
            receiver_name: Set(input.receiver_name),
            receiver_phone: Set(input.receiver_phone),
            courier: Set(input.courier),
            tracking_no: Set(input.tracking_no),
            estimated_delivery_date: Set(input.estimated_delivery_date),
            actual_delivery_at: Set(None),
            created_at: Set(now),
            updated_at: Set(now),
        };
        let created = self.order_repo.insert(active).await?;

        self.add_event(
            created.id,
            "pending",
            None,
            event_courier,
            event_tracking_no,
            None,
        )
        .await?;

        Ok(created)
    }

    pub async fn get_by_id(&self, id: Uuid) -> BizResult<Option<delivery_orders::Model>> {
        self.order_repo.find_by_id(id).await.map_err(Into::into)
    }

    pub async fn update_status(
        &self,
        id: Uuid,
        input: UpdateDeliveryStatusInput,
    ) -> BizResult<Option<delivery_orders::Model>> {
        let Some(model) = self.order_repo.find_by_id(id).await? else {
            return Ok(None);
        };

        let mut active: delivery_orders::ActiveModel = model.into();
        active.status = Set(input.status.clone());
        if input.courier.is_some() {
            active.courier = Set(input.courier.clone());
        }
        if input.tracking_no.is_some() {
            active.tracking_no = Set(input.tracking_no.clone());
        }
        if input.status == "received" {
            active.actual_delivery_at = Set(Some(OffsetDateTime::now_utc()));
        }
        active.updated_at = Set(OffsetDateTime::now_utc());

        let updated = self.order_repo.update(active).await?;
        self.add_event(
            updated.id,
            &input.status,
            input.note,
            input.courier.clone(),
            input.tracking_no.clone(),
            input.operator_user_id,
        )
        .await?;

        Ok(Some(updated))
    }

    pub async fn list_by_patient(
        &self,
        patient_id: Uuid,
        status: Option<&str>,
    ) -> BizResult<Vec<delivery_orders::Model>> {
        let mut cond = Condition::all().add(delivery_orders::Column::PatientId.eq(patient_id));
        if let Some(status) = status {
            cond = cond.add(delivery_orders::Column::Status.eq(status.to_owned()));
        }
        self.order_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn list_admin(
        &self,
        order_type: Option<&str>,
        status: Option<&str>,
        keyword: Option<&str>,
        date_from: Option<Date>,
        date_to: Option<Date>,
    ) -> BizResult<Vec<delivery_orders::Model>> {
        let mut cond = Condition::all();
        if let Some(order_type) = order_type {
            cond = cond.add(delivery_orders::Column::OrderType.eq(order_type.to_owned()));
        }
        if let Some(status) = status {
            cond = cond.add(delivery_orders::Column::Status.eq(status.to_owned()));
        }
        if let Some(keyword) = keyword {
            let kw = keyword.trim();
            if !kw.is_empty() {
                cond = cond.add(
                    Condition::any()
                        .add(delivery_orders::Column::OrderNo.contains(kw))
                        .add(delivery_orders::Column::TrackingNo.contains(kw))
                        .add(delivery_orders::Column::ReceiverName.contains(kw)),
                );
            }
        }
        if let Some(date_from) = date_from {
            cond = cond.add(
                delivery_orders::Column::CreatedAt.gte(
                    date_from
                        .with_time(time::Time::from_hms(0, 0, 0).unwrap())
                        .assume_utc(),
                ),
            );
        }
        if let Some(date_to) = date_to {
            cond = cond.add(
                delivery_orders::Column::CreatedAt.lte(
                    date_to
                        .with_time(time::Time::from_hms_nano(23, 59, 59, 999_999_999).unwrap())
                        .assume_utc(),
                ),
            );
        }

        self.order_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    async fn add_event(
        &self,
        order_id: Uuid,
        status: &str,
        note: Option<String>,
        _courier: Option<String>,
        _tracking_no: Option<String>,
        operator_user_id: Option<Uuid>,
    ) -> BizResult<delivery_order_events::Model> {
        let active = delivery_order_events::ActiveModel {
            id: Set(Uuid::new_v4()),
            order_id: Set(order_id),
            event_status: Set(status.to_owned()),
            event_time: Set(OffsetDateTime::now_utc()),
            note: Set(note),
            operator_user_id: Set(operator_user_id),
        };
        self.event_repo.insert(active).await.map_err(Into::into)
    }
}
