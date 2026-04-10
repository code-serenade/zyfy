use serde::{Deserialize, Serialize};
use serde_json::Value;
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct UploadReportRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub course_id: String,
    pub consultation_id: Option<String>,
    #[validate(length(min = 1))]
    pub report_type: String,
    #[validate(length(min = 1))]
    pub title: String,
    pub content_json: Option<Value>,
    pub attachment_url: Option<String>,
    pub report_time: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct ReportListQuery {
    pub auth_user_id: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct ReportItem {
    pub report_id: String,
    pub course_id: String,
    pub consultation_id: Option<String>,
    pub uploaded_by_user_id: String,
    pub report_type: String,
    pub title: String,
    pub content_json: Option<Value>,
    pub attachment_url: Option<String>,
    pub report_time: String,
    pub created_at: String,
    pub updated_at: String,
}
