use axum::{Json, extract::Query};
use validator::Validate;

use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_medication::{
        CreateMedicationLogRequest, MedicationLogItem, MedicationPlanItem, MedicationPlanListQuery,
    },
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

#[utoipa::path(
    post,
    path = "/v1/patient/medication-logs",
    tag = "v1",
    request_body = CreateMedicationLogRequest,
    responses((status = 200, body = MedicationLogItem))
)]
pub async fn create_medication_log(
    Json(req): Json<CreateMedicationLogRequest>,
) -> ResponseResult<MedicationLogItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::medication_api::MedicationApi::new(get_default_ctx());
    let created = api
        .create_medication_log(service::dto::medication::CreateMedicationLogRequest {
            auth_user_id: req.auth_user_id,
            plan_id: req.plan_id,
            taken_at: req.taken_at,
            status: req.status,
            feedback: req.feedback,
        })
        .await
        .map_err(from_biz_error)?;

    Ok(MedicationLogItem {
        log_id: created.log_id,
        plan_id: created.plan_id,
        patient_id: created.patient_id,
        taken_at: created.taken_at,
        status: created.status,
        feedback: created.feedback,
        created_at: created.created_at,
    }
    .into_common_response()
    .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/patient/medication-plans",
    tag = "v1",
    params(MedicationPlanListQuery),
    responses((status = 200, body = Vec<MedicationPlanItem>))
)]
pub async fn list_medication_plans(
    Query(query): Query<MedicationPlanListQuery>,
) -> ResponseResult<Vec<MedicationPlanItem>> {
    let api = service::api::medication_api::MedicationApi::new(get_default_ctx());
    let rows = api
        .list_medication_plans(&query.auth_user_id, query.status.as_deref())
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|p| MedicationPlanItem {
            plan_id: p.plan_id,
            prescription_id: p.prescription_id,
            start_date: p.start_date,
            end_date: p.end_date,
            total_doses: p.total_doses,
            reminder_scheme: p.reminder_scheme,
            status: p.status,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}
