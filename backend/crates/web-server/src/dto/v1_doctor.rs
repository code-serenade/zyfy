use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct DoctorListQuery {
    pub mode: Option<String>,
    pub status: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct DoctorItem {
    pub doctor_id: String,
    pub user_id: String,
    pub display_name: String,
    pub title: Option<String>,
    pub specialty: Option<String>,
    pub experience_years: Option<i32>,
    pub online_enabled: bool,
    pub offline_enabled: bool,
    pub status: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct DoctorScheduleItem {
    pub schedule_id: String,
    pub mode: String,
    pub weekday: i16,
    pub slot_start: String,
    pub slot_end: String,
    pub capacity: i32,
    pub status: String,
}
