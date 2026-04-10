use db_core::{DbContext, error::BizError};

use repo::table::{doctor::DoctorService, user::UserService};
use uuid::Uuid;

use crate::dto::doctor::{DoctorScheduleItem, DoctorSummary};

pub struct DoctorApi {
    doctor_svc: DoctorService,
    user_svc: UserService,
}

impl DoctorApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            doctor_svc: DoctorService::new(db.clone()),
            user_svc: UserService::new(db),
        }
    }

    pub async fn list_doctors(
        &self,
        mode: Option<&str>,
        status: Option<&str>,
    ) -> Result<Vec<DoctorSummary>, BizError> {
        let doctors = self.doctor_svc.list_doctors(mode, status).await?;
        let mut out = Vec::with_capacity(doctors.len());

        for d in doctors {
            let name = match self.user_svc.find_by_id(d.user_id).await? {
                Some(u) => u.display_name,
                None => d.user_id.to_string(),
            };

            out.push(DoctorSummary {
                doctor_id: d.id.to_string(),
                user_id: d.user_id.to_string(),
                display_name: name,
                title: d.title,
                specialty: d.specialty,
                experience_years: d.experience_years,
                online_enabled: d.online_enabled,
                offline_enabled: d.offline_enabled,
                status: d.status,
            });
        }

        Ok(out)
    }

    pub async fn get_schedules(
        &self,
        doctor_id: &str,
    ) -> Result<Vec<DoctorScheduleItem>, BizError> {
        let doctor_uuid = Uuid::parse_str(doctor_id)
            .map_err(|e| BizError::new(4001, format!("invalid doctor_id: {e}")))?;

        let rows = self.doctor_svc.list_schedules(doctor_uuid).await?;

        Ok(rows
            .into_iter()
            .map(|r| DoctorScheduleItem {
                schedule_id: r.id.to_string(),
                mode: r.mode,
                weekday: r.weekday,
                slot_start: r.slot_start.to_string(),
                slot_end: r.slot_end.to_string(),
                capacity: r.capacity,
                status: r.status,
            })
            .collect())
    }
}
