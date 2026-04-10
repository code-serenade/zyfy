use axum::{Json, extract::Path, extract::Query};
use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};
use validator::Validate;

use crate::{
    dto::v1_admin::{
        AdminAuthQuery, AdminDoctorItem, AdminPatientItem, AdminRecordItem, AdminRecordListQuery,
        AdminUpdateDoctorRequest, DashboardStatistics, StatusCount,
    },
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

#[utoipa::path(
    get,
    path = "/v1/admin/dashboard/statistics",
    tag = "v1",
    params(AdminAuthQuery),
    responses((status = 200, body = DashboardStatistics))
)]
pub async fn dashboard_statistics(
    Query(query): Query<AdminAuthQuery>,
) -> ResponseResult<DashboardStatistics> {
    let api = service::api::admin_api::AdminApi::new(get_default_ctx());
    let s = api
        .dashboard_statistics(&query.auth_user_id)
        .await
        .map_err(from_biz_error)?;

    Ok(DashboardStatistics {
        total_patients: s.total_patients,
        total_doctors: s.total_doctors,
        active_courses: s.active_courses,
        pending_appointments: s.pending_appointments,
        delivery_status_distribution: s
            .delivery_status_distribution
            .into_iter()
            .map(|d| StatusCount {
                status: d.status,
                count: d.count,
            })
            .collect(),
    }
    .into_common_response()
    .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/admin/doctors",
    tag = "v1",
    params(AdminAuthQuery),
    responses((status = 200, body = Vec<AdminDoctorItem>))
)]
pub async fn list_admin_doctors(
    Query(query): Query<AdminAuthQuery>,
) -> ResponseResult<Vec<AdminDoctorItem>> {
    let api = service::api::admin_api::AdminApi::new(get_default_ctx());
    let rows = api
        .list_doctors(&query.auth_user_id)
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|r| AdminDoctorItem {
            doctor_id: r.doctor_id,
            user_id: r.user_id,
            display_name: r.display_name,
            title: r.title,
            specialty: r.specialty,
            experience_years: r.experience_years,
            intro: r.intro,
            phone: r.phone,
            online_enabled: r.online_enabled,
            offline_enabled: r.offline_enabled,
            status: r.status,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/admin/doctors/{doctor_id}",
    tag = "v1",
    params(("doctor_id" = String, Path, description = "doctor uuid"), AdminAuthQuery),
    responses((status = 200, body = AdminDoctorItem))
)]
pub async fn get_admin_doctor_detail(
    Path(doctor_id): Path<String>,
    Query(query): Query<AdminAuthQuery>,
) -> ResponseResult<AdminDoctorItem> {
    let api = service::api::admin_api::AdminApi::new(get_default_ctx());
    let row = api
        .get_doctor_detail(&query.auth_user_id, &doctor_id)
        .await
        .map_err(from_biz_error)?;

    Ok(AdminDoctorItem {
        doctor_id: row.doctor_id,
        user_id: row.user_id,
        display_name: row.display_name,
        title: row.title,
        specialty: row.specialty,
        experience_years: row.experience_years,
        intro: row.intro,
        phone: row.phone,
        online_enabled: row.online_enabled,
        offline_enabled: row.offline_enabled,
        status: row.status,
    }
    .into_common_response()
    .to_json())
}

#[utoipa::path(
    patch,
    path = "/v1/admin/doctors/{doctor_id}",
    tag = "v1",
    request_body = AdminUpdateDoctorRequest,
    params(("doctor_id" = String, Path, description = "doctor uuid")),
    responses((status = 200, body = AdminDoctorItem))
)]
pub async fn update_admin_doctor(
    Path(doctor_id): Path<String>,
    Json(req): Json<AdminUpdateDoctorRequest>,
) -> ResponseResult<AdminDoctorItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::admin_api::AdminApi::new(get_default_ctx());
    let row = api
        .update_doctor(
            &doctor_id,
            service::dto::admin::UpdateDoctorRequest {
                auth_user_id: req.auth_user_id,
                title: req.title,
                specialty: req.specialty,
                online_enabled: req.online_enabled,
                offline_enabled: req.offline_enabled,
                status: req.status,
            },
        )
        .await
        .map_err(from_biz_error)?;

    Ok(AdminDoctorItem {
        doctor_id: row.doctor_id,
        user_id: row.user_id,
        display_name: row.display_name,
        title: row.title,
        specialty: row.specialty,
        experience_years: row.experience_years,
        intro: row.intro,
        phone: row.phone,
        online_enabled: row.online_enabled,
        offline_enabled: row.offline_enabled,
        status: row.status,
    }
    .into_common_response()
    .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/admin/patients",
    tag = "v1",
    params(AdminAuthQuery),
    responses((status = 200, body = Vec<AdminPatientItem>))
)]
pub async fn list_admin_patients(
    Query(query): Query<AdminAuthQuery>,
) -> ResponseResult<Vec<AdminPatientItem>> {
    let api = service::api::admin_api::AdminApi::new(get_default_ctx());
    let rows = api
        .list_patients(&query.auth_user_id)
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|r| AdminPatientItem {
            patient_id: r.patient_id,
            user_id: r.user_id,
            auth_user_id: r.auth_user_id,
            display_name: r.display_name,
            real_name: r.real_name,
            gender: r.gender,
            phone: r.phone,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/admin/patients/{patient_id}",
    tag = "v1",
    params(("patient_id" = String, Path, description = "patient uuid"), AdminAuthQuery),
    responses((status = 200, body = AdminPatientItem))
)]
pub async fn get_admin_patient_detail(
    Path(patient_id): Path<String>,
    Query(query): Query<AdminAuthQuery>,
) -> ResponseResult<AdminPatientItem> {
    let api = service::api::admin_api::AdminApi::new(get_default_ctx());
    let r = api
        .get_patient_detail(&query.auth_user_id, &patient_id)
        .await
        .map_err(from_biz_error)?;

    Ok(AdminPatientItem {
        patient_id: r.patient_id,
        user_id: r.user_id,
        auth_user_id: r.auth_user_id,
        display_name: r.display_name,
        real_name: r.real_name,
        gender: r.gender,
        phone: r.phone,
    }
    .into_common_response()
    .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/admin/records",
    tag = "v1",
    params(AdminRecordListQuery),
    responses((status = 200, body = Vec<AdminRecordItem>))
)]
pub async fn list_admin_records(
    Query(query): Query<AdminRecordListQuery>,
) -> ResponseResult<Vec<AdminRecordItem>> {
    let api = service::api::admin_api::AdminApi::new(get_default_ctx());
    let rows = api
        .list_records(&query.auth_user_id, query.status.as_deref())
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|r| AdminRecordItem {
            course_id: r.course_id,
            patient_id: r.patient_id,
            doctor_id: r.doctor_id,
            disease_name: r.disease_name,
            status: r.status,
            consultation_count: r.consultation_count,
            prescription_count: r.prescription_count,
            start_date: r.start_date,
            updated_at: r.updated_at,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/admin/records/{course_id}",
    tag = "v1",
    params(("course_id" = String, Path, description = "course uuid"), AdminAuthQuery),
    responses((status = 200, body = AdminRecordItem))
)]
pub async fn get_admin_record_detail(
    Path(course_id): Path<String>,
    Query(query): Query<AdminAuthQuery>,
) -> ResponseResult<AdminRecordItem> {
    let api = service::api::admin_api::AdminApi::new(get_default_ctx());
    let r = api
        .get_record_detail(&query.auth_user_id, &course_id)
        .await
        .map_err(from_biz_error)?;

    Ok(AdminRecordItem {
        course_id: r.course_id,
        patient_id: r.patient_id,
        doctor_id: r.doctor_id,
        disease_name: r.disease_name,
        status: r.status,
        consultation_count: r.consultation_count,
        prescription_count: r.prescription_count,
        start_date: r.start_date,
        updated_at: r.updated_at,
    }
    .into_common_response()
    .to_json())
}


