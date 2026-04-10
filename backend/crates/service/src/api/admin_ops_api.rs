use db_core::{DbContext, error::BizError};
use repo::table::{admin_ops::AdminOpsService, user::UserService};
use time::Date;
use uuid::Uuid;

use crate::dto::admin::{
    AdminClinicItem, AdminImportJobItem, AdminSubscriptionItem, CreateClinicRequest,
    CreateImportJobRequest, UpdateClinicRequest, UpdateSubscriptionRequest,
};

pub struct AdminOpsApi {
    ops_svc: AdminOpsService,
    user_svc: UserService,
}

impl AdminOpsApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            ops_svc: AdminOpsService::new(db.clone()),
            user_svc: UserService::new(db),
        }
    }

    pub async fn list_clinics(
        &self,
        auth_user_id: &str,
        status: Option<&str>,
    ) -> Result<Vec<AdminClinicItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        self.ensure_admin(user.id).await?;

        let rows = self.ops_svc.list_clinics(status).await?;
        Ok(rows.into_iter().map(to_clinic_item).collect())
    }

    pub async fn create_clinic(
        &self,
        req: CreateClinicRequest,
    ) -> Result<AdminClinicItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        self.ensure_admin(user.id).await?;

        let created = self
            .ops_svc
            .create_clinic(repo::table::admin_ops::CreateClinicInput {
                name: req.name,
                contact_phone: req.contact_phone,
                address: req.address,
                status: req.status,
            })
            .await?;
        Ok(to_clinic_item(created))
    }

    pub async fn update_clinic(
        &self,
        clinic_id: &str,
        req: UpdateClinicRequest,
    ) -> Result<AdminClinicItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        self.ensure_admin(user.id).await?;

        let clinic_id = Uuid::parse_str(clinic_id)
            .map_err(|e| BizError::new(4001, format!("invalid clinic_id: {e}")))?;
        let updated = self
            .ops_svc
            .update_clinic(
                clinic_id,
                repo::table::admin_ops::UpdateClinicInput {
                    name: req.name,
                    contact_phone: req.contact_phone,
                    address: req.address,
                    status: req.status,
                },
            )
            .await?
            .ok_or_else(|| BizError::new(4041, "clinic not found".to_owned()))?;

        Ok(to_clinic_item(updated))
    }

    pub async fn list_subscriptions(
        &self,
        auth_user_id: &str,
        status: Option<&str>,
    ) -> Result<Vec<AdminSubscriptionItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        self.ensure_admin(user.id).await?;

        let rows = self.ops_svc.list_subscriptions(status).await?;
        Ok(rows.into_iter().map(to_subscription_item).collect())
    }

    pub async fn update_subscription(
        &self,
        subscription_id: &str,
        req: UpdateSubscriptionRequest,
    ) -> Result<AdminSubscriptionItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        self.ensure_admin(user.id).await?;

        let sid = Uuid::parse_str(subscription_id)
            .map_err(|e| BizError::new(4001, format!("invalid subscription_id: {e}")))?;
        let end_date = match req.end_date {
            Some(d) => Some(
                Date::parse(&d, &time::format_description::well_known::Iso8601::DATE)
                    .map_err(|e| BizError::new(4001, format!("invalid end_date: {e}")))?,
            ),
            None => None,
        };

        let updated = self
            .ops_svc
            .update_subscription(
                sid,
                repo::table::admin_ops::UpdateSubscriptionInput {
                    status: req.status,
                    end_date,
                },
            )
            .await?
            .ok_or_else(|| BizError::new(4041, "subscription not found".to_owned()))?;

        Ok(to_subscription_item(updated))
    }

    pub async fn create_import_job(
        &self,
        req: CreateImportJobRequest,
    ) -> Result<AdminImportJobItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        self.ensure_admin(user.id).await?;

        let created = self
            .ops_svc
            .create_import_job(repo::table::admin_ops::CreateImportJobInput {
                created_by_user_id: user.id,
                job_type: req.job_type,
                file_name: req.file_name,
            })
            .await?;

        Ok(to_import_job_item(created))
    }

    pub async fn get_import_job(
        &self,
        auth_user_id: &str,
        import_job_id: &str,
    ) -> Result<AdminImportJobItem, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        self.ensure_admin(user.id).await?;

        let iid = Uuid::parse_str(import_job_id)
            .map_err(|e| BizError::new(4001, format!("invalid import_job_id: {e}")))?;
        let row = self
            .ops_svc
            .get_import_job(iid)
            .await?
            .ok_or_else(|| BizError::new(4041, "import job not found".to_owned()))?;
        Ok(to_import_job_item(row))
    }

    async fn ensure_admin(&self, user_id: Uuid) -> Result<(), BizError> {
        let roles = self.user_svc.list_roles(user_id).await?;
        if roles.iter().any(|r| r == "admin") {
            return Ok(());
        }
        Err(BizError::new(4031, "admin role required".to_owned()))
    }
}

fn to_clinic_item(m: repo::entity::clinics::Model) -> AdminClinicItem {
    AdminClinicItem {
        clinic_id: m.id.to_string(),
        name: m.name,
        contact_phone: m.contact_phone,
        address: m.address,
        status: m.status,
        created_at: m.created_at.to_string(),
        updated_at: m.updated_at.to_string(),
    }
}

fn to_subscription_item(m: repo::entity::doctor_subscriptions::Model) -> AdminSubscriptionItem {
    AdminSubscriptionItem {
        subscription_id: m.id.to_string(),
        doctor_id: m.doctor_id.to_string(),
        plan_name: m.plan_name,
        status: m.status,
        start_date: m.start_date.to_string(),
        end_date: m.end_date.map(|d| d.to_string()),
        created_at: m.created_at.to_string(),
        updated_at: m.updated_at.to_string(),
    }
}

fn to_import_job_item(m: repo::entity::import_jobs::Model) -> AdminImportJobItem {
    AdminImportJobItem {
        import_job_id: m.id.to_string(),
        created_by_user_id: m.created_by_user_id.to_string(),
        job_type: m.job_type,
        file_name: m.file_name,
        status: m.status,
        total_count: m.total_count,
        success_count: m.success_count,
        failed_count: m.failed_count,
        error_message: m.error_message,
        created_at: m.created_at.to_string(),
        updated_at: m.updated_at.to_string(),
    }
}
