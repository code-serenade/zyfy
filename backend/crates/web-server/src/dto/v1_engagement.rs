use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct AuthQuery {
    pub auth_user_id: String,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct ProductListQuery {
    pub category: Option<String>,
    pub sort: Option<String>,
    pub page: Option<u64>,
    pub page_size: Option<u64>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct MallOrderLine {
    #[validate(length(min = 1))]
    pub product_id: String,
    pub quantity: i32,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateMallOrderRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    pub shipping_address: Option<String>,
    pub items: Vec<MallOrderLine>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct MarkMessageReadRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateFeedbackRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub source_module: String,
    #[validate(length(min = 1))]
    pub content: String,
    pub contact: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct PointsAccountItem {
    pub account_id: String,
    pub balance: i32,
    pub updated_at: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct PointsLedgerItem {
    pub ledger_id: String,
    pub change_amount: i32,
    pub biz_type: String,
    pub biz_id: Option<String>,
    pub remark: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct MallProductItem {
    pub product_id: String,
    pub name: String,
    pub category: Option<String>,
    pub points_cost: i32,
    pub stock: i32,
    pub is_virtual: bool,
    pub status: String,
    pub cover_url: Option<String>,
    pub description: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct MallOrderItemDetail {
    pub product_id: String,
    pub product_name: String,
    pub points_cost: i32,
    pub quantity: i32,
    pub subtotal_points: i32,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct MallOrderItem {
    pub order_id: String,
    pub order_no: String,
    pub status: String,
    pub total_points: i32,
    pub shipping_address: Option<String>,
    pub created_at: String,
    pub updated_at: String,
    pub items: Vec<MallOrderItemDetail>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct UserMessageItem {
    pub message_id: String,
    pub title: String,
    pub content: String,
    pub message_type: String,
    pub is_read: bool,
    pub read_at: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct FeedbackItem {
    pub feedback_id: String,
    pub source_module: String,
    pub content: String,
    pub contact: Option<String>,
    pub status: String,
    pub created_at: String,
}
