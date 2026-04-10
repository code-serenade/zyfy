use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::{ActiveValue::Set, ColumnTrait, Condition};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::entity::{patient_profiles, user_roles, users};

impl_repository!(UsersRepo, users::Entity, users::Model);
impl_repository!(UserRolesRepo, user_roles::Entity, user_roles::Model);
impl_repository!(
    PatientProfilesRepo,
    patient_profiles::Entity,
    patient_profiles::Model
);

pub struct UserService {
    users_repo: UsersRepo,
    roles_repo: UserRolesRepo,
    patient_repo: PatientProfilesRepo,
}

impl UserService {
    pub fn new(db: DbContext) -> Self {
        Self {
            users_repo: UsersRepo::new(db.clone()),
            roles_repo: UserRolesRepo::new(db.clone()),
            patient_repo: PatientProfilesRepo::new(db),
        }
    }

    pub async fn find_by_auth_user_id(
        &self,
        auth_user_id: &str,
    ) -> BizResult<Option<users::Model>> {
        let mut rows = self
            .users_repo
            .find_with_filter(
                Condition::all().add(users::Column::AuthUserId.eq(auth_user_id.to_owned())),
            )
            .await?;
        Ok(rows.drain(..).next())
    }

    pub async fn find_by_id(&self, id: Uuid) -> BizResult<Option<users::Model>> {
        self.users_repo.find_by_id(id).await.map_err(Into::into)
    }

    pub async fn create_user(
        &self,
        auth_user_id: &str,
        display_name: &str,
    ) -> BizResult<users::Model> {
        let now = OffsetDateTime::now_utc();
        let active = users::ActiveModel {
            id: Set(Uuid::new_v4()),
            auth_user_id: Set(auth_user_id.to_owned()),
            display_name: Set(display_name.to_owned()),
            avatar_url: Set(None),
            phone: Set(None),
            status: Set("active".to_owned()),
            created_at: Set(now),
            updated_at: Set(now),
        };
        self.users_repo.insert(active).await.map_err(Into::into)
    }

    pub async fn ensure_user(&self, auth_user_id: &str) -> BizResult<users::Model> {
        if let Some(u) = self.find_by_auth_user_id(auth_user_id).await? {
            return Ok(u);
        }

        let created = self.create_user(auth_user_id, auth_user_id).await?;
        self.add_role(created.id, "patient").await?;
        self.ensure_patient_profile(created.id).await?;
        Ok(created)
    }

    pub async fn add_role(&self, user_id: Uuid, role_code: &str) -> BizResult<()> {
        let exists = self
            .roles_repo
            .find_with_filter(
                Condition::all()
                    .add(user_roles::Column::UserId.eq(user_id))
                    .add(user_roles::Column::RoleCode.eq(role_code.to_owned())),
            )
            .await?;

        if !exists.is_empty() {
            return Ok(());
        }

        let active = user_roles::ActiveModel {
            id: Set(Uuid::new_v4()),
            user_id: Set(user_id),
            role_code: Set(role_code.to_owned()),
            created_at: Set(OffsetDateTime::now_utc()),
        };
        self.roles_repo.insert(active).await?;
        Ok(())
    }

    pub async fn list_roles(&self, user_id: Uuid) -> BizResult<Vec<String>> {
        let rows = self
            .roles_repo
            .find_with_filter(Condition::all().add(user_roles::Column::UserId.eq(user_id)))
            .await?;
        Ok(rows.into_iter().map(|r| r.role_code).collect())
    }

    pub async fn ensure_patient_profile(
        &self,
        user_id: Uuid,
    ) -> BizResult<patient_profiles::Model> {
        let rows = self
            .patient_repo
            .find_with_filter(Condition::all().add(patient_profiles::Column::UserId.eq(user_id)))
            .await?;
        if let Some(found) = rows.into_iter().next() {
            return Ok(found);
        }

        let now = OffsetDateTime::now_utc();
        let active = patient_profiles::ActiveModel {
            id: Set(Uuid::new_v4()),
            user_id: Set(user_id),
            real_name: Set(None),
            gender: Set(None),
            birthday: Set(None),
            phone: Set(None),
            id_card: Set(None),
            address: Set(None),
            medical_allergy: Set(None),
            history_summary: Set(None),
            created_at: Set(now),
            updated_at: Set(now),
        };

        self.patient_repo.insert(active).await.map_err(Into::into)
    }

    pub async fn find_patient_profile_by_id(
        &self,
        patient_id: Uuid,
    ) -> BizResult<Option<patient_profiles::Model>> {
        self.patient_repo
            .find_by_id(patient_id)
            .await
            .map_err(Into::into)
    }

    pub async fn list_patient_profiles(&self) -> BizResult<Vec<patient_profiles::Model>> {
        self.patient_repo
            .find_with_filter(Condition::all())
            .await
            .map_err(Into::into)
    }

    pub async fn list_users(&self) -> BizResult<Vec<users::Model>> {
        self.users_repo
            .find_with_filter(Condition::all())
            .await
            .map_err(Into::into)
    }
}
