use axum::{Json, extract::Path, extract::Query};
use validator::Validate;

use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_delivery::{
        AdminDeliveryListQuery, CreateDeliveryOrderRequest, DeliveryOrderItem,
        PatientDeliveryListQuery, UpdateDeliveryStatusRequest,
    },
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

#[utoipa::path(
    post,
    path = "/v1/operator/delivery-orders",
    tag = "v1",
    request_body = CreateDeliveryOrderRequest,
    responses((status = 200, body = DeliveryOrderItem))
)]
pub async fn create_delivery_order(
    Json(req): Json<CreateDeliveryOrderRequest>,
) -> ResponseResult<DeliveryOrderItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::delivery_api::DeliveryApi::new(get_default_ctx());
    let created = api
        .create_delivery_order(service::dto::delivery::CreateDeliveryOrderRequest {
            auth_user_id: req.auth_user_id,
            prescription_id: req.prescription_id,
            patient_id: req.patient_id,
            order_type: req.order_type,
            shipping_address: req.shipping_address,
            receiver_name: req.receiver_name,
            receiver_phone: req.receiver_phone,
            courier: req.courier,
            tracking_no: req.tracking_no,
            estimated_delivery_date: req.estimated_delivery_date,
        })
        .await
        .map_err(from_biz_error)?;

    Ok(to_item(created).into_common_response().to_json())
}

#[utoipa::path(
    patch,
    path = "/v1/operator/delivery-orders/{order_id}/status",
    tag = "v1",
    request_body = UpdateDeliveryStatusRequest,
    params(("order_id" = String, Path, description = "delivery order uuid")),
    responses((status = 200, body = DeliveryOrderItem))
)]
pub async fn update_delivery_status(
    Path(order_id): Path<String>,
    Json(req): Json<UpdateDeliveryStatusRequest>,
) -> ResponseResult<DeliveryOrderItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::delivery_api::DeliveryApi::new(get_default_ctx());
    let updated = api
        .update_delivery_status(
            &order_id,
            service::dto::delivery::UpdateDeliveryStatusRequest {
                auth_user_id: req.auth_user_id,
                status: req.status,
                note: req.note,
                courier: req.courier,
                tracking_no: req.tracking_no,
            },
        )
        .await
        .map_err(from_biz_error)?;

    Ok(to_item(updated).into_common_response().to_json())
}

#[utoipa::path(
    get,
    path = "/v1/patient/delivery-orders",
    tag = "v1",
    params(PatientDeliveryListQuery),
    responses((status = 200, body = Vec<DeliveryOrderItem>))
)]
pub async fn list_patient_delivery_orders(
    Query(query): Query<PatientDeliveryListQuery>,
) -> ResponseResult<Vec<DeliveryOrderItem>> {
    let api = service::api::delivery_api::DeliveryApi::new(get_default_ctx());
    let rows = api
        .list_patient_orders(&query.auth_user_id, query.status.as_deref())
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(to_item)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/admin/delivery-orders",
    tag = "v1",
    params(AdminDeliveryListQuery),
    responses((status = 200, body = Vec<DeliveryOrderItem>))
)]
pub async fn list_admin_delivery_orders(
    Query(query): Query<AdminDeliveryListQuery>,
) -> ResponseResult<Vec<DeliveryOrderItem>> {
    let date_from = match query.date_from {
        Some(d) => Some(
            time::Date::parse(&d, &time::format_description::well_known::Iso8601::DATE)
                .map_err(|e| Error::Custom(format!("invalid date_from: {e}")))?,
        ),
        None => None,
    };
    let date_to = match query.date_to {
        Some(d) => Some(
            time::Date::parse(&d, &time::format_description::well_known::Iso8601::DATE)
                .map_err(|e| Error::Custom(format!("invalid date_to: {e}")))?,
        ),
        None => None,
    };

    let api = service::api::delivery_api::DeliveryApi::new(get_default_ctx());
    let rows = api
        .list_admin_orders(
            &query.auth_user_id,
            query.order_type.as_deref(),
            query.status.as_deref(),
            query.keyword.as_deref(),
            date_from,
            date_to,
        )
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(to_item)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

fn to_item(row: service::dto::delivery::DeliveryOrderItem) -> DeliveryOrderItem {
    DeliveryOrderItem {
        order_id: row.order_id,
        order_no: row.order_no,
        prescription_id: row.prescription_id,
        patient_id: row.patient_id,
        order_type: row.order_type,
        status: row.status,
        shipping_address: row.shipping_address,
        receiver_name: row.receiver_name,
        receiver_phone: row.receiver_phone,
        courier: row.courier,
        tracking_no: row.tracking_no,
        estimated_delivery_date: row.estimated_delivery_date,
        actual_delivery_at: row.actual_delivery_at,
        created_at: row.created_at,
        updated_at: row.updated_at,
    }
}
