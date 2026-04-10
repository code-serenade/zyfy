use db_core::{DbContext, error::BizError};
use repo::table::{points_mall::PointsMallService, user::UserService};
use uuid::Uuid;

use crate::dto::engagement::{
    CreateFeedbackRequest, CreateMallOrderRequest, FeedbackItem, MallOrderItem,
    MallOrderItemDetail, MallProductItem, PointsAccountItem, PointsLedgerItem, UserMessageItem,
};

pub struct EngagementApi {
    points_svc: PointsMallService,
    user_svc: UserService,
}

impl EngagementApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            points_svc: PointsMallService::new(db.clone()),
            user_svc: UserService::new(db),
        }
    }

    pub async fn get_my_points(&self, auth_user_id: &str) -> Result<PointsAccountItem, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let account = self.points_svc.get_or_create_account(user.id).await?;
        Ok(PointsAccountItem {
            account_id: account.id.to_string(),
            balance: account.balance,
            updated_at: account.updated_at.to_string(),
        })
    }

    pub async fn list_points_ledger(
        &self,
        auth_user_id: &str,
    ) -> Result<Vec<PointsLedgerItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let account = self.points_svc.get_or_create_account(user.id).await?;
        let rows = self.points_svc.list_ledger(account.id).await?;
        Ok(rows
            .into_iter()
            .map(|m| PointsLedgerItem {
                ledger_id: m.id.to_string(),
                change_amount: m.change_amount,
                biz_type: m.biz_type,
                biz_id: m.biz_id,
                remark: m.remark,
                created_at: m.created_at.to_string(),
            })
            .collect())
    }

    pub async fn list_mall_products(
        &self,
        category: Option<&str>,
    ) -> Result<Vec<MallProductItem>, BizError> {
        let rows = self.points_svc.list_products(category).await?;
        Ok(rows.into_iter().map(to_product_item).collect())
    }

    pub async fn create_mall_order(
        &self,
        req: CreateMallOrderRequest,
    ) -> Result<MallOrderItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        if req.items.is_empty() {
            return Err(BizError::new(4001, "items cannot be empty".to_owned()));
        }

        let mut items = Vec::with_capacity(req.items.len());
        for i in req.items {
            let pid = Uuid::parse_str(&i.product_id)
                .map_err(|e| BizError::new(4001, format!("invalid product_id: {e}")))?;
            if i.quantity <= 0 {
                return Err(BizError::new(4001, "quantity must be > 0".to_owned()));
            }
            items.push(repo::table::points_mall::CreateMallOrderItemInput {
                product_id: pid,
                quantity: i.quantity,
            });
        }

        let order = self
            .points_svc
            .create_order(repo::table::points_mall::CreateMallOrderInput {
                user_id: user.id,
                shipping_address: req.shipping_address,
                items,
            })
            .await?
            .ok_or_else(|| BizError::new(4091, "create mall order failed".to_owned()))?;

        let detail = self.build_order(order).await?;
        Ok(detail)
    }

    pub async fn list_my_mall_orders(
        &self,
        auth_user_id: &str,
    ) -> Result<Vec<MallOrderItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let rows = self.points_svc.list_orders_by_user(user.id).await?;
        let mut out = Vec::with_capacity(rows.len());
        for row in rows {
            out.push(self.build_order(row).await?);
        }
        Ok(out)
    }

    pub async fn list_messages(
        &self,
        auth_user_id: &str,
    ) -> Result<Vec<UserMessageItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let rows = self.points_svc.list_messages(user.id).await?;
        Ok(rows
            .into_iter()
            .map(|m| UserMessageItem {
                message_id: m.id.to_string(),
                title: m.title,
                content: m.content,
                message_type: m.message_type,
                is_read: m.is_read,
                read_at: m.read_at.map(|t| t.to_string()),
                created_at: m.created_at.to_string(),
            })
            .collect())
    }

    pub async fn mark_message_read(
        &self,
        auth_user_id: &str,
        message_id: &str,
    ) -> Result<UserMessageItem, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let mid = Uuid::parse_str(message_id)
            .map_err(|e| BizError::new(4001, format!("invalid message_id: {e}")))?;
        let updated = self
            .points_svc
            .mark_message_read(user.id, mid)
            .await?
            .ok_or_else(|| BizError::new(4041, "message not found".to_owned()))?;

        Ok(UserMessageItem {
            message_id: updated.id.to_string(),
            title: updated.title,
            content: updated.content,
            message_type: updated.message_type,
            is_read: updated.is_read,
            read_at: updated.read_at.map(|t| t.to_string()),
            created_at: updated.created_at.to_string(),
        })
    }

    pub async fn create_feedback(
        &self,
        req: CreateFeedbackRequest,
    ) -> Result<FeedbackItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let row = self
            .points_svc
            .create_feedback(repo::table::points_mall::CreateFeedbackInput {
                user_id: user.id,
                source_module: req.source_module,
                content: req.content,
                contact: req.contact,
            })
            .await?;

        Ok(FeedbackItem {
            feedback_id: row.id.to_string(),
            source_module: row.source_module,
            content: row.content,
            contact: row.contact,
            status: row.status,
            created_at: row.created_at.to_string(),
        })
    }

    async fn build_order(
        &self,
        order: repo::entity::mall_orders::Model,
    ) -> Result<MallOrderItem, BizError> {
        let item_rows = self.points_svc.list_order_items(order.id).await?;
        let items: Vec<MallOrderItemDetail> = item_rows
            .into_iter()
            .map(|i| MallOrderItemDetail {
                product_id: i.product_id.to_string(),
                product_name: i.product_name,
                points_cost: i.points_cost,
                quantity: i.quantity,
                subtotal_points: i.subtotal_points,
            })
            .collect();

        Ok(MallOrderItem {
            order_id: order.id.to_string(),
            order_no: order.order_no,
            status: order.status,
            total_points: order.total_points,
            shipping_address: order.shipping_address,
            created_at: order.created_at.to_string(),
            updated_at: order.updated_at.to_string(),
            items,
        })
    }
}

fn to_product_item(m: repo::entity::mall_products::Model) -> MallProductItem {
    MallProductItem {
        product_id: m.id.to_string(),
        name: m.name,
        category: m.category,
        points_cost: m.points_cost,
        stock: m.stock,
        is_virtual: m.is_virtual,
        status: m.status,
        cover_url: m.cover_url,
        description: m.description,
    }
}
