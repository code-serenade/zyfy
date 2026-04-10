use db_core::{DbContext, error::BizError};
use repo::table::{
    appointment::AppointmentService, consultation::ConsultationService, course::CourseService,
    doctor::DoctorService, user::UserService,
};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::dto::consultation::{ConsultationItem, CreateConsultationRequest};

pub struct ConsultationApi {
    consultation_svc: ConsultationService,
    course_svc: CourseService,
    appointment_svc: AppointmentService,
    doctor_svc: DoctorService,
    user_svc: UserService,
}

impl ConsultationApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            consultation_svc: ConsultationService::new(db.clone()),
            course_svc: CourseService::new(db.clone()),
            appointment_svc: AppointmentService::new(db.clone()),
            doctor_svc: DoctorService::new(db.clone()),
            user_svc: UserService::new(db),
        }
    }

    pub async fn create_doctor_consultation(
        &self,
        req: CreateConsultationRequest,
    ) -> Result<ConsultationItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let doctor = self
            .doctor_svc
            .get_by_user_id(user.id)
            .await?
            .ok_or_else(|| BizError::new(4041, "doctor profile not found".to_owned()))?;

        let course_id = Uuid::parse_str(&req.course_id)
            .map_err(|e| BizError::new(4001, format!("invalid course_id: {e}")))?;
        let course = self
            .course_svc
            .get_by_id(course_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "course not found".to_owned()))?;

        if course.primary_doctor_id != doctor.id {
            return Err(BizError::new(
                4031,
                "no permission to create consultation in this course".to_owned(),
            ));
        }

        let appointment_id = if let Some(appointment_id) = req.appointment_id {
            let appointment_id = Uuid::parse_str(&appointment_id)
                .map_err(|e| BizError::new(4001, format!("invalid appointment_id: {e}")))?;
            if let Some(appt) = self.appointment_svc.get_by_id(appointment_id).await? {
                if appt.doctor_id != doctor.id || appt.patient_id != course.patient_id {
                    return Err(BizError::new(
                        4031,
                        "appointment does not belong to this doctor/patient".to_owned(),
                    ));
                }
            } else {
                return Err(BizError::new(4041, "appointment not found".to_owned()));
            }
            Some(appointment_id)
        } else {
            None
        };

        let consultation_time = match req.consultation_time {
            Some(ts) => OffsetDateTime::parse(&ts, &time::format_description::well_known::Rfc3339)
                .map_err(|e| BizError::new(4001, format!("invalid consultation_time: {e}")))?,
            None => OffsetDateTime::now_utc(),
        };

        let created = self
            .consultation_svc
            .create(repo::table::consultation::CreateConsultationInput {
                course_id,
                appointment_id,
                patient_id: course.patient_id,
                doctor_id: doctor.id,
                consultation_type: req.consultation_type,
                consultation_time,
                chief_complaint: req.chief_complaint,
                present_illness: req.present_illness,
                past_history: req.past_history,
                tongue_exam_text: req.tongue_exam_text,
                pulse_exam_text: req.pulse_exam_text,
                tcm_diagnosis: req.tcm_diagnosis,
                syndrome: req.syndrome,
                treatment_principle: req.treatment_principle,
                method: req.method,
                doctor_notes: req.doctor_notes,
            })
            .await?;

        Ok(to_item(created))
    }

    pub async fn list_course_consultations(
        &self,
        auth_user_id: &str,
        course_id: &str,
    ) -> Result<Vec<ConsultationItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let course_uuid = Uuid::parse_str(course_id)
            .map_err(|e| BizError::new(4001, format!("invalid course_id: {e}")))?;
        let course = self
            .course_svc
            .get_by_id(course_uuid)
            .await?
            .ok_or_else(|| BizError::new(4041, "course not found".to_owned()))?;

        self.ensure_course_access(user.id, &course).await?;

        let rows = self.consultation_svc.list_by_course(course_uuid).await?;
        Ok(rows.into_iter().map(to_item).collect())
    }

    pub async fn get_consultation_detail(
        &self,
        auth_user_id: &str,
        consultation_id: &str,
    ) -> Result<ConsultationItem, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let consultation_id = Uuid::parse_str(consultation_id)
            .map_err(|e| BizError::new(4001, format!("invalid consultation_id: {e}")))?;

        let row = self
            .consultation_svc
            .get_by_id(consultation_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "consultation not found".to_owned()))?;

        let course = self
            .course_svc
            .get_by_id(row.course_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "course not found".to_owned()))?;

        self.ensure_course_access(user.id, &course).await?;

        Ok(to_item(row))
    }

    async fn ensure_course_access(
        &self,
        user_id: Uuid,
        course: &repo::entity::medical_courses::Model,
    ) -> Result<(), BizError> {
        let roles = self.user_svc.list_roles(user_id).await?;
        if roles.iter().any(|r| r == "admin") {
            return Ok(());
        }

        if let Some(doctor) = self.doctor_svc.get_by_user_id(user_id).await? {
            if doctor.id == course.primary_doctor_id {
                return Ok(());
            }
        }

        if let Some(patient) = self
            .user_svc
            .find_patient_profile_by_id(course.patient_id)
            .await?
        {
            if patient.user_id == user_id {
                return Ok(());
            }
        }

        Err(BizError::new(
            4031,
            "no permission to access this course".to_owned(),
        ))
    }
}

fn to_item(m: repo::entity::consultations::Model) -> ConsultationItem {
    ConsultationItem {
        consultation_id: m.id.to_string(),
        course_id: m.course_id.to_string(),
        appointment_id: m.appointment_id.map(|id| id.to_string()),
        patient_id: m.patient_id.to_string(),
        doctor_id: m.doctor_id.to_string(),
        consultation_type: m.consultation_type,
        consultation_time: m.consultation_time.to_string(),
        chief_complaint: m.chief_complaint,
        present_illness: m.present_illness,
        past_history: m.past_history,
        tongue_exam_text: m.tongue_exam_text,
        pulse_exam_text: m.pulse_exam_text,
        tcm_diagnosis: m.tcm_diagnosis,
        syndrome: m.syndrome,
        treatment_principle: m.treatment_principle,
        method: m.method,
        doctor_notes: m.doctor_notes,
        created_at: m.created_at.to_string(),
        updated_at: m.updated_at.to_string(),
    }
}
