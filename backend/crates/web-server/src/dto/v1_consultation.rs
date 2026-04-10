use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateConsultationRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub course_id: String,
    pub appointment_id: Option<String>,
    #[validate(length(min = 1))]
    pub consultation_type: String,
    pub consultation_time: Option<String>,
    pub chief_complaint: Option<String>,
    pub present_illness: Option<String>,
    pub past_history: Option<String>,
    pub tongue_exam_text: Option<String>,
    pub pulse_exam_text: Option<String>,
    pub tcm_diagnosis: Option<String>,
    pub syndrome: Option<String>,
    pub treatment_principle: Option<String>,
    pub method: Option<String>,
    pub doctor_notes: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct ConsultationListQuery {
    pub auth_user_id: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct ConsultationItem {
    pub consultation_id: String,
    pub course_id: String,
    pub appointment_id: Option<String>,
    pub patient_id: String,
    pub doctor_id: String,
    pub consultation_type: String,
    pub consultation_time: String,
    pub chief_complaint: Option<String>,
    pub present_illness: Option<String>,
    pub past_history: Option<String>,
    pub tongue_exam_text: Option<String>,
    pub pulse_exam_text: Option<String>,
    pub tcm_diagnosis: Option<String>,
    pub syndrome: Option<String>,
    pub treatment_principle: Option<String>,
    pub method: Option<String>,
    pub doctor_notes: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}
