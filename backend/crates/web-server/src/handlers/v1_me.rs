use axum::extract::Query;
use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_me::{MeQuery, MeResponse},
    error::from_biz_error,
    statics::db_manager::get_default_ctx,
};

#[utoipa::path(
    get,
    path = "/v1/me",
    tag = "v1",
    params(MeQuery),
    responses((status = 200, body = MeResponse))
)]
pub async fn get_me(Query(query): Query<MeQuery>) -> ResponseResult<MeResponse> {
    let api = service::api::me_api::MeApi::new(get_default_ctx());
    let me = api
        .get_me(&query.auth_user_id)
        .await
        .map_err(from_biz_error)?;

    Ok(MeResponse {
        user_id: me.user_id,
        display_name: me.display_name,
        roles: me.roles,
    }
    .into_common_response()
    .to_json())
}
