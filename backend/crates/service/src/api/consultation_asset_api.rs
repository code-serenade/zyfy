use db_core::{DbContext, error::BizError};
use repo::table::{
    consultation::ConsultationService, course::CourseService, doctor::DoctorService,
    tongue_image::TongueImageService, user::UserService, well_point::WellPointService,
};
use uuid::Uuid;

use crate::dto::consultation_asset::{
    SubmitWellPointsRequest, TongueImageItem, UploadTongueImageRequest, WellPointItem,
};

pub struct ConsultationAssetApi {
    consultation_svc: ConsultationService,
    course_svc: CourseService,
    doctor_svc: DoctorService,
    user_svc: UserService,
    tongue_svc: TongueImageService,
    well_point_svc: WellPointService,
}

impl ConsultationAssetApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            consultation_svc: ConsultationService::new(db.clone()),
            course_svc: CourseService::new(db.clone()),
            doctor_svc: DoctorService::new(db.clone()),
            user_svc: UserService::new(db.clone()),
            tongue_svc: TongueImageService::new(db.clone()),
            well_point_svc: WellPointService::new(db),
        }
    }

    pub async fn upload_tongue_image(
        &self,
        req: UploadTongueImageRequest,
    ) -> Result<TongueImageItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let consultation_id = Uuid::parse_str(&req.consultation_id)
            .map_err(|e| BizError::new(4001, format!("invalid consultation_id: {e}")))?;

        let consultation = self
            .consultation_svc
            .get_by_id(consultation_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "consultation not found".to_owned()))?;

        self.ensure_patient_owner(user.id, consultation.patient_id)
            .await?;

        let created = self
            .tongue_svc
            .create(repo::table::tongue_image::CreateTongueImageInput {
                consultation_id,
                uploaded_by_user_id: user.id,
                image_url: req.image_url,
                shot_part: req.shot_part,
                ai_analysis: req.ai_analysis,
            })
            .await?;

        Ok(TongueImageItem {
            image_id: created.id.to_string(),
            consultation_id: created.consultation_id.to_string(),
            uploaded_by_user_id: created.uploaded_by_user_id.to_string(),
            image_url: created.image_url,
            shot_part: created.shot_part,
            ai_analysis: created.ai_analysis,
            created_at: created.created_at.to_string(),
        })
    }

    pub async fn list_tongue_images(
        &self,
        auth_user_id: &str,
        consultation_id: &str,
    ) -> Result<Vec<TongueImageItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let consultation_id = Uuid::parse_str(consultation_id)
            .map_err(|e| BizError::new(4001, format!("invalid consultation_id: {e}")))?;

        let consultation = self
            .consultation_svc
            .get_by_id(consultation_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "consultation not found".to_owned()))?;
        let course = self
            .course_svc
            .get_by_id(consultation.course_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "course not found".to_owned()))?;

        self.ensure_course_access(user.id, &course).await?;

        let rows = self
            .tongue_svc
            .list_by_consultation(consultation_id)
            .await?;
        Ok(rows
            .into_iter()
            .map(|row| TongueImageItem {
                image_id: row.id.to_string(),
                consultation_id: row.consultation_id.to_string(),
                uploaded_by_user_id: row.uploaded_by_user_id.to_string(),
                image_url: row.image_url,
                shot_part: row.shot_part,
                ai_analysis: row.ai_analysis,
                created_at: row.created_at.to_string(),
            })
            .collect())
    }

    pub async fn submit_well_points(
        &self,
        req: SubmitWellPointsRequest,
    ) -> Result<Vec<WellPointItem>, BizError> {
        if req.measurements.is_empty() {
            return Err(BizError::new(
                4001,
                "measurements cannot be empty".to_owned(),
            ));
        }

        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let consultation_id = Uuid::parse_str(&req.consultation_id)
            .map_err(|e| BizError::new(4001, format!("invalid consultation_id: {e}")))?;

        let consultation = self
            .consultation_svc
            .get_by_id(consultation_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "consultation not found".to_owned()))?;

        self.ensure_patient_owner(user.id, consultation.patient_id)
            .await?;

        let created = self
            .well_point_svc
            .create_batch(
                req.measurements
                    .into_iter()
                    .map(|item| repo::table::well_point::CreateWellPointInput {
                        consultation_id,
                        patient_id: consultation.patient_id,
                        meridian_code: item.meridian_code,
                        point_name: item.point_name,
                        side: item.side,
                        score: item.score,
                    })
                    .collect(),
            )
            .await?;

        Ok(created
            .into_iter()
            .map(|row| WellPointItem {
                measurement_id: row.id.to_string(),
                consultation_id: row.consultation_id.to_string(),
                patient_id: row.patient_id.to_string(),
                meridian_code: row.meridian_code,
                point_name: row.point_name,
                side: row.side,
                score: row.score,
                created_at: row.created_at.to_string(),
            })
            .collect())
    }

    pub async fn list_well_points(
        &self,
        auth_user_id: &str,
        consultation_id: &str,
    ) -> Result<Vec<WellPointItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let consultation_id = Uuid::parse_str(consultation_id)
            .map_err(|e| BizError::new(4001, format!("invalid consultation_id: {e}")))?;

        let consultation = self
            .consultation_svc
            .get_by_id(consultation_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "consultation not found".to_owned()))?;
        let course = self
            .course_svc
            .get_by_id(consultation.course_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "course not found".to_owned()))?;

        self.ensure_course_access(user.id, &course).await?;

        let rows = self
            .well_point_svc
            .list_by_consultation(consultation_id)
            .await?;
        Ok(rows
            .into_iter()
            .map(|row| WellPointItem {
                measurement_id: row.id.to_string(),
                consultation_id: row.consultation_id.to_string(),
                patient_id: row.patient_id.to_string(),
                meridian_code: row.meridian_code,
                point_name: row.point_name,
                side: row.side,
                score: row.score,
                created_at: row.created_at.to_string(),
            })
            .collect())
    }

    async fn ensure_patient_owner(&self, user_id: Uuid, patient_id: Uuid) -> Result<(), BizError> {
        let patient = self
            .user_svc
            .find_patient_profile_by_id(patient_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "patient not found".to_owned()))?;

        if patient.user_id != user_id {
            return Err(BizError::new(
                4031,
                "no permission to operate this consultation".to_owned(),
            ));
        }

        Ok(())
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
