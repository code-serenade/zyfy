use axum::{Json, extract::Path, extract::Query};
use validator::Validate;

use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};

use crate::{
    dto::v1_learning::{
        ActivityItem, ActivityRegistrationItem, AddFavoriteRequest, AuthQuery, CourseListQuery,
        FavoriteItem, LearningCourseItem, LearningProgressItem, UpdateLessonProgressRequest,
    },
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

pub async fn list_courses(
    Query(query): Query<CourseListQuery>,
) -> ResponseResult<Vec<LearningCourseItem>> {
    let api = service::api::learning_api::LearningApi::new(get_default_ctx());
    let rows = api
        .list_courses(
            query.course_type.as_deref(),
            query.category_id.as_deref(),
            query.keyword.as_deref(),
        )
        .await
        .map_err(from_biz_error)?;
    Ok(rows
        .into_iter()
        .map(to_course)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

pub async fn get_course_detail(
    Path(course_id): Path<String>,
) -> ResponseResult<LearningCourseItem> {
    let api = service::api::learning_api::LearningApi::new(get_default_ctx());
    let row = api.get_course(&course_id).await.map_err(from_biz_error)?;
    Ok(to_course(row).into_common_response().to_json())
}

pub async fn enroll_course(
    Path(course_id): Path<String>,
    Query(query): Query<AuthQuery>,
) -> ResponseResult<LearningProgressItem> {
    let api = service::api::learning_api::LearningApi::new(get_default_ctx());
    let row = api
        .enroll_course(&query.auth_user_id, &course_id)
        .await
        .map_err(from_biz_error)?;
    Ok(to_progress(row).into_common_response().to_json())
}

pub async fn update_lesson_progress(
    Path(lesson_id): Path<String>,
    Json(req): Json<UpdateLessonProgressRequest>,
) -> ResponseResult<LearningProgressItem> {
    req.validate().map_err(Error::from)?;
    let api = service::api::learning_api::LearningApi::new(get_default_ctx());
    let row = api
        .update_lesson_progress(
            &lesson_id,
            service::dto::learning::UpdateLessonProgressRequest {
                auth_user_id: req.auth_user_id,
                progress_percent: req.progress_percent,
                last_position_sec: req.last_position_sec,
            },
        )
        .await
        .map_err(from_biz_error)?;
    Ok(to_progress(row).into_common_response().to_json())
}

pub async fn list_my_learning_progress(
    Query(query): Query<AuthQuery>,
) -> ResponseResult<Vec<LearningProgressItem>> {
    let api = service::api::learning_api::LearningApi::new(get_default_ctx());
    let rows = api
        .list_my_learning_progress(&query.auth_user_id)
        .await
        .map_err(from_biz_error)?;
    Ok(rows
        .into_iter()
        .map(to_progress)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

pub async fn list_activities() -> ResponseResult<Vec<ActivityItem>> {
    let api = service::api::learning_api::LearningApi::new(get_default_ctx());
    let rows = api.list_activities().await.map_err(from_biz_error)?;
    Ok(rows
        .into_iter()
        .map(to_activity)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

pub async fn register_activity(
    Path(activity_id): Path<String>,
    Query(query): Query<AuthQuery>,
) -> ResponseResult<ActivityRegistrationItem> {
    let api = service::api::learning_api::LearningApi::new(get_default_ctx());
    let row = api
        .register_activity(&activity_id, &query.auth_user_id)
        .await
        .map_err(from_biz_error)?;
    Ok(to_registration(row).into_common_response().to_json())
}

pub async fn list_favorites(Query(query): Query<AuthQuery>) -> ResponseResult<Vec<FavoriteItem>> {
    let api = service::api::learning_api::LearningApi::new(get_default_ctx());
    let rows = api
        .list_favorites(&query.auth_user_id)
        .await
        .map_err(from_biz_error)?;
    Ok(rows
        .into_iter()
        .map(to_favorite)
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

pub async fn add_favorite(Json(req): Json<AddFavoriteRequest>) -> ResponseResult<FavoriteItem> {
    req.validate().map_err(Error::from)?;
    let api = service::api::learning_api::LearningApi::new(get_default_ctx());
    let row = api
        .add_favorite(service::dto::learning::AddFavoriteRequest {
            auth_user_id: req.auth_user_id,
            resource_type: req.resource_type,
            resource_id: req.resource_id,
            title: req.title,
        })
        .await
        .map_err(from_biz_error)?;
    Ok(to_favorite(row).into_common_response().to_json())
}

pub async fn delete_favorite(
    Path(favorite_id): Path<String>,
    Query(query): Query<AuthQuery>,
) -> ResponseResult<String> {
    let api = service::api::learning_api::LearningApi::new(get_default_ctx());
    api.remove_favorite(&query.auth_user_id, &favorite_id)
        .await
        .map_err(from_biz_error)?;
    Ok("ok".to_owned().into_common_response().to_json())
}

fn to_course(row: service::dto::learning::LearningCourseItem) -> LearningCourseItem {
    LearningCourseItem {
        course_id: row.course_id,
        title: row.title,
        course_type: row.course_type,
        category_id: row.category_id,
        cover_url: row.cover_url,
        summary: row.summary,
        status: row.status,
    }
}

fn to_progress(row: service::dto::learning::LearningProgressItem) -> LearningProgressItem {
    LearningProgressItem {
        progress_id: row.progress_id,
        course_id: row.course_id,
        progress_percent: row.progress_percent,
        last_position_sec: row.last_position_sec,
        updated_at: row.updated_at,
    }
}

fn to_activity(row: service::dto::learning::ActivityItem) -> ActivityItem {
    ActivityItem {
        activity_id: row.activity_id,
        title: row.title,
        category: row.category,
        start_at: row.start_at,
        end_at: row.end_at,
        location: row.location,
        capacity: row.capacity,
        registered_count: row.registered_count,
        status: row.status,
    }
}

fn to_registration(
    row: service::dto::learning::ActivityRegistrationItem,
) -> ActivityRegistrationItem {
    ActivityRegistrationItem {
        registration_id: row.registration_id,
        activity_id: row.activity_id,
        user_id: row.user_id,
        status: row.status,
        created_at: row.created_at,
    }
}

fn to_favorite(row: service::dto::learning::FavoriteItem) -> FavoriteItem {
    FavoriteItem {
        favorite_id: row.favorite_id,
        resource_type: row.resource_type,
        resource_id: row.resource_id,
        title: row.title,
        created_at: row.created_at,
    }
}
