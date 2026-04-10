use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::{ActiveValue::Set, ColumnTrait, Condition};
use uuid::Uuid;

use crate::entity::{doctor_profiles, doctor_schedules};

impl_repository!(
    DoctorProfilesRepo,
    doctor_profiles::Entity,
    doctor_profiles::Model
);
impl_repository!(
    DoctorSchedulesRepo,
    doctor_schedules::Entity,
    doctor_schedules::Model
);

pub struct UpdateDoctorInput {
    pub title: Option<String>,
    pub specialty: Option<String>,
    pub online_enabled: Option<bool>,
    pub offline_enabled: Option<bool>,
    pub status: Option<String>,
}

pub struct DoctorService {
    doctor_repo: DoctorProfilesRepo,
    schedule_repo: DoctorSchedulesRepo,
}

impl DoctorService {
    pub fn new(db: DbContext) -> Self {
        Self {
            doctor_repo: DoctorProfilesRepo::new(db.clone()),
            schedule_repo: DoctorSchedulesRepo::new(db),
        }
    }

    pub async fn list_doctors(
        &self,
        mode: Option<&str>,
        status: Option<&str>,
    ) -> BizResult<Vec<doctor_profiles::Model>> {
        let mut cond = Condition::all();
        if let Some(status) = status {
            cond = cond.add(doctor_profiles::Column::Status.eq(status.to_owned()));
        }
        if let Some(mode) = mode {
            if mode.eq_ignore_ascii_case("online") {
                cond = cond.add(doctor_profiles::Column::OnlineEnabled.eq(true));
            }
            if mode.eq_ignore_ascii_case("offline") {
                cond = cond.add(doctor_profiles::Column::OfflineEnabled.eq(true));
            }
        }
        self.doctor_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn get_doctor(&self, id: Uuid) -> BizResult<Option<doctor_profiles::Model>> {
        self.doctor_repo.find_by_id(id).await.map_err(Into::into)
    }

    pub async fn get_by_user_id(&self, user_id: Uuid) -> BizResult<Option<doctor_profiles::Model>> {
        let mut rows = self
            .doctor_repo
            .find_with_filter(Condition::all().add(doctor_profiles::Column::UserId.eq(user_id)))
            .await?;
        Ok(rows.drain(..).next())
    }

    pub async fn list_schedules(&self, doctor_id: Uuid) -> BizResult<Vec<doctor_schedules::Model>> {
        self.schedule_repo
            .find_with_filter(
                Condition::all().add(doctor_schedules::Column::DoctorId.eq(doctor_id)),
            )
            .await
            .map_err(Into::into)
    }

    pub async fn update_doctor(
        &self,
        doctor_id: Uuid,
        input: UpdateDoctorInput,
    ) -> BizResult<Option<doctor_profiles::Model>> {
        let Some(model) = self.doctor_repo.find_by_id(doctor_id).await? else {
            return Ok(None);
        };

        let mut active: doctor_profiles::ActiveModel = model.into();
        if let Some(title) = input.title {
            active.title = Set(Some(title));
        }
        if let Some(specialty) = input.specialty {
            active.specialty = Set(Some(specialty));
        }
        if let Some(online_enabled) = input.online_enabled {
            active.online_enabled = Set(online_enabled);
        }
        if let Some(offline_enabled) = input.offline_enabled {
            active.offline_enabled = Set(offline_enabled);
        }
        if let Some(status) = input.status {
            active.status = Set(status);
        }

        let updated = self.doctor_repo.update(active).await?;
        Ok(Some(updated))
    }
}
