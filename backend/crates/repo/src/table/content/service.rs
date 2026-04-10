use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::entity::{
    activities, activity_registrations, favorites, learning_courses, lesson_progress,
};

impl_repository!(
    LearningCoursesRepo,
    learning_courses::Entity,
    learning_courses::Model
);
impl_repository!(
    LessonProgressRepo,
    lesson_progress::Entity,
    lesson_progress::Model
);
impl_repository!(ActivitiesRepo, activities::Entity, activities::Model);
impl_repository!(
    ActivityRegistrationsRepo,
    activity_registrations::Entity,
    activity_registrations::Model
);
impl_repository!(FavoritesRepo, favorites::Entity, favorites::Model);

pub struct ContentService {
    course_repo: LearningCoursesRepo,
    progress_repo: LessonProgressRepo,
    activity_repo: ActivitiesRepo,
    registration_repo: ActivityRegistrationsRepo,
    favorite_repo: FavoritesRepo,
}

pub struct UpsertProgressInput {
    pub user_id: Uuid,
    pub course_id: Uuid,
    pub progress_percent: i32,
    pub last_position_sec: i32,
}

pub struct AddFavoriteInput {
    pub user_id: Uuid,
    pub resource_type: String,
    pub resource_id: String,
    pub title: Option<String>,
}

impl ContentService {
    pub fn new(db: DbContext) -> Self {
        Self {
            course_repo: LearningCoursesRepo::new(db.clone()),
            progress_repo: LessonProgressRepo::new(db.clone()),
            activity_repo: ActivitiesRepo::new(db.clone()),
            registration_repo: ActivityRegistrationsRepo::new(db.clone()),
            favorite_repo: FavoritesRepo::new(db),
        }
    }

    pub async fn list_courses(
        &self,
        course_type: Option<&str>,
        category_id: Option<&str>,
        keyword: Option<&str>,
    ) -> BizResult<Vec<learning_courses::Model>> {
        let mut cond = Condition::all().add(learning_courses::Column::Status.eq("published"));
        if let Some(course_type) = course_type {
            cond = cond.add(learning_courses::Column::CourseType.eq(course_type.to_owned()));
        }
        if let Some(category_id) = category_id {
            cond = cond.add(learning_courses::Column::CategoryId.eq(category_id.to_owned()));
        }
        if let Some(keyword) = keyword {
            let kw = keyword.trim();
            if !kw.is_empty() {
                cond = cond.add(
                    Condition::any()
                        .add(learning_courses::Column::Title.contains(kw))
                        .add(learning_courses::Column::Summary.contains(kw)),
                );
            }
        }
        self.course_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn get_course(&self, id: Uuid) -> BizResult<Option<learning_courses::Model>> {
        self.course_repo.find_by_id(id).await.map_err(Into::into)
    }

    pub async fn upsert_progress(
        &self,
        input: UpsertProgressInput,
    ) -> BizResult<lesson_progress::Model> {
        let cond = Condition::all()
            .add(lesson_progress::Column::UserId.eq(input.user_id))
            .add(lesson_progress::Column::CourseId.eq(input.course_id));

        if let Some(model) = self.progress_repo.find_with_filter(cond).await?.into_iter().next() {
            let mut active: lesson_progress::ActiveModel = model.into();
            active.progress_percent = Set(input.progress_percent);
            active.last_position_sec = Set(input.last_position_sec);
            active.updated_at = Set(OffsetDateTime::now_utc());
            return self.progress_repo.update(active).await.map_err(Into::into);
        }

        let active = lesson_progress::ActiveModel {
            id: Set(Uuid::new_v4()),
            user_id: Set(input.user_id),
            course_id: Set(input.course_id),
            progress_percent: Set(input.progress_percent),
            last_position_sec: Set(input.last_position_sec),
            updated_at: Set(OffsetDateTime::now_utc()),
        };
        self.progress_repo.insert(active).await.map_err(Into::into)
    }

    pub async fn list_progress_by_user(
        &self,
        user_id: Uuid,
    ) -> BizResult<Vec<lesson_progress::Model>> {
        let cond = Condition::all().add(lesson_progress::Column::UserId.eq(user_id));
        self.progress_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn list_activities(&self) -> BizResult<Vec<activities::Model>> {
        let cond = Condition::all().add(activities::Column::Status.eq("published"));
        self.activity_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn get_activity(&self, id: Uuid) -> BizResult<Option<activities::Model>> {
        self.activity_repo.find_by_id(id).await.map_err(Into::into)
    }

    pub async fn register_activity(
        &self,
        activity_id: Uuid,
        user_id: Uuid,
    ) -> BizResult<activity_registrations::Model> {
        let cond = Condition::all()
            .add(activity_registrations::Column::ActivityId.eq(activity_id))
            .add(activity_registrations::Column::UserId.eq(user_id));
        if let Some(row) = self.registration_repo.find_with_filter(cond).await?.into_iter().next() {
            return Ok(row);
        }

        let active = activity_registrations::ActiveModel {
            id: Set(Uuid::new_v4()),
            activity_id: Set(activity_id),
            user_id: Set(user_id),
            status: Set("registered".to_owned()),
            created_at: Set(OffsetDateTime::now_utc()),
        };
        self.registration_repo
            .insert(active)
            .await
            .map_err(Into::into)
    }

    pub async fn list_favorites(&self, user_id: Uuid) -> BizResult<Vec<favorites::Model>> {
        let cond = Condition::all().add(favorites::Column::UserId.eq(user_id));
        self.favorite_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn add_favorite(&self, input: AddFavoriteInput) -> BizResult<favorites::Model> {
        let cond = Condition::all()
            .add(favorites::Column::UserId.eq(input.user_id))
            .add(favorites::Column::ResourceType.eq(input.resource_type.clone()))
            .add(favorites::Column::ResourceId.eq(input.resource_id.clone()));
        if let Some(row) = self.favorite_repo.find_with_filter(cond).await?.into_iter().next() {
            return Ok(row);
        }

        let active = favorites::ActiveModel {
            id: Set(Uuid::new_v4()),
            user_id: Set(input.user_id),
            resource_type: Set(input.resource_type),
            resource_id: Set(input.resource_id),
            title: Set(input.title),
            created_at: Set(OffsetDateTime::now_utc()),
        };
        self.favorite_repo.insert(active).await.map_err(Into::into)
    }

    pub async fn remove_favorite(
        &self,
        user_id: Uuid,
        favorite_id: Uuid,
    ) -> BizResult<Option<favorites::Model>> {
        let Some(model) = self.favorite_repo.find_by_id(favorite_id).await? else {
            return Ok(None);
        };
        if model.user_id != user_id {
            return Ok(None);
        }
        self.favorite_repo.delete(model.clone().into()).await?;
        Ok(Some(model))
    }
}
