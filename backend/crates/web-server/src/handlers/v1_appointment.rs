use axum::{Json, extract::Path, extract::Query};
use validator::Validate;

use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_appointment::{
        AppointmentItem, AppointmentListQuery, CreateAppointmentRequest,
        UpdateAppointmentStatusRequest,
    },
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

#[utoipa::path(
    post,
    path = "/v1/patient/appointments",
    tag = "v1",
    request_body = CreateAppointmentRequest,
    responses((status = 200, body = AppointmentItem))
)]
pub async fn create_patient_appointment(
    Json(req): Json<CreateAppointmentRequest>,
) -> ResponseResult<AppointmentItem> {
    req.validate().map_err(Error::from)?;
    let api = service::api::appointment_api::AppointmentApi::new(get_default_ctx());

    let created = api
        .create_patient_appointment(service::dto::appointment::CreateAppointmentRequest {
            auth_user_id: req.auth_user_id,
            doctor_id: req.doctor_id,
            mode: req.mode,
            appointment_date: req.appointment_date,
            appointment_time: req.appointment_time,
            reason: req.reason,
        })
        .await
        .map_err(from_biz_error)?;

    Ok(AppointmentItem {
        appointment_id: created.appointment_id,
        patient_id: created.patient_id,
        doctor_id: created.doctor_id,
        mode: created.mode,
        appointment_date: created.appointment_date,
        appointment_time: created.appointment_time,
        reason: created.reason,
        status: created.status,
        source: created.source,
        created_at: created.created_at,
        updated_at: created.updated_at,
    }
    .into_common_response()
    .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/patient/appointments",
    tag = "v1",
    params(AppointmentListQuery),
    responses((status = 200, body = Vec<AppointmentItem>))
)]
pub async fn list_patient_appointments(
    Query(query): Query<AppointmentListQuery>,
) -> ResponseResult<Vec<AppointmentItem>> {
    let api = service::api::appointment_api::AppointmentApi::new(get_default_ctx());
    let rows = api
        .list_patient_appointments(&query.auth_user_id, query.status.as_deref())
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|r| AppointmentItem {
            appointment_id: r.appointment_id,
            patient_id: r.patient_id,
            doctor_id: r.doctor_id,
            mode: r.mode,
            appointment_date: r.appointment_date,
            appointment_time: r.appointment_time,
            reason: r.reason,
            status: r.status,
            source: r.source,
            created_at: r.created_at,
            updated_at: r.updated_at,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    patch,
    path = "/v1/patient/appointments/{appointment_id}/cancel",
    tag = "v1",
    request_body = UpdateAppointmentStatusRequest,
    params(("appointment_id" = String, Path, description = "appointment uuid")),
    responses((status = 200, body = AppointmentItem))
)]
pub async fn cancel_patient_appointment(
    Path(appointment_id): Path<String>,
    Json(req): Json<UpdateAppointmentStatusRequest>,
) -> ResponseResult<AppointmentItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::appointment_api::AppointmentApi::new(get_default_ctx());
    let updated = api
        .cancel_patient_appointment(&req.auth_user_id, &appointment_id)
        .await
        .map_err(from_biz_error)?;

    Ok(AppointmentItem {
        appointment_id: updated.appointment_id,
        patient_id: updated.patient_id,
        doctor_id: updated.doctor_id,
        mode: updated.mode,
        appointment_date: updated.appointment_date,
        appointment_time: updated.appointment_time,
        reason: updated.reason,
        status: updated.status,
        source: updated.source,
        created_at: updated.created_at,
        updated_at: updated.updated_at,
    }
    .into_common_response()
    .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/doctor/appointments",
    tag = "v1",
    params(AppointmentListQuery),
    responses((status = 200, body = Vec<AppointmentItem>))
)]
pub async fn list_doctor_appointments(
    Query(query): Query<AppointmentListQuery>,
) -> ResponseResult<Vec<AppointmentItem>> {
    let api = service::api::appointment_api::AppointmentApi::new(get_default_ctx());
    let rows = api
        .list_doctor_appointments(&query.auth_user_id, query.status.as_deref())
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|r| AppointmentItem {
            appointment_id: r.appointment_id,
            patient_id: r.patient_id,
            doctor_id: r.doctor_id,
            mode: r.mode,
            appointment_date: r.appointment_date,
            appointment_time: r.appointment_time,
            reason: r.reason,
            status: r.status,
            source: r.source,
            created_at: r.created_at,
            updated_at: r.updated_at,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    patch,
    path = "/v1/doctor/appointments/{appointment_id}/status",
    tag = "v1",
    request_body = UpdateAppointmentStatusRequest,
    params(("appointment_id" = String, Path, description = "appointment uuid")),
    responses((status = 200, body = AppointmentItem))
)]
pub async fn update_doctor_appointment_status(
    Path(appointment_id): Path<String>,
    Json(req): Json<UpdateAppointmentStatusRequest>,
) -> ResponseResult<AppointmentItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::appointment_api::AppointmentApi::new(get_default_ctx());
    let updated = api
        .update_doctor_appointment_status(&req.auth_user_id, &appointment_id, &req.status)
        .await
        .map_err(from_biz_error)?;

    Ok(AppointmentItem {
        appointment_id: updated.appointment_id,
        patient_id: updated.patient_id,
        doctor_id: updated.doctor_id,
        mode: updated.mode,
        appointment_date: updated.appointment_date,
        appointment_time: updated.appointment_time,
        reason: updated.reason,
        status: updated.status,
        source: updated.source,
        created_at: updated.created_at,
        updated_at: updated.updated_at,
    }
    .into_common_response()
    .to_json())
}
