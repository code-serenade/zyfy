use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct AdminOpsAuthQuery {
    pub auth_user_id: String,
    pub status: Option<String>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct AdminCreateClinicRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub name: String,
    pub contact_phone: Option<String>,
    pub address: Option<String>,
    pub status: Option<String>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct AdminUpdateClinicRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    pub name: Option<String>,
    pub contact_phone: Option<String>,
    pub address: Option<String>,
    pub status: Option<String>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct AdminUpdateSubscriptionRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    pub status: Option<String>,
    pub end_date: Option<String>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct AdminCreateImportJobRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub job_type: String,
    #[validate(length(min = 1))]
    pub file_name: String,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct AdminImportJobDetailQuery {
    pub auth_user_id: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct AdminClinicItem {
    pub clinic_id: String,
    pub name: String,
    pub contact_phone: Option<String>,
    pub address: Option<String>,
    pub status: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct AdminSubscriptionItem {
    pub subscription_id: String,
    pub doctor_id: String,
    pub plan_name: String,
    pub status: String,
    pub start_date: String,
    pub end_date: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct AdminImportJobItem {
    pub import_job_id: String,
    pub created_by_user_id: String,
    pub job_type: String,
    pub file_name: String,
    pub status: String,
    pub total_count: i32,
    pub success_count: i32,
    pub failed_count: i32,
    pub error_message: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}
