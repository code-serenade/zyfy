use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateCourseRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub patient_id: String,
    #[validate(length(min = 1))]
    pub disease_name: String,
    #[validate(length(min = 1))]
    pub mode: String,
    pub initial_symptoms: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct CourseListQuery {
    pub auth_user_id: String,
    pub status: Option<String>,
    pub keyword: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct CourseDetailQuery {
    pub auth_user_id: String,
}

#[derive(Debug, Serialize, ToSchema)]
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
