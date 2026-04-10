use serde::{Deserialize, Serialize};
use serde_json::Value;
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateMedicationLogRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub plan_id: String,
    pub taken_at: Option<String>,
    #[validate(length(min = 1))]
    pub status: String,
    pub feedback: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct MedicationPlanListQuery {
    pub auth_user_id: String,
    pub status: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct MedicationLogItem {
    pub log_id: String,
    pub plan_id: String,
    pub patient_id: String,
    pub taken_at: Option<String>,
    pub status: String,
    pub feedback: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct MedicationPlanItem {
    pub plan_id: String,
    pub prescription_id: String,
    pub start_date: Option<String>,
    pub end_date: Option<String>,
    pub total_doses: Option<i32>,
    pub reminder_scheme: Option<Value>,
    pub status: String,
}
