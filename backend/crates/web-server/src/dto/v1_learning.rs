use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct CourseListQuery {
    pub course_type: Option<String>,
    pub category_id: Option<String>,
    pub keyword: Option<String>,
    pub page: Option<u64>,
    pub page_size: Option<u64>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct AuthQuery {
    pub auth_user_id: String,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct UpdateLessonProgressRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    pub progress_percent: i32,
    pub last_position_sec: i32,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct AddFavoriteRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub resource_type: String,
    #[validate(length(min = 1))]
    pub resource_id: String,
    pub title: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct LearningCourseItem {
    pub course_id: String,
    pub title: String,
    pub course_type: String,
    pub category_id: Option<String>,
    pub cover_url: Option<String>,
    pub summary: Option<String>,
    pub status: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct LearningProgressItem {
    pub progress_id: String,
    pub course_id: String,
    pub progress_percent: i32,
    pub last_position_sec: i32,
    pub updated_at: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct ActivityItem {
    pub activity_id: String,
    pub title: String,
    pub category: Option<String>,
    pub start_at: Option<String>,
    pub end_at: Option<String>,
    pub location: Option<String>,
    pub capacity: Option<i32>,
    pub registered_count: i32,
    pub status: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct ActivityRegistrationItem {
    pub registration_id: String,
    pub activity_id: String,
    pub user_id: String,
    pub status: String,
    pub created_at: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct FavoriteItem {
    pub favorite_id: String,
    pub resource_type: String,
    pub resource_id: String,
    pub title: Option<String>,
    pub created_at: String,
}
