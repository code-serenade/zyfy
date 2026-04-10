use axum::{
    Router,
    routing::{delete, get, patch, post},
};

use crate::handlers::{
    v1_admin::{
        dashboard_statistics, get_admin_doctor_detail, get_admin_patient_detail, get_admin_record_detail,
        list_admin_doctors, list_admin_patients, list_admin_records, update_admin_doctor,
    },
    v1_admin_ops::{
        create_admin_clinic, create_admin_import_job, get_admin_import_job, list_admin_clinics,
        list_admin_subscriptions, update_admin_clinic, update_admin_subscription,
    },
    v1_appointment::{
        cancel_patient_appointment, create_patient_appointment, list_doctor_appointments,
        list_patient_appointments, update_doctor_appointment_status,
    },
    v1_chat::{
        create_conversation, list_conversations, list_messages, mark_message_read, send_message,
    },
    v1_consultation::{
        create_doctor_consultation, get_consultation_detail, list_course_consultations,
    },
    v1_consultation_asset::{
        list_tongue_images, list_well_points, submit_well_points, upload_tongue_image,
    },
    v1_course::{
        create_doctor_course, get_course_detail, list_doctor_courses, list_patient_courses,
    },
    v1_delivery::{
        create_delivery_order, list_admin_delivery_orders, list_patient_delivery_orders,
        update_delivery_status,
    },
    v1_doctor::{get_doctor_schedules, list_doctors},
    v1_engagement::{
        create_feedback, create_mall_order, get_my_points, list_mall_products,
        list_messages as list_site_messages, list_my_mall_orders, list_points_ledger,
        mark_message_read as mark_site_message_read,
    },
    v1_learning::{
        add_favorite, delete_favorite, enroll_course, get_course_detail as get_learning_course,
        list_activities, list_courses as list_learning_courses, list_favorites,
        list_my_learning_progress, register_activity, update_lesson_progress,
    },
    v1_me::get_me,
    v1_medication::{create_medication_log, list_medication_plans},
    v1_prescription::{
        accept_patient_prescription, create_doctor_prescription, get_prescription_detail,
        list_patient_prescriptions,
    },
    v1_report::{list_course_reports, upload_report},
};

pub fn v1_routes() -> Router {
    Router::new()
        .route("/me", get(get_me))
        .route("/doctors", get(list_doctors))
        .route("/doctors/{doctor_id}/schedules", get(get_doctor_schedules))
        .route(
            "/patient/appointments",
            post(create_patient_appointment).get(list_patient_appointments),
        )
        .route(
            "/patient/appointments/{appointment_id}/cancel",
            patch(cancel_patient_appointment),
        )
        .route("/doctor/appointments", get(list_doctor_appointments))
        .route(
            "/doctor/appointments/{appointment_id}/status",
            patch(update_doctor_appointment_status),
        )
        .route(
            "/doctor/courses",
            post(create_doctor_course).get(list_doctor_courses),
        )
        .route("/patient/courses", get(list_patient_courses))
        .route("/courses/{course_id}", get(get_course_detail))
        .route("/doctor/consultations", post(create_doctor_consultation))
        .route(
            "/courses/{course_id}/consultations",
            get(list_course_consultations),
        )
        .route(
            "/consultations/{consultation_id}",
            get(get_consultation_detail),
        )
        .route(
            "/patient/consultations/{consultation_id}/tongue-images",
            post(upload_tongue_image),
        )
        .route(
            "/consultations/{consultation_id}/tongue-images",
            get(list_tongue_images),
        )
        .route(
            "/patient/consultations/{consultation_id}/well-points",
            post(submit_well_points),
        )
        .route(
            "/consultations/{consultation_id}/well-points",
            get(list_well_points),
        )
        .route(
            "/doctor/consultations/{consultation_id}/prescription",
            post(create_doctor_prescription),
        )
        .route("/patient/prescriptions", get(list_patient_prescriptions))
        .route(
            "/prescriptions/{prescription_id}",
            get(get_prescription_detail),
        )
        .route(
            "/patient/prescriptions/{prescription_id}/accept",
            post(accept_patient_prescription),
        )
        .route("/patient/medication-logs", post(create_medication_log))
        .route("/patient/medication-plans", get(list_medication_plans))
        .route("/operator/delivery-orders", post(create_delivery_order))
        .route(
            "/operator/delivery-orders/{order_id}/status",
            patch(update_delivery_status),
        )
        .route(
            "/patient/delivery-orders",
            get(list_patient_delivery_orders),
        )
        .route("/admin/delivery-orders", get(list_admin_delivery_orders))
        .route(
            "/chat/conversations",
            get(list_conversations).post(create_conversation),
        )
        .route(
            "/chat/conversations/{conversation_id}/messages",
            get(list_messages).post(send_message),
        )
        .route("/chat/messages/{message_id}/read", post(mark_message_read))
        .route("/admin/dashboard/statistics", get(dashboard_statistics))
        .route("/admin/doctors", get(list_admin_doctors))
        .route("/admin/doctors/{doctor_id}", get(get_admin_doctor_detail).patch(update_admin_doctor))
        .route("/admin/patients", get(list_admin_patients))
        .route(
            "/admin/patients/{patient_id}",
            get(get_admin_patient_detail),
        )
        .route("/admin/records", get(list_admin_records))
        .route("/admin/records/{course_id}", get(get_admin_record_detail))
        .route(
            "/admin/clinics",
            get(list_admin_clinics).post(create_admin_clinic),
        )
        .route("/admin/clinics/{clinic_id}", patch(update_admin_clinic))
        .route("/admin/subscriptions", get(list_admin_subscriptions))
        .route(
            "/admin/subscriptions/{subscription_id}",
            patch(update_admin_subscription),
        )
        .route("/admin/import-jobs", post(create_admin_import_job))
        .route(
            "/admin/import-jobs/{import_job_id}",
            get(get_admin_import_job),
        )
        .route("/reports", post(upload_report))
        .route("/courses/{course_id}/reports", get(list_course_reports))
        .route("/courses", get(list_learning_courses))
        .route("/learning/courses/{course_id}", get(get_learning_course))
        .route("/courses/{course_id}/enroll", post(enroll_course))
        .route(
            "/lessons/{lesson_id}/progress",
            post(update_lesson_progress),
        )
        .route("/me/learning-progress", get(list_my_learning_progress))
        .route("/activities", get(list_activities))
        .route(
            "/activities/{activity_id}/register",
            post(register_activity),
        )
        .route("/me/favorites", get(list_favorites).post(add_favorite))
        .route("/me/favorites/{favorite_id}", delete(delete_favorite))
        .route("/me/points", get(get_my_points))
        .route("/me/points/ledger", get(list_points_ledger))
        .route("/mall/products", get(list_mall_products))
        .route("/mall/orders", post(create_mall_order))
        .route("/me/mall/orders", get(list_my_mall_orders))
        .route("/messages", get(list_site_messages))
        .route("/messages/{message_id}/read", post(mark_site_message_read))
        .route("/feedbacks", post(create_feedback))
}


