use serde::{Deserialize, Serialize};
use serde_json::Value;

#[derive(Debug, Clone, Deserialize)]
pub struct UploadReportRequest {
    pub auth_user_id: String,
    pub course_id: String,
    pub consultation_id: Option<String>,
    pub report_type: String,
    pub title: String,
    pub content_json: Option<Value>,
    pub attachment_url: Option<String>,
    pub report_time: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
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
