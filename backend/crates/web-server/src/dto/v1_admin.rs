use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct AdminAuthQuery {
    pub auth_user_id: String,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct AdminRecordListQuery {
    pub auth_user_id: String,
    pub status: Option<String>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct AdminUpdateDoctorRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    pub title: Option<String>,
    pub specialty: Option<String>,
    pub online_enabled: Option<bool>,
    pub offline_enabled: Option<bool>,
    pub status: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct StatusCount {
    pub status: String,
    pub count: usize,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct DashboardStatistics {
    pub total_patients: usize,
    pub total_doctors: usize,
    pub active_courses: usize,
    pub pending_appointments: usize,
    pub delivery_status_distribution: Vec<StatusCount>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct AdminDoctorItem {
    pub doctor_id: String,
    pub user_id: String,
    pub display_name: String,
    pub title: Option<String>,
    pub specialty: Option<String>,
    pub experience_years: Option<i32>,
    pub intro: Option<String>,
    pub phone: Option<String>,
    pub online_enabled: bool,
    pub offline_enabled: bool,
    pub status: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct AdminPatientItem {
    pub patient_id: String,
    pub user_id: String,
    pub auth_user_id: String,
    pub display_name: String,
    pub real_name: Option<String>,
    pub gender: Option<String>,
    pub phone: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct AdminRecordItem {
    pub course_id: String,
    pub patient_id: String,
    pub doctor_id: String,
    pub disease_name: String,
    pub status: String,
    pub consultation_count: usize,
    pub prescription_count: usize,
    pub start_date: String,
    pub updated_at: String,
}

