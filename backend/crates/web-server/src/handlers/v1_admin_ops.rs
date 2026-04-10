use axum::{Json, extract::Path, extract::Query};
use validator::Validate;

use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_admin_ops::{
        AdminClinicItem, AdminCreateClinicRequest, AdminCreateImportJobRequest,
        AdminImportJobDetailQuery, AdminImportJobItem, AdminOpsAuthQuery, AdminSubscriptionItem,
        AdminUpdateClinicRequest, AdminUpdateSubscriptionRequest,
    },
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

pub async fn list_admin_clinics(
    Query(query): Query<AdminOpsAuthQuery>,
) -> ResponseResult<Vec<AdminClinicItem>> {
    let api = service::api::admin_ops_api::AdminOpsApi::new(get_default_ctx());
    let rows = api
        .list_clinics(&query.auth_user_id, query.status.as_deref())
        .await
        .map_err(from_biz_error)?;
    Ok(rows
        .into_iter()
        .map(to_clinic)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

pub async fn create_admin_clinic(
    Json(req): Json<AdminCreateClinicRequest>,
) -> ResponseResult<AdminClinicItem> {
    req.validate().map_err(Error::from)?;
    let api = service::api::admin_ops_api::AdminOpsApi::new(get_default_ctx());
    let row = api
        .create_clinic(service::dto::admin::CreateClinicRequest {
            auth_user_id: req.auth_user_id,
            name: req.name,
            contact_phone: req.contact_phone,
            address: req.address,
            status: req.status,
        })
        .await
        .map_err(from_biz_error)?;
    Ok(to_clinic(row).into_common_response().to_json())
}

pub async fn update_admin_clinic(
    Path(clinic_id): Path<String>,
    Json(req): Json<AdminUpdateClinicRequest>,
) -> ResponseResult<AdminClinicItem> {
    req.validate().map_err(Error::from)?;
    let api = service::api::admin_ops_api::AdminOpsApi::new(get_default_ctx());
    let row = api
        .update_clinic(
            &clinic_id,
            service::dto::admin::UpdateClinicRequest {
                auth_user_id: req.auth_user_id,
                name: req.name,
                contact_phone: req.contact_phone,
                address: req.address,
                status: req.status,
            },
        )
        .await
        .map_err(from_biz_error)?;
    Ok(to_clinic(row).into_common_response().to_json())
}

pub async fn list_admin_subscriptions(
    Query(query): Query<AdminOpsAuthQuery>,
) -> ResponseResult<Vec<AdminSubscriptionItem>> {
    let api = service::api::admin_ops_api::AdminOpsApi::new(get_default_ctx());
    let rows = api
        .list_subscriptions(&query.auth_user_id, query.status.as_deref())
        .await
        .map_err(from_biz_error)?;
    Ok(rows
        .into_iter()
        .map(to_subscription)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

pub async fn update_admin_subscription(
    Path(subscription_id): Path<String>,
    Json(req): Json<AdminUpdateSubscriptionRequest>,
) -> ResponseResult<AdminSubscriptionItem> {
    req.validate().map_err(Error::from)?;
    let api = service::api::admin_ops_api::AdminOpsApi::new(get_default_ctx());
    let row = api
        .update_subscription(
            &subscription_id,
            service::dto::admin::UpdateSubscriptionRequest {
                auth_user_id: req.auth_user_id,
                status: req.status,
                end_date: req.end_date,
            },
        )
        .await
        .map_err(from_biz_error)?;
    Ok(to_subscription(row).into_common_response().to_json())
}

pub async fn create_admin_import_job(
    Json(req): Json<AdminCreateImportJobRequest>,
) -> ResponseResult<AdminImportJobItem> {
    req.validate().map_err(Error::from)?;
    let api = service::api::admin_ops_api::AdminOpsApi::new(get_default_ctx());
    let row = api
        .create_import_job(service::dto::admin::CreateImportJobRequest {
            auth_user_id: req.auth_user_id,
            job_type: req.job_type,
            file_name: req.file_name,
        })
        .await
        .map_err(from_biz_error)?;
    Ok(to_import_job(row).into_common_response().to_json())
}

pub async fn get_admin_import_job(
    Path(import_job_id): Path<String>,
    Query(query): Query<AdminImportJobDetailQuery>,
) -> ResponseResult<AdminImportJobItem> {
    let api = service::api::admin_ops_api::AdminOpsApi::new(get_default_ctx());
    let row = api
        .get_import_job(&query.auth_user_id, &import_job_id)
        .await
        .map_err(from_biz_error)?;
    Ok(to_import_job(row).into_common_response().to_json())
}

fn to_clinic(row: service::dto::admin::AdminClinicItem) -> AdminClinicItem {
    AdminClinicItem {
        clinic_id: row.clinic_id,
        name: row.name,
        contact_phone: row.contact_phone,
        address: row.address,
        status: row.status,
        created_at: row.created_at,
        updated_at: row.updated_at,
    }
}

fn to_subscription(row: service::dto::admin::AdminSubscriptionItem) -> AdminSubscriptionItem {
    AdminSubscriptionItem {
        subscription_id: row.subscription_id,
        doctor_id: row.doctor_id,
        plan_name: row.plan_name,
        status: row.status,
        start_date: row.start_date,
        end_date: row.end_date,
        created_at: row.created_at,
        updated_at: row.updated_at,
    }
}

fn to_import_job(row: service::dto::admin::AdminImportJobItem) -> AdminImportJobItem {
    AdminImportJobItem {
        import_job_id: row.import_job_id,
        created_by_user_id: row.created_by_user_id,
        job_type: row.job_type,
        file_name: row.file_name,
        status: row.status,
        total_count: row.total_count,
        success_count: row.success_count,
        failed_count: row.failed_count,
        error_message: row.error_message,
        created_at: row.created_at,
        updated_at: row.updated_at,
    }
}
