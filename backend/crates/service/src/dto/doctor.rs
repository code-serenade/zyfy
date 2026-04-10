use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
pub struct DoctorSummary {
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

#[derive(Debug, Clone, Serialize)]
pub struct DoctorScheduleItem {
    pub schedule_id: String,
    pub mode: String,
    pub weekday: i16,
    pub slot_start: String,
    pub slot_end: String,
    pub capacity: i32,
    pub status: String,
}
