use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Deserialize)]
pub struct CreateAppointmentRequest {
    pub auth_user_id: String,
    pub doctor_id: String,
    pub mode: String,
    pub appointment_date: String,
    pub appointment_time: String,
    pub reason: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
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
