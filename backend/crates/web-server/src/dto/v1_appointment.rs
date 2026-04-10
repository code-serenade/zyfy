use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateAppointmentRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub doctor_id: String,
    #[validate(length(min = 1))]
    pub mode: String,
    #[validate(length(min = 10, max = 10))]
    pub appointment_date: String,
    #[validate(length(min = 5, max = 5))]
    pub appointment_time: String,
    pub reason: Option<String>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct UpdateAppointmentStatusRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub status: String,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct AppointmentListQuery {
    pub auth_user_id: String,
    pub status: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct AppointmentItem {
    pub appointment_id: String,
    pub patient_id: String,
    pub doctor_id: String,
    pub mode: String,
    pub appointment_date: String,
    pub appointment_time: String,
    pub reason: Option<String>,
    pub status: String,
    pub source: String,
    pub created_at: String,
    pub updated_at: String,
}
