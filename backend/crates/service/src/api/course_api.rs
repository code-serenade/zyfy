use db_core::{DbContext, error::BizError};
use repo::table::{course::CourseService, doctor::DoctorService, user::UserService};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::dto::course::{CourseItem, CreateCourseRequest};

pub struct CourseApi {
    course_svc: CourseService,
    doctor_svc: DoctorService,
    user_svc: UserService,
}

impl CourseApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            course_svc: CourseService::new(db.clone()),
            doctor_svc: DoctorService::new(db.clone()),
            user_svc: UserService::new(db),
        }
    }

    pub async fn create_doctor_course(
        &self,
        req: CreateCourseRequest,
    ) -> Result<CourseItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let doctor = self
            .doctor_svc
            .get_by_user_id(user.id)
            .await?
            .ok_or_else(|| BizError::new(4041, "doctor profile not found".to_owned()))?;

        let patient_id = Uuid::parse_str(&req.patient_id)
            .map_err(|e| BizError::new(4001, format!("invalid patient_id: {e}")))?;

        self.user_svc
            .find_patient_profile_by_id(patient_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "patient not found".to_owned()))?;

        let created = self
            .course_svc
            .create(repo::table::course::CreateCourseInput {
                patient_id,
                primary_doctor_id: doctor.id,
                disease_name: req.disease_name,
                mode: req.mode,
                start_date: OffsetDateTime::now_utc().date(),
                initial_symptoms: req.initial_symptoms,
            })
            .await?;

        Ok(to_item(created))
    }

    pub async fn list_patient_courses(
        &self,
        auth_user_id: &str,
        status: Option<&str>,
    ) -> Result<Vec<CourseItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let patient = self.user_svc.ensure_patient_profile(user.id).await?;

        let rows = self.course_svc.list_by_patient(patient.id, status).await?;
        Ok(rows.into_iter().map(to_item).collect())
    }

    pub async fn list_doctor_courses(
        &self,
        auth_user_id: &str,
        status: Option<&str>,
        keyword: Option<&str>,
    ) -> Result<Vec<CourseItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let doctor = self
            .doctor_svc
            .get_by_user_id(user.id)
            .await?
            .ok_or_else(|| BizError::new(4041, "doctor profile not found".to_owned()))?;

        let rows = self
            .course_svc
            .list_by_doctor(doctor.id, status, keyword)
            .await?;
        Ok(rows.into_iter().map(to_item).collect())
    }

    pub async fn get_course_detail(
        &self,
        auth_user_id: &str,
        course_id: &str,
    ) -> Result<CourseItem, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let course_uuid = Uuid::parse_str(course_id)
            .map_err(|e| BizError::new(4001, format!("invalid course_id: {e}")))?;

        let course = self
            .course_svc
            .get_by_id(course_uuid)
            .await?
            .ok_or_else(|| BizError::new(4041, "course not found".to_owned()))?;

        self.ensure_course_access(user.id, &course).await?;
        Ok(to_item(course))
    }

    pub async fn ensure_course_access(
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

fn to_item(m: repo::entity::medical_courses::Model) -> CourseItem {
    CourseItem {
        course_id: m.id.to_string(),
        patient_id: m.patient_id.to_string(),
        primary_doctor_id: m.primary_doctor_id.to_string(),
        disease_name: m.disease_name,
        mode: m.mode,
        status: m.status,
        start_date: m.start_date.to_string(),
        end_date: m.end_date.map(|d| d.to_string()),
        initial_symptoms: m.initial_symptoms,
        summary: m.summary,
        created_at: m.created_at.to_string(),
        updated_at: m.updated_at.to_string(),
    }
}
