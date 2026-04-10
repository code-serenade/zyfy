use axum::{Json, extract::Path, extract::Query};
use validator::Validate;

use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_engagement::{
        AuthQuery, CreateFeedbackRequest, CreateMallOrderRequest, FeedbackItem, MallOrderItem,
        MallOrderItemDetail, MallProductItem, MarkMessageReadRequest, PointsAccountItem,
        PointsLedgerItem, ProductListQuery, UserMessageItem,
    },
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

pub async fn get_my_points(Query(query): Query<AuthQuery>) -> ResponseResult<PointsAccountItem> {
    let api = service::api::engagement_api::EngagementApi::new(get_default_ctx());
    let row = api
        .get_my_points(&query.auth_user_id)
        .await
        .map_err(from_biz_error)?;
    Ok(to_points(row).into_common_response().to_json())
}

pub async fn list_points_ledger(
    Query(query): Query<AuthQuery>,
) -> ResponseResult<Vec<PointsLedgerItem>> {
    let api = service::api::engagement_api::EngagementApi::new(get_default_ctx());
    let rows = api
        .list_points_ledger(&query.auth_user_id)
        .await
        .map_err(from_biz_error)?;
    Ok(rows
        .into_iter()
        .map(to_ledger)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

pub async fn list_mall_products(
    Query(query): Query<ProductListQuery>,
) -> ResponseResult<Vec<MallProductItem>> {
    let api = service::api::engagement_api::EngagementApi::new(get_default_ctx());
    let rows = api
        .list_mall_products(query.category.as_deref())
        .await
        .map_err(from_biz_error)?;
    Ok(rows
        .into_iter()
        .map(to_product)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

pub async fn create_mall_order(
    Json(req): Json<CreateMallOrderRequest>,
) -> ResponseResult<MallOrderItem> {
    req.validate().map_err(Error::from)?;
    let api = service::api::engagement_api::EngagementApi::new(get_default_ctx());
    let row = api
        .create_mall_order(service::dto::engagement::CreateMallOrderRequest {
            auth_user_id: req.auth_user_id,
            shipping_address: req.shipping_address,
            items: req
                .items
                .into_iter()
                .map(|i| service::dto::engagement::MallOrderItemInput {
                    product_id: i.product_id,
                    quantity: i.quantity,
                })
                .collect(),
        })
        .await
        .map_err(from_biz_error)?;
    Ok(to_order(row).into_common_response().to_json())
}

pub async fn list_my_mall_orders(
    Query(query): Query<AuthQuery>,
) -> ResponseResult<Vec<MallOrderItem>> {
    let api = service::api::engagement_api::EngagementApi::new(get_default_ctx());
    let rows = api
        .list_my_mall_orders(&query.auth_user_id)
        .await
        .map_err(from_biz_error)?;
    Ok(rows
        .into_iter()
        .map(to_order)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

pub async fn list_messages(Query(query): Query<AuthQuery>) -> ResponseResult<Vec<UserMessageItem>> {
    let api = service::api::engagement_api::EngagementApi::new(get_default_ctx());
    let rows = api
        .list_messages(&query.auth_user_id)
        .await
        .map_err(from_biz_error)?;
    Ok(rows
        .into_iter()
        .map(to_message)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

pub async fn mark_message_read(
    Path(message_id): Path<String>,
    Json(req): Json<MarkMessageReadRequest>,
) -> ResponseResult<UserMessageItem> {
    req.validate().map_err(Error::from)?;
    let api = service::api::engagement_api::EngagementApi::new(get_default_ctx());
    let row = api
        .mark_message_read(&req.auth_user_id, &message_id)
        .await
        .map_err(from_biz_error)?;
    Ok(to_message(row).into_common_response().to_json())
}

pub async fn create_feedback(
    Json(req): Json<CreateFeedbackRequest>,
) -> ResponseResult<FeedbackItem> {
    req.validate().map_err(Error::from)?;
    let api = service::api::engagement_api::EngagementApi::new(get_default_ctx());
    let row = api
        .create_feedback(service::dto::engagement::CreateFeedbackRequest {
            auth_user_id: req.auth_user_id,
            source_module: req.source_module,
            content: req.content,
            contact: req.contact,
        })
        .await
        .map_err(from_biz_error)?;
    Ok(to_feedback(row).into_common_response().to_json())
}

fn to_points(row: service::dto::engagement::PointsAccountItem) -> PointsAccountItem {
    PointsAccountItem {
        account_id: row.account_id,
        balance: row.balance,
        updated_at: row.updated_at,
    }
}

fn to_ledger(row: service::dto::engagement::PointsLedgerItem) -> PointsLedgerItem {
    PointsLedgerItem {
        ledger_id: row.ledger_id,
        change_amount: row.change_amount,
        biz_type: row.biz_type,
        biz_id: row.biz_id,
        remark: row.remark,
        created_at: row.created_at,
    }
}

fn to_product(row: service::dto::engagement::MallProductItem) -> MallProductItem {
    MallProductItem {
        product_id: row.product_id,
        name: row.name,
        category: row.category,
        points_cost: row.points_cost,
        stock: row.stock,
        is_virtual: row.is_virtual,
        status: row.status,
        cover_url: row.cover_url,
        description: row.description,
    }
}

fn to_order_item(row: service::dto::engagement::MallOrderItemDetail) -> MallOrderItemDetail {
    MallOrderItemDetail {
        product_id: row.product_id,
        product_name: row.product_name,
        points_cost: row.points_cost,
        quantity: row.quantity,
        subtotal_points: row.subtotal_points,
    }
}

fn to_order(row: service::dto::engagement::MallOrderItem) -> MallOrderItem {
    MallOrderItem {
        order_id: row.order_id,
        order_no: row.order_no,
        status: row.status,
        total_points: row.total_points,
        shipping_address: row.shipping_address,
        created_at: row.created_at,
        updated_at: row.updated_at,
        items: row.items.into_iter().map(to_order_item).collect(),
    }
}

fn to_message(row: service::dto::engagement::UserMessageItem) -> UserMessageItem {
    UserMessageItem {
        message_id: row.message_id,
        title: row.title,
        content: row.content,
        message_type: row.message_type,
        is_read: row.is_read,
        read_at: row.read_at,
        created_at: row.created_at,
    }
}

fn to_feedback(row: service::dto::engagement::FeedbackItem) -> FeedbackItem {
    FeedbackItem {
        feedback_id: row.feedback_id,
        source_module: row.source_module,
        content: row.content,
        contact: row.contact,
        status: row.status,
        created_at: row.created_at,
    }
}
