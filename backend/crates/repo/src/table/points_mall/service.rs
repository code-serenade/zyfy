use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::entity::{
    feedbacks, mall_order_items, mall_orders, mall_products, point_accounts, point_ledger,
    user_messages,
};

impl_repository!(
    PointAccountsRepo,
    point_accounts::Entity,
    point_accounts::Model
);
impl_repository!(PointLedgerRepo, point_ledger::Entity, point_ledger::Model);
impl_repository!(
    MallProductsRepo,
    mall_products::Entity,
    mall_products::Model
);
impl_repository!(MallOrdersRepo, mall_orders::Entity, mall_orders::Model);
impl_repository!(
    MallOrderItemsRepo,
    mall_order_items::Entity,
    mall_order_items::Model
);
impl_repository!(
    UserMessagesRepo,
    user_messages::Entity,
    user_messages::Model
);
impl_repository!(FeedbacksRepo, feedbacks::Entity, feedbacks::Model);

pub struct PointsMallService {
    account_repo: PointAccountsRepo,
    ledger_repo: PointLedgerRepo,
    product_repo: MallProductsRepo,
    order_repo: MallOrdersRepo,
    order_item_repo: MallOrderItemsRepo,
    message_repo: UserMessagesRepo,
    feedback_repo: FeedbacksRepo,
}

pub struct CreateMallOrderItemInput {
    pub product_id: Uuid,
    pub quantity: i32,
}

pub struct CreateMallOrderInput {
    pub user_id: Uuid,
    pub shipping_address: Option<String>,
    pub items: Vec<CreateMallOrderItemInput>,
}

pub struct CreateFeedbackInput {
    pub user_id: Uuid,
    pub source_module: String,
    pub content: String,
    pub contact: Option<String>,
}

impl PointsMallService {
    pub fn new(db: DbContext) -> Self {
        Self {
            account_repo: PointAccountsRepo::new(db.clone()),
            ledger_repo: PointLedgerRepo::new(db.clone()),
            product_repo: MallProductsRepo::new(db.clone()),
            order_repo: MallOrdersRepo::new(db.clone()),
            order_item_repo: MallOrderItemsRepo::new(db.clone()),
            message_repo: UserMessagesRepo::new(db.clone()),
            feedback_repo: FeedbacksRepo::new(db),
        }
    }

    pub async fn get_or_create_account(&self, user_id: Uuid) -> BizResult<point_accounts::Model> {
        let cond = Condition::all().add(point_accounts::Column::UserId.eq(user_id));
        if let Some(m) = self.account_repo.find_with_filter(cond).await?.into_iter().next() {
            return Ok(m);
        }
        let active = point_accounts::ActiveModel {
            id: Set(Uuid::new_v4()),
            user_id: Set(user_id),
            balance: Set(0),
            updated_at: Set(OffsetDateTime::now_utc()),
        };
        self.account_repo.insert(active).await.map_err(Into::into)
    }

    pub async fn list_ledger(&self, account_id: Uuid) -> BizResult<Vec<point_ledger::Model>> {
        let cond = Condition::all().add(point_ledger::Column::AccountId.eq(account_id));
        self.ledger_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn list_products(
        &self,
        category: Option<&str>,
    ) -> BizResult<Vec<mall_products::Model>> {
        let mut cond = Condition::all().add(mall_products::Column::Status.eq("active"));
        if let Some(category) = category {
            cond = cond.add(mall_products::Column::Category.eq(category.to_owned()));
        }
        self.product_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn list_orders_by_user(&self, user_id: Uuid) -> BizResult<Vec<mall_orders::Model>> {
        let cond = Condition::all().add(mall_orders::Column::UserId.eq(user_id));
        self.order_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn list_order_items(
        &self,
        order_id: Uuid,
    ) -> BizResult<Vec<mall_order_items::Model>> {
        let cond = Condition::all().add(mall_order_items::Column::OrderId.eq(order_id));
        self.order_item_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn create_order(
        &self,
        input: CreateMallOrderInput,
    ) -> BizResult<Option<mall_orders::Model>> {
        let mut account = self.get_or_create_account(input.user_id).await?;

        let mut products = Vec::new();
        let mut total = 0_i32;
        for it in &input.items {
            let Some(product) = self.product_repo.find_by_id(it.product_id).await? else {
                return Ok(None);
            };
            if product.status != "active" || product.stock < it.quantity {
                return Ok(None);
            }
            total += product.points_cost * it.quantity;
            products.push((product, it.quantity));
        }

        if account.balance < total {
            return Ok(None);
        }

        account.balance -= total;
        let mut active_account: point_accounts::ActiveModel = account.clone().into();
        active_account.balance = Set(account.balance);
        active_account.updated_at = Set(OffsetDateTime::now_utc());
        self.account_repo.update(active_account).await?;

        let now = OffsetDateTime::now_utc();
        let order_no = format!("MO{}", now.unix_timestamp_nanos());
        let order = self
            .order_repo
            .insert(mall_orders::ActiveModel {
                id: Set(Uuid::new_v4()),
                order_no: Set(order_no),
                user_id: Set(input.user_id),
                status: Set("pending".to_owned()),
                total_points: Set(total),
                shipping_address: Set(input.shipping_address),
                created_at: Set(now),
                updated_at: Set(now),
            })
            .await?;

        for (product, quantity) in products {
            self.order_item_repo
                .insert(mall_order_items::ActiveModel {
                    id: Set(Uuid::new_v4()),
                    order_id: Set(order.id),
                    product_id: Set(product.id),
                    product_name: Set(product.name.clone()),
                    points_cost: Set(product.points_cost),
                    quantity: Set(quantity),
                    subtotal_points: Set(product.points_cost * quantity),
                })
                .await?;

            let mut active_product: mall_products::ActiveModel = product.into();
            active_product.stock = Set(active_product.stock.take().unwrap_or(0) - quantity);
            active_product.updated_at = Set(OffsetDateTime::now_utc());
            self.product_repo.update(active_product).await?;
        }

        self.ledger_repo
            .insert(point_ledger::ActiveModel {
                id: Set(Uuid::new_v4()),
                account_id: Set(account.id),
                change_amount: Set(-total),
                biz_type: Set("mall_order".to_owned()),
                biz_id: Set(Some(order.id.to_string())),
                remark: Set(Some("商城下单".to_owned())),
                created_at: Set(now),
            })
            .await?;

        Ok(Some(order))
    }

    pub async fn list_messages(&self, user_id: Uuid) -> BizResult<Vec<user_messages::Model>> {
        let cond = Condition::all().add(user_messages::Column::UserId.eq(user_id));
        self.message_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn mark_message_read(
        &self,
        user_id: Uuid,
        message_id: Uuid,
    ) -> BizResult<Option<user_messages::Model>> {
        let Some(m) = self.message_repo.find_by_id(message_id).await? else {
            return Ok(None);
        };
        if m.user_id != user_id {
            return Ok(None);
        }
        let mut active: user_messages::ActiveModel = m.into();
        active.is_read = Set(true);
        active.read_at = Set(Some(OffsetDateTime::now_utc()));
        let updated = self.message_repo.update(active).await?;
        Ok(Some(updated))
    }

    pub async fn create_feedback(&self, input: CreateFeedbackInput) -> BizResult<feedbacks::Model> {
        self.feedback_repo
            .insert(feedbacks::ActiveModel {
                id: Set(Uuid::new_v4()),
                user_id: Set(input.user_id),
                source_module: Set(input.source_module),
                content: Set(input.content),
                contact: Set(input.contact),
                status: Set("new".to_owned()),
                created_at: Set(OffsetDateTime::now_utc()),
            })
            .await
            .map_err(Into::into)
    }
}
