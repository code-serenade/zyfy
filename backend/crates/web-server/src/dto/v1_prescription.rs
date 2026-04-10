use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, Serialize, Validate, ToSchema)]
pub struct CreatePrescriptionItemRequest {
    #[validate(length(min = 1))]
    pub item_type: String,
    #[validate(length(min = 1))]
    pub medicine_name: String,
    pub dosage_text: Option<String>,
    pub unit: Option<String>,
    pub usage_text: Option<String>,
    pub sort_order: i32,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreatePrescriptionRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    pub diagnosis: Option<String>,
    pub method: Option<String>,
    pub doses: Option<String>,
    pub cooking_method: Option<String>,
    pub precautions: Option<String>,
    pub advice: Option<String>,
    #[validate(length(min = 1))]
    pub items: Vec<CreatePrescriptionItemRequest>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct AcceptPrescriptionRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub delivery_type: String,
    pub shipping_address: Option<String>,
    pub receiver_name: Option<String>,
    pub receiver_phone: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct PrescriptionListQuery {
    pub auth_user_id: String,
    pub status: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct PrescriptionDetailQuery {
    pub auth_user_id: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct PrescriptionItem {
    pub item_id: String,
    pub item_type: String,
    pub medicine_name: String,
    pub dosage_text: Option<String>,
    pub unit: Option<String>,
    pub usage_text: Option<String>,
    pub sort_order: i32,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct PrescriptionDetail {
    pub prescription_id: String,
    pub consultation_id: String,
    pub patient_id: String,
    pub doctor_id: String,
    pub diagnosis: Option<String>,
    pub method: Option<String>,
    pub doses: Option<String>,
    pub cooking_method: Option<String>,
    pub precautions: Option<String>,
    pub advice: Option<String>,
    pub status: String,
    pub issued_at: Option<String>,
    pub created_at: String,
    pub updated_at: String,
    pub items: Vec<PrescriptionItem>,
}
