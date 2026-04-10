use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize)]
pub struct PointsAccountItem {
    pub account_id: String,
    pub balance: i32,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct PointsLedgerItem {
    pub ledger_id: String,
    pub change_amount: i32,
    pub biz_type: String,
    pub biz_id: Option<String>,
    pub remark: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize)]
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

#[derive(Debug, Clone, Deserialize)]
pub struct MallOrderItemInput {
    pub product_id: String,
    pub quantity: i32,
}

#[derive(Debug, Clone, Deserialize)]
pub struct CreateMallOrderRequest {
    pub auth_user_id: String,
    pub shipping_address: Option<String>,
    pub items: Vec<MallOrderItemInput>,
}

#[derive(Debug, Clone, Serialize)]
pub struct MallOrderItemDetail {
    pub product_id: String,
    pub product_name: String,
    pub points_cost: i32,
    pub quantity: i32,
    pub subtotal_points: i32,
}

#[derive(Debug, Clone, Serialize)]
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

#[derive(Debug, Clone, Serialize)]
pub struct UserMessageItem {
    pub message_id: String,
    pub title: String,
    pub content: String,
    pub message_type: String,
    pub is_read: bool,
    pub read_at: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct MarkMessageReadRequest {
    pub auth_user_id: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct CreateFeedbackRequest {
    pub auth_user_id: String,
    pub source_module: String,
    pub content: String,
    pub contact: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct FeedbackItem {
    pub feedback_id: String,
    pub source_module: String,
    pub content: String,
    pub contact: Option<String>,
    pub status: String,
    pub created_at: String,
}
