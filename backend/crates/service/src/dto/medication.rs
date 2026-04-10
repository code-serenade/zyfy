use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Deserialize)]
pub struct CreateMedicationLogRequest {
    pub auth_user_id: String,
    pub plan_id: String,
    pub taken_at: Option<String>,
    pub status: String,
    pub feedback: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct MedicationLogItem {
    pub log_id: String,
    pub plan_id: String,
    pub patient_id: String,
    pub taken_at: Option<String>,
    pub status: String,
    pub feedback: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct MedicationPlanItem {
    pub plan_id: String,
    pub prescription_id: String,
    pub start_date: Option<String>,
    pub end_date: Option<String>,
    pub total_doses: Option<i32>,
    pub reminder_scheme: Option<serde_json::Value>,
    pub status: String,
}
