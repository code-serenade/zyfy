use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Deserialize)]
pub struct CreatePrescriptionItemRequest {
    pub item_type: String,
    pub medicine_name: String,
    pub dosage_text: Option<String>,
    pub unit: Option<String>,
    pub usage_text: Option<String>,
    pub sort_order: i32,
}

#[derive(Debug, Clone, Deserialize)]
pub struct CreatePrescriptionRequest {
    pub auth_user_id: String,
    pub consultation_id: String,
    pub diagnosis: Option<String>,
    pub method: Option<String>,
    pub doses: Option<String>,
    pub cooking_method: Option<String>,
    pub precautions: Option<String>,
    pub advice: Option<String>,
    pub items: Vec<CreatePrescriptionItemRequest>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct AcceptPrescriptionRequest {
    pub auth_user_id: String,
    pub delivery_type: String,
    pub shipping_address: Option<String>,
    pub receiver_name: Option<String>,
    pub receiver_phone: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct PrescriptionItem {
    pub item_id: String,
    pub item_type: String,
    pub medicine_name: String,
    pub dosage_text: Option<String>,
    pub unit: Option<String>,
    pub usage_text: Option<String>,
    pub sort_order: i32,
}

#[derive(Debug, Clone, Serialize)]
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
