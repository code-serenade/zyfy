use axum::{Json, extract::Path, extract::Query};
use validator::Validate;

use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_report::{ReportItem, ReportListQuery, UploadReportRequest},
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

#[utoipa::path(
    post,
    path = "/v1/reports",
    tag = "v1",
    request_body = UploadReportRequest,
    responses((status = 200, body = ReportItem))
)]
pub async fn upload_report(Json(req): Json<UploadReportRequest>) -> ResponseResult<ReportItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::report_api::ReportApi::new(get_default_ctx());
    let created = api
        .upload_report(service::dto::report::UploadReportRequest {
            auth_user_id: req.auth_user_id,
            course_id: req.course_id,
            consultation_id: req.consultation_id,
            report_type: req.report_type,
            title: req.title,
            content_json: req.content_json,
            attachment_url: req.attachment_url,
            report_time: req.report_time,
        })
        .await
        .map_err(from_biz_error)?;

    Ok(to_item(created).into_common_response().to_json())
}

#[utoipa::path(
    get,
    path = "/v1/courses/{course_id}/reports",
    tag = "v1",
    params(("course_id" = String, Path, description = "course uuid"), ReportListQuery),
    responses((status = 200, body = Vec<ReportItem>))
)]
pub async fn list_course_reports(
    Path(course_id): Path<String>,
    Query(query): Query<ReportListQuery>,
) -> ResponseResult<Vec<ReportItem>> {
    let api = service::api::report_api::ReportApi::new(get_default_ctx());
    let rows = api
        .list_course_reports(&query.auth_user_id, &course_id)
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(to_item)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

fn to_item(row: service::dto::report::ReportItem) -> ReportItem {
    ReportItem {
        report_id: row.report_id,
        course_id: row.course_id,
        consultation_id: row.consultation_id,
        uploaded_by_user_id: row.uploaded_by_user_id,
        report_type: row.report_type,
        title: row.title,
        content_json: row.content_json,
        attachment_url: row.attachment_url,
        report_time: row.report_time,
        created_at: row.created_at,
        updated_at: row.updated_at,
    }
}
