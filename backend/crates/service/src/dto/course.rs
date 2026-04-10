use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Deserialize)]
pub struct CreateCourseRequest {
    pub auth_user_id: String,
    pub patient_id: String,
    pub disease_name: String,
    pub mode: String,
    pub initial_symptoms: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct CourseItem {
    pub course_id: String,
    pub patient_id: String,
    pub primary_doctor_id: String,
    pub disease_name: String,
    pub mode: String,
    pub status: String,
    pub start_date: String,
    pub end_date: Option<String>,
    pub initial_symptoms: Option<String>,
    pub summary: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}
