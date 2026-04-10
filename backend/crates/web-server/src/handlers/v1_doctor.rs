use axum::{extract::Path, extract::Query};
use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_doctor::{DoctorItem, DoctorListQuery, DoctorScheduleItem},
    error::from_biz_error,
    statics::db_manager::get_default_ctx,
};

#[utoipa::path(
    get,
    path = "/v1/doctors",
    tag = "v1",
    params(DoctorListQuery),
    responses((status = 200, body = Vec<DoctorItem>))
)]
pub async fn list_doctors(Query(query): Query<DoctorListQuery>) -> ResponseResult<Vec<DoctorItem>> {
    let api = service::api::doctor_api::DoctorApi::new(get_default_ctx());
    let rows = api
        .list_doctors(query.mode.as_deref(), query.status.as_deref())
        .await
        .map_err(from_biz_error)?;

    let out: Vec<DoctorItem> = rows
        .into_iter()
        .map(|r| DoctorItem {
            doctor_id: r.doctor_id,
            user_id: r.user_id,
            display_name: r.display_name,
            title: r.title,
            specialty: r.specialty,
            experience_years: r.experience_years,
            online_enabled: r.online_enabled,
            offline_enabled: r.offline_enabled,
            status: r.status,
        })
        .collect();

    Ok(out.into_common_response().to_json())
}

#[utoipa::path(
    get,
    path = "/v1/doctors/{doctor_id}/schedules",
    tag = "v1",
    params(("doctor_id" = String, Path, description = "doctor uuid")),
    responses((status = 200, body = Vec<DoctorScheduleItem>))
)]
pub async fn get_doctor_schedules(
    Path(doctor_id): Path<String>,
) -> ResponseResult<Vec<DoctorScheduleItem>> {
    let api = service::api::doctor_api::DoctorApi::new(get_default_ctx());
    let rows = api
        .get_schedules(&doctor_id)
        .await
        .map_err(from_biz_error)?;

    let out: Vec<DoctorScheduleItem> = rows
        .into_iter()
        .map(|r| DoctorScheduleItem {
            schedule_id: r.schedule_id,
            mode: r.mode,
            weekday: r.weekday,
            slot_start: r.slot_start,
            slot_end: r.slot_end,
            capacity: r.capacity,
            status: r.status,
        })
        .collect();

    Ok(out.into_common_response().to_json())
}
