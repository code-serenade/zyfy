use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize)]
pub struct DashboardStatistics {
    pub total_patients: usize,
    pub total_doctors: usize,
    pub active_courses: usize,
    pub pending_appointments: usize,
    pub delivery_status_distribution: Vec<StatusCount>,
}

#[derive(Debug, Clone, Serialize)]
pub struct StatusCount {
    pub status: String,
    pub count: usize,
}

#[derive(Debug, Clone, Serialize)]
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

#[derive(Debug, Clone, Deserialize)]
pub struct UpdateDoctorRequest {
    pub auth_user_id: String,
    pub title: Option<String>,
    pub specialty: Option<String>,
    pub online_enabled: Option<bool>,
    pub offline_enabled: Option<bool>,
    pub status: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct AdminPatientItem {
    pub patient_id: String,
    pub user_id: String,
    pub auth_user_id: String,
    pub display_name: String,
    pub real_name: Option<String>,
    pub gender: Option<String>,
    pub phone: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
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

#[derive(Debug, Clone, Serialize)]
pub struct AdminClinicItem {
    pub clinic_id: String,
    pub name: String,
    pub contact_phone: Option<String>,
    pub address: Option<String>,
    pub status: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct CreateClinicRequest {
    pub auth_user_id: String,
    pub name: String,
    pub contact_phone: Option<String>,
    pub address: Option<String>,
    pub status: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct UpdateClinicRequest {
    pub auth_user_id: String,
    pub name: Option<String>,
    pub contact_phone: Option<String>,
    pub address: Option<String>,
    pub status: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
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

#[derive(Debug, Clone, Deserialize)]
pub struct UpdateSubscriptionRequest {
    pub auth_user_id: String,
    pub status: Option<String>,
    pub end_date: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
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

#[derive(Debug, Clone, Deserialize)]
pub struct CreateImportJobRequest {
    pub auth_user_id: String,
    pub job_type: String,
    pub file_name: String,
}

