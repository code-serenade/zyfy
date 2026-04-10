use db_core::{DbContext, error::BizError};
use repo::table::{appointment::AppointmentService, doctor::DoctorService, user::UserService};
use time::{Date, Time};
use uuid::Uuid;

use crate::dto::appointment::{AppointmentItem, CreateAppointmentRequest};

pub struct AppointmentApi {
    appointment_svc: AppointmentService,
    user_svc: UserService,
    doctor_svc: DoctorService,
}

impl AppointmentApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            appointment_svc: AppointmentService::new(db.clone()),
            user_svc: UserService::new(db.clone()),
            doctor_svc: DoctorService::new(db),
        }
    }

    pub async fn create_patient_appointment(
        &self,
        req: CreateAppointmentRequest,
    ) -> Result<AppointmentItem, BizError> {
        let doctor_id = Uuid::parse_str(&req.doctor_id)
            .map_err(|e| BizError::new(4001, format!("invalid doctor_id: {e}")))?;

        let doctor = self
            .doctor_svc
            .get_doctor(doctor_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "doctor not found".to_owned()))?;

        if req.mode.eq_ignore_ascii_case("online") && !doctor.online_enabled {
            return Err(BizError::new(
                4091,
                "doctor not available for online mode".to_owned(),
            ));
        }
        if req.mode.eq_ignore_ascii_case("offline") && !doctor.offline_enabled {
            return Err(BizError::new(
                4091,
                "doctor not available for offline mode".to_owned(),
            ));
        }

        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let patient = self.user_svc.ensure_patient_profile(user.id).await?;

        let date = Date::parse(
            &req.appointment_date,
            &time::format_description::well_known::Iso8601::DATE,
        )
        .map_err(|e| BizError::new(4001, format!("invalid appointment_date: {e}")))?;

        let time = Time::parse(
            &req.appointment_time,
            &time::macros::format_description!("[hour]:[minute]"),
        )
        .map_err(|e| BizError::new(4001, format!("invalid appointment_time: {e}")))?;

        let created = self
            .appointment_svc
            .create(repo::table::appointment::CreateAppointmentInput {
                patient_id: patient.id,
                doctor_id,
                mode: req.mode,
                appointment_date: date,
                appointment_time: time,
                reason: req.reason,
                source: "patient".to_owned(),
            })
            .await?;

        Ok(to_item(created))
    }

    pub async fn list_patient_appointments(
        &self,
        auth_user_id: &str,
        status: Option<&str>,
    ) -> Result<Vec<AppointmentItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let patient = self.user_svc.ensure_patient_profile(user.id).await?;
        let rows = self
            .appointment_svc
            .list_by_patient(patient.id, status)
            .await?;
        Ok(rows.into_iter().map(to_item).collect())
    }

    pub async fn cancel_patient_appointment(
        &self,
        auth_user_id: &str,
        appointment_id: &str,
    ) -> Result<AppointmentItem, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let patient = self.user_svc.ensure_patient_profile(user.id).await?;

        let aid = Uuid::parse_str(appointment_id)
            .map_err(|e| BizError::new(4001, format!("invalid appointment_id: {e}")))?;

        let appt = self
            .appointment_svc
            .get_by_id(aid)
            .await?
            .ok_or_else(|| BizError::new(4041, "appointment not found".to_owned()))?;

        if appt.patient_id != patient.id {
            return Err(BizError::new(
                4031,
                "no permission to cancel this appointment".to_owned(),
            ));
        }

        let updated = self
            .appointment_svc
            .update_status(aid, "cancelled")
            .await?
            .ok_or_else(|| BizError::new(4041, "appointment not found".to_owned()))?;

        Ok(to_item(updated))
    }

    pub async fn list_doctor_appointments(
        &self,
        auth_user_id: &str,
        status: Option<&str>,
    ) -> Result<Vec<AppointmentItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let doctor = self
            .doctor_svc
            .get_by_user_id(user.id)
            .await?
            .ok_or_else(|| BizError::new(4041, "doctor profile not found".to_owned()))?;

        let rows = self
            .appointment_svc
            .list_by_doctor(doctor.id, status)
            .await?;
        Ok(rows.into_iter().map(to_item).collect())
    }

    pub async fn update_doctor_appointment_status(
        &self,
        auth_user_id: &str,
        appointment_id: &str,
        status: &str,
    ) -> Result<AppointmentItem, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let doctor = self
            .doctor_svc
            .get_by_user_id(user.id)
            .await?
            .ok_or_else(|| BizError::new(4041, "doctor profile not found".to_owned()))?;

        let aid = Uuid::parse_str(appointment_id)
            .map_err(|e| BizError::new(4001, format!("invalid appointment_id: {e}")))?;

        let appt = self
            .appointment_svc
            .get_by_id(aid)
            .await?
            .ok_or_else(|| BizError::new(4041, "appointment not found".to_owned()))?;

        if appt.doctor_id != doctor.id {
            return Err(BizError::new(
                4031,
                "no permission to update this appointment".to_owned(),
            ));
        }

        match status {
            "confirmed" | "completed" | "cancelled" => {}
            _ => {
                return Err(BizError::new(
                    4001,
                    "invalid status, must be confirmed/completed/cancelled".to_owned(),
                ));
            }
        }

        let updated = self
            .appointment_svc
            .update_status(aid, status)
            .await?
            .ok_or_else(|| BizError::new(4041, "appointment not found".to_owned()))?;

        Ok(to_item(updated))
    }
}

fn to_item(m: repo::entity::appointments::Model) -> AppointmentItem {
    AppointmentItem {
        appointment_id: m.id.to_string(),
        patient_id: m.patient_id.to_string(),
        doctor_id: m.doctor_id.to_string(),
        mode: m.mode,
        appointment_date: m.appointment_date.to_string(),
        appointment_time: m.appointment_time.to_string(),
        reason: m.reason,
        status: m.status,
        source: m.source,
        created_at: m.created_at.to_string(),
        updated_at: m.updated_at.to_string(),
    }
}
