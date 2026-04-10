use serde::{Deserialize, Serialize};
use serde_json::Value;

#[derive(Debug, Clone, Deserialize)]
pub struct UploadTongueImageRequest {
    pub auth_user_id: String,
    pub consultation_id: String,
    pub image_url: String,
    pub shot_part: Option<String>,
    pub ai_analysis: Option<Value>,
}

#[derive(Debug, Clone, Serialize)]
pub struct TongueImageItem {
    pub image_id: String,
    pub consultation_id: String,
    pub uploaded_by_user_id: String,
    pub image_url: String,
    pub shot_part: Option<String>,
    pub ai_analysis: Option<Value>,
    pub created_at: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct WellPointMeasurementInput {
    pub meridian_code: String,
    pub point_name: String,
    pub side: Option<String>,
    pub score: f64,
}

#[derive(Debug, Clone, Deserialize)]
pub struct SubmitWellPointsRequest {
    pub auth_user_id: String,
    pub consultation_id: String,
    pub measurements: Vec<WellPointMeasurementInput>,
}

#[derive(Debug, Clone, Serialize)]
pub struct WellPointItem {
    pub measurement_id: String,
    pub consultation_id: String,
    pub patient_id: String,
    pub meridian_code: String,
    pub point_name: String,
    pub side: Option<String>,
    pub score: f64,
    pub created_at: String,
}
