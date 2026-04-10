use db_core::{DbContext, error::BizError};
use repo::table::{content::ContentService, user::UserService};
use uuid::Uuid;

use crate::dto::learning::{
    ActivityItem, ActivityRegistrationItem, AddFavoriteRequest, FavoriteItem, LearningCourseItem,
    LearningProgressItem, UpdateLessonProgressRequest,
};

pub struct LearningApi {
    content_svc: ContentService,
    user_svc: UserService,
}

impl LearningApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            content_svc: ContentService::new(db.clone()),
            user_svc: UserService::new(db),
        }
    }

    pub async fn list_courses(
        &self,
        course_type: Option<&str>,
        category_id: Option<&str>,
        keyword: Option<&str>,
    ) -> Result<Vec<LearningCourseItem>, BizError> {
        let rows = self
            .content_svc
            .list_courses(course_type, category_id, keyword)
            .await?;
        Ok(rows.into_iter().map(to_course_item).collect())
    }

    pub async fn get_course(&self, course_id: &str) -> Result<LearningCourseItem, BizError> {
        let cid = Uuid::parse_str(course_id)
            .map_err(|e| BizError::new(4001, format!("invalid course_id: {e}")))?;
        let row = self
            .content_svc
            .get_course(cid)
            .await?
            .ok_or_else(|| BizError::new(4041, "course not found".to_owned()))?;
        Ok(to_course_item(row))
    }

    pub async fn enroll_course(
        &self,
        auth_user_id: &str,
        course_id: &str,
    ) -> Result<LearningProgressItem, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let cid = Uuid::parse_str(course_id)
            .map_err(|e| BizError::new(4001, format!("invalid course_id: {e}")))?;

        self.content_svc
            .get_course(cid)
            .await?
            .ok_or_else(|| BizError::new(4041, "course not found".to_owned()))?;

        let progress = self
            .content_svc
            .upsert_progress(repo::table::content::UpsertProgressInput {
                user_id: user.id,
                course_id: cid,
                progress_percent: 0,
                last_position_sec: 0,
            })
            .await?;
        Ok(to_progress_item(progress))
    }

    pub async fn update_lesson_progress(
        &self,
        lesson_id: &str,
        req: UpdateLessonProgressRequest,
    ) -> Result<LearningProgressItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let course_id = Uuid::parse_str(lesson_id)
            .map_err(|e| BizError::new(4001, format!("invalid lesson_id: {e}")))?;

        if req.progress_percent < 0 || req.progress_percent > 100 {
            return Err(BizError::new(
                4001,
                "progress_percent must be between 0 and 100".to_owned(),
            ));
        }
        if req.last_position_sec < 0 {
            return Err(BizError::new(
                4001,
                "last_position_sec must be >= 0".to_owned(),
            ));
        }

        let updated = self
            .content_svc
            .upsert_progress(repo::table::content::UpsertProgressInput {
                user_id: user.id,
                course_id,
                progress_percent: req.progress_percent,
                last_position_sec: req.last_position_sec,
            })
            .await?;
        Ok(to_progress_item(updated))
    }

    pub async fn list_my_learning_progress(
        &self,
        auth_user_id: &str,
    ) -> Result<Vec<LearningProgressItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let rows = self.content_svc.list_progress_by_user(user.id).await?;
        Ok(rows.into_iter().map(to_progress_item).collect())
    }

    pub async fn list_activities(&self) -> Result<Vec<ActivityItem>, BizError> {
        let rows = self.content_svc.list_activities().await?;
        Ok(rows.into_iter().map(to_activity_item).collect())
    }

    pub async fn register_activity(
        &self,
        activity_id: &str,
        auth_user_id: &str,
    ) -> Result<ActivityRegistrationItem, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let aid = Uuid::parse_str(activity_id)
            .map_err(|e| BizError::new(4001, format!("invalid activity_id: {e}")))?;
        self.content_svc
            .get_activity(aid)
            .await?
            .ok_or_else(|| BizError::new(4041, "activity not found".to_owned()))?;

        let row = self.content_svc.register_activity(aid, user.id).await?;
        Ok(ActivityRegistrationItem {
            registration_id: row.id.to_string(),
            activity_id: row.activity_id.to_string(),
            user_id: row.user_id.to_string(),
            status: row.status,
            created_at: row.created_at.to_string(),
        })
    }

    pub async fn list_favorites(&self, auth_user_id: &str) -> Result<Vec<FavoriteItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let rows = self.content_svc.list_favorites(user.id).await?;
        Ok(rows.into_iter().map(to_favorite_item).collect())
    }

    pub async fn add_favorite(&self, req: AddFavoriteRequest) -> Result<FavoriteItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let row = self
            .content_svc
            .add_favorite(repo::table::content::AddFavoriteInput {
                user_id: user.id,
                resource_type: req.resource_type,
                resource_id: req.resource_id,
                title: req.title,
            })
            .await?;
        Ok(to_favorite_item(row))
    }

    pub async fn remove_favorite(
        &self,
        auth_user_id: &str,
        favorite_id: &str,
    ) -> Result<(), BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let fid = Uuid::parse_str(favorite_id)
            .map_err(|e| BizError::new(4001, format!("invalid favorite_id: {e}")))?;
        self.content_svc
            .remove_favorite(user.id, fid)
            .await?
            .ok_or_else(|| BizError::new(4041, "favorite not found".to_owned()))?;
        Ok(())
    }
}

fn to_course_item(m: repo::entity::learning_courses::Model) -> LearningCourseItem {
    LearningCourseItem {
        course_id: m.id.to_string(),
        title: m.title,
        course_type: m.course_type,
        category_id: m.category_id,
        cover_url: m.cover_url,
        summary: m.summary,
        status: m.status,
    }
}

fn to_progress_item(m: repo::entity::lesson_progress::Model) -> LearningProgressItem {
    LearningProgressItem {
        progress_id: m.id.to_string(),
        course_id: m.course_id.to_string(),
        progress_percent: m.progress_percent,
        last_position_sec: m.last_position_sec,
        updated_at: m.updated_at.to_string(),
    }
}

fn to_activity_item(m: repo::entity::activities::Model) -> ActivityItem {
    ActivityItem {
        activity_id: m.id.to_string(),
        title: m.title,
        category: m.category,
        start_at: m.start_at.map(|t| t.to_string()),
        end_at: m.end_at.map(|t| t.to_string()),
        location: m.location,
        capacity: m.capacity,
        registered_count: m.registered_count,
        status: m.status,
    }
}

fn to_favorite_item(m: repo::entity::favorites::Model) -> FavoriteItem {
    FavoriteItem {
        favorite_id: m.id.to_string(),
        resource_type: m.resource_type,
        resource_id: m.resource_id,
        title: m.title,
        created_at: m.created_at.to_string(),
    }
}
