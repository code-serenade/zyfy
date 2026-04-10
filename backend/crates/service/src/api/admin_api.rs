use std::collections::HashMap;

use db_core::{DbContext, error::BizError};
use repo::table::{
    appointment::AppointmentService, consultation::ConsultationService, course::CourseService,
    delivery::DeliveryService, doctor::DoctorService, prescription::PrescriptionService,
    user::UserService,
};
use uuid::Uuid;

use crate::dto::admin::{
    AdminDoctorItem, AdminPatientItem, AdminRecordItem, DashboardStatistics, StatusCount,
    UpdateDoctorRequest,
};

pub struct AdminApi {
    appointment_svc: AppointmentService,
    consultation_svc: ConsultationService,
    course_svc: CourseService,
    delivery_svc: DeliveryService,
    doctor_svc: DoctorService,
    prescription_svc: PrescriptionService,
    user_svc: UserService,
}

impl AdminApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            appointment_svc: AppointmentService::new(db.clone()),
            consultation_svc: ConsultationService::new(db.clone()),
            course_svc: CourseService::new(db.clone()),
            delivery_svc: DeliveryService::new(db.clone()),
            doctor_svc: DoctorService::new(db.clone()),
            prescription_svc: PrescriptionService::new(db.clone()),
            user_svc: UserService::new(db),
        }
    }

    pub async fn dashboard_statistics(
        &self,
        auth_user_id: &str,
    ) -> Result<DashboardStatistics, BizError> {
        let admin = self.user_svc.ensure_user(auth_user_id).await?;
        self.ensure_admin(admin.id).await?;

        let patient_profiles = self.user_svc.list_patient_profiles().await?;
        let doctors = self.doctor_svc.list_doctors(None, None).await?;
        let courses = self.course_svc.list_all(Some("ongoing")).await?;
        let appointments = self.appointment_svc.list_all(Some("pending")).await?;
        let delivery_orders = self
            .delivery_svc
            .list_admin(None, None, None, None, None)
            .await?;

        let mut dist: HashMap<String, usize> = HashMap::new();
        for o in delivery_orders {
            *dist.entry(o.status).or_insert(0) += 1;
        }

        let mut distribution: Vec<StatusCount> = dist
            .into_iter()
            .map(|(status, count)| StatusCount { status, count })
            .collect();
        distribution.sort_by(|a, b| a.status.cmp(&b.status));

        Ok(DashboardStatistics {
            total_patients: patient_profiles.len(),
            total_doctors: doctors.len(),
            active_courses: courses.len(),
            pending_appointments: appointments.len(),
            delivery_status_distribution: distribution,
        })
    }

    pub async fn list_doctors(&self, auth_user_id: &str) -> Result<Vec<AdminDoctorItem>, BizError> {
        let admin = self.user_svc.ensure_user(auth_user_id).await?;
        self.ensure_admin(admin.id).await?;

        let doctors = self.doctor_svc.list_doctors(None, None).await?;
        let mut out = Vec::with_capacity(doctors.len());
        for d in doctors {
            let user = self.user_svc.find_by_id(d.user_id).await?;
            let display_name = user
                .as_ref()
                .map(|u| u.display_name.clone())
                .unwrap_or_else(|| d.user_id.to_string());
            let phone = user.as_ref().and_then(|u| u.phone.clone());

            out.push(AdminDoctorItem {
                doctor_id: d.id.to_string(),
                user_id: d.user_id.to_string(),
                display_name,
                title: d.title,
                specialty: d.specialty,
                experience_years: d.experience_years,
                intro: d.intro,
                phone,
                online_enabled: d.online_enabled,
                offline_enabled: d.offline_enabled,
                status: d.status,
            });
        }
        Ok(out)
    }

    pub async fn get_doctor_detail(
        &self,
        auth_user_id: &str,
        doctor_id: &str,
    ) -> Result<AdminDoctorItem, BizError> {
        let admin = self.user_svc.ensure_user(auth_user_id).await?;
        self.ensure_admin(admin.id).await?;

        let doctor_id = Uuid::parse_str(doctor_id)
            .map_err(|e| BizError::new(4001, format!("invalid doctor_id: {e}")))?;

        let doctor = self
            .doctor_svc
            .get_doctor(doctor_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "doctor not found".to_owned()))?;

        let user = self.user_svc.find_by_id(doctor.user_id).await?;
        let display_name = user
            .as_ref()
            .map(|u| u.display_name.clone())
            .unwrap_or_else(|| doctor.user_id.to_string());
        let phone = user.as_ref().and_then(|u| u.phone.clone());

        Ok(AdminDoctorItem {
            doctor_id: doctor.id.to_string(),
            user_id: doctor.user_id.to_string(),
            display_name,
            title: doctor.title,
            specialty: doctor.specialty,
            experience_years: doctor.experience_years,
            intro: doctor.intro,
            phone,
            online_enabled: doctor.online_enabled,
            offline_enabled: doctor.offline_enabled,
            status: doctor.status,
        })
    }

    pub async fn update_doctor(
        &self,
        doctor_id: &str,
        req: UpdateDoctorRequest,
    ) -> Result<AdminDoctorItem, BizError> {
        let admin = self.user_svc.ensure_user(&req.auth_user_id).await?;
        self.ensure_admin(admin.id).await?;

        let doctor_id = Uuid::parse_str(doctor_id)
            .map_err(|e| BizError::new(4001, format!("invalid doctor_id: {e}")))?;

        let updated = self
            .doctor_svc
            .update_doctor(
                doctor_id,
                repo::table::doctor::UpdateDoctorInput {
                    title: req.title,
                    specialty: req.specialty,
                    online_enabled: req.online_enabled,
                    offline_enabled: req.offline_enabled,
                    status: req.status,
                },
            )
            .await?
            .ok_or_else(|| BizError::new(4041, "doctor not found".to_owned()))?;

        let user = self.user_svc.find_by_id(updated.user_id).await?;
        let display_name = user
            .as_ref()
            .map(|u| u.display_name.clone())
            .unwrap_or_else(|| updated.user_id.to_string());
        let phone = user.as_ref().and_then(|u| u.phone.clone());

        Ok(AdminDoctorItem {
            doctor_id: updated.id.to_string(),
            user_id: updated.user_id.to_string(),
            display_name,
            title: updated.title,
            specialty: updated.specialty,
            experience_years: updated.experience_years,
            intro: updated.intro,
            phone,
            online_enabled: updated.online_enabled,
            offline_enabled: updated.offline_enabled,
            status: updated.status,
        })
    }

    pub async fn list_patients(
        &self,
        auth_user_id: &str,
    ) -> Result<Vec<AdminPatientItem>, BizError> {
        let admin = self.user_svc.ensure_user(auth_user_id).await?;
        self.ensure_admin(admin.id).await?;

        let patients = self.user_svc.list_patient_profiles().await?;
        let mut out = Vec::with_capacity(patients.len());
        for p in patients {
            let u = self
                .user_svc
                .find_by_id(p.user_id)
                .await?
                .ok_or_else(|| BizError::new(4041, "user not found".to_owned()))?;
            out.push(AdminPatientItem {
                patient_id: p.id.to_string(),
                user_id: p.user_id.to_string(),
                auth_user_id: u.auth_user_id,
                display_name: u.display_name,
                real_name: p.real_name,
                gender: p.gender,
                phone: p.phone.or(u.phone),
            });
        }
        Ok(out)
    }

    pub async fn get_patient_detail(
        &self,
        auth_user_id: &str,
        patient_id: &str,
    ) -> Result<AdminPatientItem, BizError> {
        let admin = self.user_svc.ensure_user(auth_user_id).await?;
        self.ensure_admin(admin.id).await?;

        let patient_id = Uuid::parse_str(patient_id)
            .map_err(|e| BizError::new(4001, format!("invalid patient_id: {e}")))?;

        let p = self
            .user_svc
            .find_patient_profile_by_id(patient_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "patient not found".to_owned()))?;
        let u = self
            .user_svc
            .find_by_id(p.user_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "user not found".to_owned()))?;

        Ok(AdminPatientItem {
            patient_id: p.id.to_string(),
            user_id: p.user_id.to_string(),
            auth_user_id: u.auth_user_id,
            display_name: u.display_name,
            real_name: p.real_name,
            gender: p.gender,
            phone: p.phone.or(u.phone),
        })
    }

    pub async fn list_records(
        &self,
        auth_user_id: &str,
        status: Option<&str>,
    ) -> Result<Vec<AdminRecordItem>, BizError> {
        let admin = self.user_svc.ensure_user(auth_user_id).await?;
        self.ensure_admin(admin.id).await?;

        let courses = self.course_svc.list_all(status).await?;
        let mut out = Vec::with_capacity(courses.len());
        for c in courses {
            let consultations = self.consultation_svc.list_by_course(c.id).await?;
            let mut prescription_count = 0usize;
            for con in &consultations {
                if self
                    .prescription_svc
                    .get_by_consultation_id(con.id)
                    .await?
                    .is_some()
                {
                    prescription_count += 1;
                }
            }

            out.push(AdminRecordItem {
                course_id: c.id.to_string(),
                patient_id: c.patient_id.to_string(),
                doctor_id: c.primary_doctor_id.to_string(),
                disease_name: c.disease_name,
                status: c.status,
                consultation_count: consultations.len(),
                prescription_count,
                start_date: c.start_date.to_string(),
                updated_at: c.updated_at.to_string(),
            });
        }
        Ok(out)
    }

    pub async fn get_record_detail(
        &self,
        auth_user_id: &str,
        course_id: &str,
    ) -> Result<AdminRecordItem, BizError> {
        let admin = self.user_svc.ensure_user(auth_user_id).await?;
        self.ensure_admin(admin.id).await?;

        let course_id = Uuid::parse_str(course_id)
            .map_err(|e| BizError::new(4001, format!("invalid course_id: {e}")))?;
        let course = self
            .course_svc
            .get_by_id(course_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "record not found".to_owned()))?;

        let consultations = self.consultation_svc.list_by_course(course_id).await?;
        let mut prescription_count = 0usize;
        for con in &consultations {
            if self
                .prescription_svc
                .get_by_consultation_id(con.id)
                .await?
                .is_some()
            {
                prescription_count += 1;
            }
        }

        Ok(AdminRecordItem {
            course_id: course.id.to_string(),
            patient_id: course.patient_id.to_string(),
            doctor_id: course.primary_doctor_id.to_string(),
            disease_name: course.disease_name,
            status: course.status,
            consultation_count: consultations.len(),
            prescription_count,
            start_date: course.start_date.to_string(),
            updated_at: course.updated_at.to_string(),
        })
    }

    async fn ensure_admin(&self, user_id: Uuid) -> Result<(), BizError> {
        let roles = self.user_svc.list_roles(user_id).await?;
        if roles.iter().any(|r| r == "admin") {
            return Ok(());
        }
        Err(BizError::new(4031, "admin role required".to_owned()))
    }
}




