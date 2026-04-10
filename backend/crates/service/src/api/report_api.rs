use db_core::{DbContext, error::BizError};
use repo::table::{
    consultation::ConsultationService, course::CourseService, doctor::DoctorService,
    report::ReportService, user::UserService,
};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::dto::report::{ReportItem, UploadReportRequest};

pub struct ReportApi {
    report_svc: ReportService,
    consultation_svc: ConsultationService,
    course_svc: CourseService,
    doctor_svc: DoctorService,
    user_svc: UserService,
}

impl ReportApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            report_svc: ReportService::new(db.clone()),
            consultation_svc: ConsultationService::new(db.clone()),
            course_svc: CourseService::new(db.clone()),
            doctor_svc: DoctorService::new(db.clone()),
            user_svc: UserService::new(db),
        }
    }

    pub async fn upload_report(&self, req: UploadReportRequest) -> Result<ReportItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;

        let course_id = Uuid::parse_str(&req.course_id)
            .map_err(|e| BizError::new(4001, format!("invalid course_id: {e}")))?;
        let course = self
            .course_svc
            .get_by_id(course_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "course not found".to_owned()))?;

        let consultation_id = if let Some(consultation_id) = req.consultation_id {
            let consultation_id = Uuid::parse_str(&consultation_id)
                .map_err(|e| BizError::new(4001, format!("invalid consultation_id: {e}")))?;
            let consultation = self
                .consultation_svc
                .get_by_id(consultation_id)
                .await?
                .ok_or_else(|| BizError::new(4041, "consultation not found".to_owned()))?;
            if consultation.course_id != course_id {
                return Err(BizError::new(
                    4091,
                    "consultation does not belong to this course".to_owned(),
                ));
            }
            Some(consultation_id)
        } else {
            None
        };

        self.ensure_upload_permission(user.id, &course).await?;

        let report_time = match req.report_time {
            Some(ts) => OffsetDateTime::parse(&ts, &time::format_description::well_known::Rfc3339)
                .map_err(|e| BizError::new(4001, format!("invalid report_time: {e}")))?,
            None => OffsetDateTime::now_utc(),
        };

        let created = self
            .report_svc
            .create(repo::table::report::CreateReportInput {
                course_id,
                consultation_id,
                uploaded_by_user_id: user.id,
                report_type: req.report_type,
                title: req.title,
                content_json: req.content_json,
                attachment_url: req.attachment_url,
                report_time,
            })
            .await?;

        Ok(to_item(created))
    }

    pub async fn list_course_reports(
        &self,
        auth_user_id: &str,
        course_id: &str,
    ) -> Result<Vec<ReportItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let course_id = Uuid::parse_str(course_id)
            .map_err(|e| BizError::new(4001, format!("invalid course_id: {e}")))?;

        let course = self
            .course_svc
            .get_by_id(course_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "course not found".to_owned()))?;

        self.ensure_course_access(user.id, &course).await?;

        let rows = self.report_svc.list_by_course(course_id).await?;
        Ok(rows.into_iter().map(to_item).collect())
    }

    async fn ensure_upload_permission(
        &self,
        user_id: Uuid,
        course: &repo::entity::medical_courses::Model,
    ) -> Result<(), BizError> {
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
            "no permission to upload report for this course".to_owned(),
        ))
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

        self.ensure_upload_permission(user_id, course).await
    }
}

fn to_item(m: repo::entity::patient_reports::Model) -> ReportItem {
    ReportItem {
        report_id: m.id.to_string(),
        course_id: m.course_id.to_string(),
        consultation_id: m.consultation_id.map(|id| id.to_string()),
        uploaded_by_user_id: m.uploaded_by_user_id.to_string(),
        report_type: m.report_type,
        title: m.title,
        content_json: m.content_json,
        attachment_url: m.attachment_url,
        report_time: m.report_time.to_string(),
        created_at: m.created_at.to_string(),
        updated_at: m.updated_at.to_string(),
    }
}
