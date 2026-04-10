use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Deserialize)]
pub struct CreateDeliveryOrderRequest {
    pub auth_user_id: String,
    pub prescription_id: Option<String>,
    pub patient_id: Option<String>,
    pub order_type: String,
    pub shipping_address: Option<String>,
    pub receiver_name: Option<String>,
    pub receiver_phone: Option<String>,
    pub courier: Option<String>,
    pub tracking_no: Option<String>,
    pub estimated_delivery_date: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct UpdateDeliveryStatusRequest {
    pub auth_user_id: String,
    pub status: String,
    pub note: Option<String>,
    pub courier: Option<String>,
    pub tracking_no: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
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
