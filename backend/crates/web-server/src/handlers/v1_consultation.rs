use axum::{Json, extract::Path, extract::Query};
use validator::Validate;

use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_consultation::{ConsultationItem, ConsultationListQuery, CreateConsultationRequest},
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

#[utoipa::path(
    post,
    path = "/v1/doctor/consultations",
    tag = "v1",
    request_body = CreateConsultationRequest,
    responses((status = 200, body = ConsultationItem))
)]
pub async fn create_doctor_consultation(
    Json(req): Json<CreateConsultationRequest>,
) -> ResponseResult<ConsultationItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::consultation_api::ConsultationApi::new(get_default_ctx());
    let created = api
        .create_doctor_consultation(service::dto::consultation::CreateConsultationRequest {
            auth_user_id: req.auth_user_id,
            course_id: req.course_id,
            appointment_id: req.appointment_id,
            consultation_type: req.consultation_type,
            consultation_time: req.consultation_time,
            chief_complaint: req.chief_complaint,
            present_illness: req.present_illness,
            past_history: req.past_history,
            tongue_exam_text: req.tongue_exam_text,
            pulse_exam_text: req.pulse_exam_text,
            tcm_diagnosis: req.tcm_diagnosis,
            syndrome: req.syndrome,
            treatment_principle: req.treatment_principle,
            method: req.method,
            doctor_notes: req.doctor_notes,
        })
        .await
        .map_err(from_biz_error)?;

    Ok(ConsultationItem {
        consultation_id: created.consultation_id,
        course_id: created.course_id,
        appointment_id: created.appointment_id,
        patient_id: created.patient_id,
        doctor_id: created.doctor_id,
        consultation_type: created.consultation_type,
        consultation_time: created.consultation_time,
        chief_complaint: created.chief_complaint,
        present_illness: created.present_illness,
        past_history: created.past_history,
        tongue_exam_text: created.tongue_exam_text,
        pulse_exam_text: created.pulse_exam_text,
        tcm_diagnosis: created.tcm_diagnosis,
        syndrome: created.syndrome,
        treatment_principle: created.treatment_principle,
        method: created.method,
        doctor_notes: created.doctor_notes,
        created_at: created.created_at,
        updated_at: created.updated_at,
    }
    .into_common_response()
    .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/courses/{course_id}/consultations",
    tag = "v1",
    params(("course_id" = String, Path, description = "course uuid"), ConsultationListQuery),
    responses((status = 200, body = Vec<ConsultationItem>))
)]
pub async fn list_course_consultations(
    Path(course_id): Path<String>,
    Query(query): Query<ConsultationListQuery>,
) -> ResponseResult<Vec<ConsultationItem>> {
    let api = service::api::consultation_api::ConsultationApi::new(get_default_ctx());
    let rows = api
        .list_course_consultations(&query.auth_user_id, &course_id)
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|r| ConsultationItem {
            consultation_id: r.consultation_id,
            course_id: r.course_id,
            appointment_id: r.appointment_id,
            patient_id: r.patient_id,
            doctor_id: r.doctor_id,
            consultation_type: r.consultation_type,
            consultation_time: r.consultation_time,
            chief_complaint: r.chief_complaint,
            present_illness: r.present_illness,
            past_history: r.past_history,
            tongue_exam_text: r.tongue_exam_text,
            pulse_exam_text: r.pulse_exam_text,
            tcm_diagnosis: r.tcm_diagnosis,
            syndrome: r.syndrome,
            treatment_principle: r.treatment_principle,
            method: r.method,
            doctor_notes: r.doctor_notes,
            created_at: r.created_at,
            updated_at: r.updated_at,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/consultations/{consultation_id}",
    tag = "v1",
    params(("consultation_id" = String, Path, description = "consultation uuid"), ConsultationListQuery),
    responses((status = 200, body = ConsultationItem))
)]
pub async fn get_consultation_detail(
    Path(consultation_id): Path<String>,
    Query(query): Query<ConsultationListQuery>,
) -> ResponseResult<ConsultationItem> {
    let api = service::api::consultation_api::ConsultationApi::new(get_default_ctx());
    let row = api
        .get_consultation_detail(&query.auth_user_id, &consultation_id)
        .await
        .map_err(from_biz_error)?;

    Ok(ConsultationItem {
        consultation_id: row.consultation_id,
        course_id: row.course_id,
        appointment_id: row.appointment_id,
        patient_id: row.patient_id,
        doctor_id: row.doctor_id,
        consultation_type: row.consultation_type,
        consultation_time: row.consultation_time,
        chief_complaint: row.chief_complaint,
        present_illness: row.present_illness,
        past_history: row.past_history,
        tongue_exam_text: row.tongue_exam_text,
        pulse_exam_text: row.pulse_exam_text,
        tcm_diagnosis: row.tcm_diagnosis,
        syndrome: row.syndrome,
        treatment_principle: row.treatment_principle,
        method: row.method,
        doctor_notes: row.doctor_notes,
        created_at: row.created_at,
        updated_at: row.updated_at,
    }
    .into_common_response()
    .to_json())
}
