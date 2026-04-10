use axum::{Json, extract::Path, extract::Query};
use validator::Validate;

use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_prescription::{
        AcceptPrescriptionRequest, CreatePrescriptionRequest, PrescriptionDetail,
        PrescriptionDetailQuery, PrescriptionItem, PrescriptionListQuery,
    },
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

#[utoipa::path(
    post,
    path = "/v1/doctor/consultations/{consultation_id}/prescription",
    tag = "v1",
    request_body = CreatePrescriptionRequest,
    params(("consultation_id" = String, Path, description = "consultation uuid")),
    responses((status = 200, body = PrescriptionDetail))
)]
pub async fn create_doctor_prescription(
    Path(consultation_id): Path<String>,
    Json(req): Json<CreatePrescriptionRequest>,
) -> ResponseResult<PrescriptionDetail> {
    req.validate().map_err(Error::from)?;

    let api = service::api::prescription_api::PrescriptionApi::new(get_default_ctx());
    let created = api
        .create_doctor_prescription(service::dto::prescription::CreatePrescriptionRequest {
            auth_user_id: req.auth_user_id,
            consultation_id,
            diagnosis: req.diagnosis,
            method: req.method,
            doses: req.doses,
            cooking_method: req.cooking_method,
            precautions: req.precautions,
            advice: req.advice,
            items: req
                .items
                .into_iter()
                .map(
                    |item| service::dto::prescription::CreatePrescriptionItemRequest {
                        item_type: item.item_type,
                        medicine_name: item.medicine_name,
                        dosage_text: item.dosage_text,
                        unit: item.unit,
                        usage_text: item.usage_text,
                        sort_order: item.sort_order,
                    },
                )
                .collect(),
        })
        .await
        .map_err(from_biz_error)?;

    Ok(to_detail(created).into_common_response().to_json())
}

#[utoipa::path(
    get,
    path = "/v1/patient/prescriptions",
    tag = "v1",
    params(PrescriptionListQuery),
    responses((status = 200, body = Vec<PrescriptionDetail>))
)]
pub async fn list_patient_prescriptions(
    Query(query): Query<PrescriptionListQuery>,
) -> ResponseResult<Vec<PrescriptionDetail>> {
    let api = service::api::prescription_api::PrescriptionApi::new(get_default_ctx());
    let rows = api
        .list_patient_prescriptions(&query.auth_user_id, query.status.as_deref())
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(to_detail)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/prescriptions/{prescription_id}",
    tag = "v1",
    params(("prescription_id" = String, Path, description = "prescription uuid"), PrescriptionDetailQuery),
    responses((status = 200, body = PrescriptionDetail))
)]
pub async fn get_prescription_detail(
    Path(prescription_id): Path<String>,
    Query(query): Query<PrescriptionDetailQuery>,
) -> ResponseResult<PrescriptionDetail> {
    let api = service::api::prescription_api::PrescriptionApi::new(get_default_ctx());
    let row = api
        .get_prescription_detail(&query.auth_user_id, &prescription_id)
        .await
        .map_err(from_biz_error)?;

    Ok(to_detail(row).into_common_response().to_json())
}

#[utoipa::path(
    post,
    path = "/v1/patient/prescriptions/{prescription_id}/accept",
    tag = "v1",
    request_body = AcceptPrescriptionRequest,
    params(("prescription_id" = String, Path, description = "prescription uuid")),
    responses((status = 200, body = PrescriptionDetail))
)]
pub async fn accept_patient_prescription(
    Path(prescription_id): Path<String>,
    Json(req): Json<AcceptPrescriptionRequest>,
) -> ResponseResult<PrescriptionDetail> {
    req.validate().map_err(Error::from)?;

    let api = service::api::prescription_api::PrescriptionApi::new(get_default_ctx());
    let updated = api
        .accept_patient_prescription(
            service::dto::prescription::AcceptPrescriptionRequest {
                auth_user_id: req.auth_user_id,
                delivery_type: req.delivery_type,
                shipping_address: req.shipping_address,
                receiver_name: req.receiver_name,
                receiver_phone: req.receiver_phone,
            },
            &prescription_id,
        )
        .await
        .map_err(from_biz_error)?;

    Ok(to_detail(updated).into_common_response().to_json())
}

fn to_detail(row: service::dto::prescription::PrescriptionDetail) -> PrescriptionDetail {
    PrescriptionDetail {
        prescription_id: row.prescription_id,
        consultation_id: row.consultation_id,
        patient_id: row.patient_id,
        doctor_id: row.doctor_id,
        diagnosis: row.diagnosis,
        method: row.method,
        doses: row.doses,
        cooking_method: row.cooking_method,
        precautions: row.precautions,
        advice: row.advice,
        status: row.status,
        issued_at: row.issued_at,
        created_at: row.created_at,
        updated_at: row.updated_at,
        items: row
            .items
            .into_iter()
            .map(|item| PrescriptionItem {
                item_id: item.item_id,
                item_type: item.item_type,
                medicine_name: item.medicine_name,
                dosage_text: item.dosage_text,
                unit: item.unit,
                usage_text: item.usage_text,
                sort_order: item.sort_order,
            })
            .collect(),
    }
}
