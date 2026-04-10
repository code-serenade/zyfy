use db_core::{DbContext, error::BizError};
use repo::table::{
    delivery::DeliveryService, prescription::PrescriptionService, user::UserService,
};
use time::Date;
use uuid::Uuid;

use crate::dto::delivery::{
    CreateDeliveryOrderRequest, DeliveryOrderItem, UpdateDeliveryStatusRequest,
};

pub struct DeliveryApi {
    delivery_svc: DeliveryService,
    prescription_svc: PrescriptionService,
    user_svc: UserService,
}

impl DeliveryApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            delivery_svc: DeliveryService::new(db.clone()),
            prescription_svc: PrescriptionService::new(db.clone()),
            user_svc: UserService::new(db),
        }
    }

    pub async fn create_delivery_order(
        &self,
        req: CreateDeliveryOrderRequest,
    ) -> Result<DeliveryOrderItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        self.ensure_roles(user.id, &["operator", "admin"]).await?;

        if req.order_type != "pharmacy" && req.order_type != "drugstore" {
            return Err(BizError::new(
                4001,
                "invalid order_type, must be pharmacy/drugstore".to_owned(),
            ));
        }

        let prescription = if let Some(pid) = req.prescription_id.as_deref() {
            let pid = Uuid::parse_str(pid)
                .map_err(|e| BizError::new(4001, format!("invalid prescription_id: {e}")))?;
            Some(
                self.prescription_svc
                    .get_by_id(pid)
                    .await?
                    .ok_or_else(|| BizError::new(4041, "prescription not found".to_owned()))?,
            )
        } else {
            None
        };

        let patient_id = if let Some(p) = prescription.as_ref() {
            p.patient_id
        } else {
            let pid = req
                .patient_id
                .as_deref()
                .ok_or_else(|| BizError::new(4001, "patient_id is required".to_owned()))?;
            let patient_id = Uuid::parse_str(pid)
                .map_err(|e| BizError::new(4001, format!("invalid patient_id: {e}")))?;
            self.user_svc
                .find_patient_profile_by_id(patient_id)
                .await?
                .ok_or_else(|| BizError::new(4041, "patient not found".to_owned()))?;
            patient_id
        };

        let estimated_delivery_date = match req.estimated_delivery_date {
            Some(d) => Some(
                Date::parse(&d, &time::format_description::well_known::Iso8601::DATE).map_err(
                    |e| BizError::new(4001, format!("invalid estimated_delivery_date: {e}")),
                )?,
            ),
            None => None,
        };

        let order_no = format!(
            "DO{}",
            time::OffsetDateTime::now_utc().unix_timestamp_nanos()
        );

        let created = self
            .delivery_svc
            .create_order(repo::table::delivery::CreateDeliveryOrderInput {
                order_no,
                prescription_id: prescription.map(|p| p.id),
                patient_id,
                order_type: req.order_type,
                shipping_address: req.shipping_address,
                receiver_name: req.receiver_name,
                receiver_phone: req.receiver_phone,
                courier: req.courier,
                tracking_no: req.tracking_no,
                estimated_delivery_date,
            })
            .await?;

        Ok(to_item(created))
    }

    pub async fn update_delivery_status(
        &self,
        order_id: &str,
        req: UpdateDeliveryStatusRequest,
    ) -> Result<DeliveryOrderItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        self.ensure_roles(user.id, &["operator", "admin"]).await?;

        match req.status.as_str() {
            "pending" | "processing" | "completed" | "shipped" | "received" => {}
            _ => {
                return Err(BizError::new(
                    4001,
                    "invalid status, must be pending/processing/completed/shipped/received"
                        .to_owned(),
                ));
            }
        }

        let oid = Uuid::parse_str(order_id)
            .map_err(|e| BizError::new(4001, format!("invalid order_id: {e}")))?;

        let updated = self
            .delivery_svc
            .update_status(
                oid,
                repo::table::delivery::UpdateDeliveryStatusInput {
                    status: req.status,
                    note: req.note,
                    courier: req.courier,
                    tracking_no: req.tracking_no,
                    operator_user_id: Some(user.id),
                },
            )
            .await?
            .ok_or_else(|| BizError::new(4041, "delivery order not found".to_owned()))?;

        Ok(to_item(updated))
    }

    pub async fn list_patient_orders(
        &self,
        auth_user_id: &str,
        status: Option<&str>,
    ) -> Result<Vec<DeliveryOrderItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let patient = self.user_svc.ensure_patient_profile(user.id).await?;

        let rows = self
            .delivery_svc
            .list_by_patient(patient.id, status)
            .await?;
        Ok(rows.into_iter().map(to_item).collect())
    }

    pub async fn list_admin_orders(
        &self,
        auth_user_id: &str,
        order_type: Option<&str>,
        status: Option<&str>,
        keyword: Option<&str>,
        date_from: Option<Date>,
        date_to: Option<Date>,
    ) -> Result<Vec<DeliveryOrderItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        self.ensure_roles(user.id, &["operator", "admin"]).await?;

        let rows = self
            .delivery_svc
            .list_admin(order_type, status, keyword, date_from, date_to)
            .await?;
        Ok(rows.into_iter().map(to_item).collect())
    }

    async fn ensure_roles(&self, user_id: Uuid, allowed: &[&str]) -> Result<(), BizError> {
        let roles = self.user_svc.list_roles(user_id).await?;
        if roles.iter().any(|r| allowed.iter().any(|a| r == a)) {
            return Ok(());
        }
        Err(BizError::new(4031, "no permission".to_owned()))
    }
}

fn to_item(m: repo::entity::delivery_orders::Model) -> DeliveryOrderItem {
    DeliveryOrderItem {
        order_id: m.id.to_string(),
        order_no: m.order_no,
        prescription_id: m.prescription_id.map(|id| id.to_string()),
        patient_id: m.patient_id.to_string(),
        order_type: m.order_type,
        status: m.status,
        shipping_address: m.shipping_address,
        receiver_name: m.receiver_name,
        receiver_phone: m.receiver_phone,
        courier: m.courier,
        tracking_no: m.tracking_no,
        estimated_delivery_date: m.estimated_delivery_date.map(|d| d.to_string()),
        actual_delivery_at: m.actual_delivery_at.map(|t| t.to_string()),
        created_at: m.created_at.to_string(),
        updated_at: m.updated_at.to_string(),
    }
}
