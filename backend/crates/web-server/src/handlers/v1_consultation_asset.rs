use axum::{Json, extract::Path, extract::Query};
use validator::Validate;

use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_consultation_asset::{
        ConsultationAssetQuery, SubmitWellPointsRequest, TongueImageItem, UploadTongueImageRequest,
        WellPointItem,
    },
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

#[utoipa::path(
    post,
    path = "/v1/patient/consultations/{consultation_id}/tongue-images",
    tag = "v1",
    request_body = UploadTongueImageRequest,
    params(("consultation_id" = String, Path, description = "consultation uuid")),
    responses((status = 200, body = TongueImageItem))
)]
pub async fn upload_tongue_image(
    Path(consultation_id): Path<String>,
    Json(req): Json<UploadTongueImageRequest>,
) -> ResponseResult<TongueImageItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::consultation_asset_api::ConsultationAssetApi::new(get_default_ctx());
    let created = api
        .upload_tongue_image(service::dto::consultation_asset::UploadTongueImageRequest {
            auth_user_id: req.auth_user_id,
            consultation_id,
            image_url: req.image_url,
            shot_part: req.shot_part,
            ai_analysis: req.ai_analysis,
        })
        .await
        .map_err(from_biz_error)?;

    Ok(TongueImageItem {
        image_id: created.image_id,
        consultation_id: created.consultation_id,
        uploaded_by_user_id: created.uploaded_by_user_id,
        image_url: created.image_url,
        shot_part: created.shot_part,
        ai_analysis: created.ai_analysis,
        created_at: created.created_at,
    }
    .into_common_response()
    .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/consultations/{consultation_id}/tongue-images",
    tag = "v1",
    params(("consultation_id" = String, Path, description = "consultation uuid"), ConsultationAssetQuery),
    responses((status = 200, body = Vec<TongueImageItem>))
)]
pub async fn list_tongue_images(
    Path(consultation_id): Path<String>,
    Query(query): Query<ConsultationAssetQuery>,
) -> ResponseResult<Vec<TongueImageItem>> {
    let api = service::api::consultation_asset_api::ConsultationAssetApi::new(get_default_ctx());
    let rows = api
        .list_tongue_images(&query.auth_user_id, &consultation_id)
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|row| TongueImageItem {
            image_id: row.image_id,
            consultation_id: row.consultation_id,
            uploaded_by_user_id: row.uploaded_by_user_id,
            image_url: row.image_url,
            shot_part: row.shot_part,
            ai_analysis: row.ai_analysis,
            created_at: row.created_at,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    post,
    path = "/v1/patient/consultations/{consultation_id}/well-points",
    tag = "v1",
    request_body = SubmitWellPointsRequest,
    params(("consultation_id" = String, Path, description = "consultation uuid")),
    responses((status = 200, body = Vec<WellPointItem>))
)]
pub async fn submit_well_points(
    Path(consultation_id): Path<String>,
    Json(req): Json<SubmitWellPointsRequest>,
) -> ResponseResult<Vec<WellPointItem>> {
    req.validate().map_err(Error::from)?;

    let api = service::api::consultation_asset_api::ConsultationAssetApi::new(get_default_ctx());
    let rows = api
        .submit_well_points(service::dto::consultation_asset::SubmitWellPointsRequest {
            auth_user_id: req.auth_user_id,
            consultation_id,
            measurements: req
                .measurements
                .into_iter()
                .map(
                    |item| service::dto::consultation_asset::WellPointMeasurementInput {
                        meridian_code: item.meridian_code,
                        point_name: item.point_name,
                        side: item.side,
                        score: item.score,
                    },
                )
                .collect(),
        })
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|row| WellPointItem {
            measurement_id: row.measurement_id,
            consultation_id: row.consultation_id,
            patient_id: row.patient_id,
            meridian_code: row.meridian_code,
            point_name: row.point_name,
            side: row.side,
            score: row.score,
            created_at: row.created_at,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/consultations/{consultation_id}/well-points",
    tag = "v1",
    params(("consultation_id" = String, Path, description = "consultation uuid"), ConsultationAssetQuery),
    responses((status = 200, body = Vec<WellPointItem>))
)]
pub async fn list_well_points(
    Path(consultation_id): Path<String>,
    Query(query): Query<ConsultationAssetQuery>,
) -> ResponseResult<Vec<WellPointItem>> {
    let api = service::api::consultation_asset_api::ConsultationAssetApi::new(get_default_ctx());
    let rows = api
        .list_well_points(&query.auth_user_id, &consultation_id)
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|row| WellPointItem {
            measurement_id: row.measurement_id,
            consultation_id: row.consultation_id,
            patient_id: row.patient_id,
            meridian_code: row.meridian_code,
            point_name: row.point_name,
            side: row.side,
            score: row.score,
            created_at: row.created_at,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}
