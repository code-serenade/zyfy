use serde::{Deserialize, Serialize};
use serde_json::Value;
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct UploadTongueImageRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub image_url: String,
    pub shot_part: Option<String>,
    pub ai_analysis: Option<Value>,
}

#[derive(Debug, Deserialize, Serialize, Validate, ToSchema)]
pub struct WellPointMeasurementInput {
    #[validate(length(min = 1))]
    pub meridian_code: String,
    #[validate(length(min = 1))]
    pub point_name: String,
    pub side: Option<String>,
    pub score: f64,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct SubmitWellPointsRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub measurements: Vec<WellPointMeasurementInput>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct ConsultationAssetQuery {
    pub auth_user_id: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct TongueImageItem {
    pub image_id: String,
    pub consultation_id: String,
    pub uploaded_by_user_id: String,
    pub image_url: String,
    pub shot_part: Option<String>,
    pub ai_analysis: Option<Value>,
    pub created_at: String,
}

#[derive(Debug, Serialize, ToSchema)]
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
