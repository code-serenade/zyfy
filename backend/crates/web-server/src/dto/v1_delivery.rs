use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateDeliveryOrderRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    pub prescription_id: Option<String>,
    pub patient_id: Option<String>,
    #[validate(length(min = 1))]
    pub order_type: String,
    pub shipping_address: Option<String>,
    pub receiver_name: Option<String>,
    pub receiver_phone: Option<String>,
    pub courier: Option<String>,
    pub tracking_no: Option<String>,
    pub estimated_delivery_date: Option<String>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct UpdateDeliveryStatusRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub status: String,
    pub note: Option<String>,
    pub courier: Option<String>,
    pub tracking_no: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct PatientDeliveryListQuery {
    pub auth_user_id: String,
    pub status: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct AdminDeliveryListQuery {
    pub auth_user_id: String,
    pub order_type: Option<String>,
    pub status: Option<String>,
    pub keyword: Option<String>,
    pub date_from: Option<String>,
    pub date_to: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct DeliveryOrderItem {
    pub order_id: String,
    pub order_no: String,
    pub prescription_id: Option<String>,
    pub patient_id: String,
    pub order_type: String,
    pub status: String,
    pub shipping_address: Option<String>,
    pub receiver_name: Option<String>,
    pub receiver_phone: Option<String>,
    pub courier: Option<String>,
    pub tracking_no: Option<String>,
    pub estimated_delivery_date: Option<String>,
    pub actual_delivery_at: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}
