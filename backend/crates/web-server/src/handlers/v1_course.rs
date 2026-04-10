use axum::{Json, extract::Path, extract::Query};
use validator::Validate;

use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_course::{CourseDetailQuery, CourseItem, CourseListQuery, CreateCourseRequest},
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

#[utoipa::path(
    post,
    path = "/v1/doctor/courses",
    tag = "v1",
    request_body = CreateCourseRequest,
    responses((status = 200, body = CourseItem))
)]
pub async fn create_doctor_course(
    Json(req): Json<CreateCourseRequest>,
) -> ResponseResult<CourseItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::course_api::CourseApi::new(get_default_ctx());
    let created = api
        .create_doctor_course(service::dto::course::CreateCourseRequest {
            auth_user_id: req.auth_user_id,
            patient_id: req.patient_id,
            disease_name: req.disease_name,
            mode: req.mode,
            initial_symptoms: req.initial_symptoms,
        })
        .await
        .map_err(from_biz_error)?;

    Ok(CourseItem {
        course_id: created.course_id,
        patient_id: created.patient_id,
        primary_doctor_id: created.primary_doctor_id,
        disease_name: created.disease_name,
        mode: created.mode,
        status: created.status,
        start_date: created.start_date,
        end_date: created.end_date,
        initial_symptoms: created.initial_symptoms,
        summary: created.summary,
        created_at: created.created_at,
        updated_at: created.updated_at,
    }
    .into_common_response()
    .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/patient/courses",
    tag = "v1",
    params(CourseListQuery),
    responses((status = 200, body = Vec<CourseItem>))
)]
pub async fn list_patient_courses(
    Query(query): Query<CourseListQuery>,
) -> ResponseResult<Vec<CourseItem>> {
    let api = service::api::course_api::CourseApi::new(get_default_ctx());
    let rows = api
        .list_patient_courses(&query.auth_user_id, query.status.as_deref())
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|r| CourseItem {
            course_id: r.course_id,
            patient_id: r.patient_id,
            primary_doctor_id: r.primary_doctor_id,
            disease_name: r.disease_name,
            mode: r.mode,
            status: r.status,
            start_date: r.start_date,
            end_date: r.end_date,
            initial_symptoms: r.initial_symptoms,
            summary: r.summary,
            created_at: r.created_at,
            updated_at: r.updated_at,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/doctor/courses",
    tag = "v1",
    params(CourseListQuery),
    responses((status = 200, body = Vec<CourseItem>))
)]
pub async fn list_doctor_courses(
    Query(query): Query<CourseListQuery>,
) -> ResponseResult<Vec<CourseItem>> {
    let api = service::api::course_api::CourseApi::new(get_default_ctx());
    let rows = api
        .list_doctor_courses(
            &query.auth_user_id,
            query.status.as_deref(),
            query.keyword.as_deref(),
        )
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|r| CourseItem {
            course_id: r.course_id,
            patient_id: r.patient_id,
            primary_doctor_id: r.primary_doctor_id,
            disease_name: r.disease_name,
            mode: r.mode,
            status: r.status,
            start_date: r.start_date,
            end_date: r.end_date,
            initial_symptoms: r.initial_symptoms,
            summary: r.summary,
            created_at: r.created_at,
            updated_at: r.updated_at,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/courses/{course_id}",
    tag = "v1",
    params(("course_id" = String, Path, description = "course uuid"), CourseDetailQuery),
    responses((status = 200, body = CourseItem))
)]
pub async fn get_course_detail(
    Path(course_id): Path<String>,
    Query(query): Query<CourseDetailQuery>,
) -> ResponseResult<CourseItem> {
    let api = service::api::course_api::CourseApi::new(get_default_ctx());
    let row = api
        .get_course_detail(&query.auth_user_id, &course_id)
        .await
        .map_err(from_biz_error)?;

    Ok(CourseItem {
        course_id: row.course_id,
        patient_id: row.patient_id,
        primary_doctor_id: row.primary_doctor_id,
        disease_name: row.disease_name,
        mode: row.mode,
        status: row.status,
        start_date: row.start_date,
        end_date: row.end_date,
        initial_symptoms: row.initial_symptoms,
        summary: row.summary,
        created_at: row.created_at,
        updated_at: row.updated_at,
    }
    .into_common_response()
    .to_json())
}
