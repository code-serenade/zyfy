import { Suspense, type ReactNode } from "react"
import { Navigate, type RouteObject } from "react-router"
import AppLayout from "@/layouts/AppLayout"
import PageLoading from "@/components/system/PageLoading"
import RouteErrorBoundary from "@/components/system/RouteErrorBoundary"
import {
  AboutPage,
  AdminClinicsPage,
  AdminDashboardPage,
  AdminDoctorDetailPage,
  AdminDoctorsPage,
  AdminImportJobsPage,
  AdminPatientDetailPage,
  AdminPharmacyOrdersPage,
  AdminDrugstoreOrdersPage,
  AdminPatientsPage,
  AdminRecordDetailPage,
  AdminRecordsPage,
  AdminSubscriptionsPage,
  GuanliHomePage,
  GuanliDoctorsPage,
  GuanliPatientsPage,
  GuanliRecordsPage,
  GuanliClinicsPage,
  GuanliSubscriptionsPage,
  GuanliImportPage,
  GuanliDoctorDetailPage,
  GuanliPatientDetailPage,
  GuanliRecordDetailPage,
  GuanliPharmacyOrdersPage,
  GuanliDrugstoreOrdersPage,
  GuanliClinicManagementPage,
  GuanliClinicRegistrationPage,
  GuanliDataImportPage,
  GuanliDoctorSubscriptionPage,
  YishengImportDataPage,
  DoctorAppointmentsPage,
  DoctorConsultationsPage,
  DoctorCoursesPage,
  DoctorDiagnosisPage,
  DoctorDrugstoreManagementPage,
  DoctorFollowUpPage,
  DoctorHubPage,
  YishengHomePage,
  YishengPatientRequestsPage,
  YishengMedicalRecordPage,
  YishengPrescriptionPage,
  YishengPatientChatPage,
  YishengFeedbackPage,
  YishengWellPointsPage,
  YishengSubscriptionManagementPage,
  YishengPatientTimelinePage,
  YishengVideoConsultationPage,
  YishengDiagnosisPage,
  YishengTongueDiagnosisPage,
  YishengPulseDiagnosisPage,
  YishengCompleteDiagnosisPage,
  YishengPatientDetailPage,
  YishengPatientInfoPage,
  YishengModeSelectPage,
  YishengTriageStationPage,
  YishengCourseDetailPage,
  YishengPharmacyDispensePage,
  YishengPatientsListPage,
  YishengFollowUpPage,
  YishengPharmacyManagementPage,
  YishengDrugstoreManagementPage,
  DoctorPatientDetailPage,
  DoctorPatientsListPage,
  DoctorPharmacyManagementPage,
  DoctorPrescriptionPage,
  EngagementHubPage,
  EngagementMallPage,
  EngagementMessagesFeedbackPage,
  UserSettingsPage,
  UserSubscriptionPage,
  ChuanchengUserCertificatesPage,
  ChuanchengUserClassPage,
  ChuanchengUserTodoPage,
  ChuanchengUserEarningsPage,
  ChuanchengUserPracticePage,
  ChuanchengUserErrorsPage,
  ChuanchengUserRoleSelectPage,
  ChuanchengBotrixPage,
  ChuanchengMessageListPage,
  ChuanchengMallPage,
  ChuanchengOrderPage,
  ChuanchengUserCenterPage,
  ChuanchengUserMyCoursesPage,
  LearningActivitiesPage,
  LearningActivityListPage,
  LearningActivitySkillsPage,
  LearningActivitySkillFuyangPage,
  LearningActivitySkillJingluoPage,
  LearningActivitySkillMaizhenPage,
  LearningActivitySkillFangjiPage,
  LearningActivityAigcPage,
  LearningCoursesPage,
  LearningCourseDetailPage,
  LearningCoursesPremiumPage,
  LearningCoursesResourcePage,
  LearningCoursesMoocPage,
  LearningCoursesMoocDetailPage,
  LearningCoursesMoocFangjiCdutcmPage,
  LearningCoursesMoocFangjixuePage,
  LearningCoursesMoocJichulilunBucmPage,
  LearningCoursesMoocNeijingHactcmPage,
  LearningCourseDetailGuizhiPage,
  LearningCourseDetailLinzhengPage,
  LearningCourseDetailShezhenPage,
  LearningCourseDetailYangzhuyinPage,
  LearningCourseArticleLinzhengPage,
  LearningCourseArticleGuizhiPage,
  LearningCourseArticleShezhenPage,
  LearningCourseArticleYangzhuyinPage,
  LearningCourseVideoStudyPage,
  LearningCourseVideoYixuePage,
  LearningCourseVideoZhibingPage,
  LearningCourseVideoGuizhiPage,
  LearningCourseVideoLinzhengPage,
  LearningCourseVideoMaifaPage,
  LearningCourseVideoShezhenPage,
  LearningCourseVideoYangzhuyinPage,
  LearningFavoritesPage,
  LearningHubPage,
  LogoutPage,
  MedicalAppointmentsPage,
  MedicalAssetsReportsPage,
  MedicalChatPage,
  MedicalCoursesConsultationsPage,
  MedicalHubPage,
  MedicalPrescriptionDeliveryPage,
  PatientAppointmentsPage,
  PatientChatPage,
  PatientCourseReportsPage,
  PatientMyCheckinStatusPage,
  PatientMyConsultationStatusPage,
  PatientMyCoursesPage,
  PatientHubPage,
  PatientMedicationRemindersPage,
  PatientMyProfilePage,
  HuanzheHomePage,
  HuanzheDoctorsListPage,
  HuanzheConsultationApplyPage,
  HuanzheAppointmentOfflinePage,
  HuanzheWaitingQueuePage,
  HuanzheMyPrescriptionsPage,
  HuanzheMyPrescriptionsByCoursePage,
  HuanzheMyPrescriptionStatusPage,
  HuanzheMyProfilePage,
  HuanzheFeedbackPage,
  HuanzheCustomerServicePage,
  HuanzheRegistrationPaymentPage,
  HuanzheRegistrationPage,
  HuanzheVideoConsultationPage,
  HuanzhePatientChatPage,
  HuanzhePatientChatOldPage,
  HuanzhePersonalTimelinePage,
  HuanzheMyAppointmentsPage,
  HuanzheMedicationDeliveryPage,
  HuanzheViewPrescriptionPage,
  HuanzheMedicationRemindersPage,
  HuanzheMyCoursesPage,
  HuanzheTongueUploadPage,
  HuanzheWellPointsSelfTestPage,
  HuanzheMyCheckinStatusPage,
  HuanzheMyConsultationStatusPage,
  PatientPrescriptionsPage,
  PatientTongueUploadPage,
  PatientWellPointsSelfTestPage,
} from "@/routes/lazy/protectedPages"
function withSuspense(node: ReactNode) {
  return <Suspense fallback={<PageLoading />}>{node}</Suspense>
}

export const protectedRoutes: RouteObject = {
  path: "/",
  element: <AppLayout />,
  errorElement: <RouteErrorBoundary />,
  children: [
    {
      index: true,
      element: <Navigate to="/huanzhe/index" replace />,
    },
    {
      path: "about",
      element: withSuspense(<AboutPage />),
    },
    {
      path: "admin/dashboard",
      element: withSuspense(<AdminDashboardPage />),
    },
    {
      path: "admin/doctors",
      element: withSuspense(<AdminDoctorsPage />),
    },
    {
      path: "admin/doctors/:doctorId",
      element: withSuspense(<AdminDoctorDetailPage />),
    },
    {
      path: "admin/patients",
      element: withSuspense(<AdminPatientsPage />),
    },
    {
      path: "admin/patients/:patientId",
      element: withSuspense(<AdminPatientDetailPage />),
    },
    {
      path: "admin/records",
      element: withSuspense(<AdminRecordsPage />),
    },
    {
      path: "admin/records/:courseId",
      element: withSuspense(<AdminRecordDetailPage />),
    },
    {
      path: "admin/clinics",
      element: withSuspense(<AdminClinicsPage />),
    },
    {
      path: "admin/subscriptions",
      element: withSuspense(<AdminSubscriptionsPage />),
    },
    {
      path: "admin/import-jobs",
      element: withSuspense(<AdminImportJobsPage />),
    },
    {
      path: "admin/pharmacy-orders",
      element: withSuspense(<AdminPharmacyOrdersPage />),
    },
    {
      path: "admin/drugstore-orders",
      element: withSuspense(<AdminDrugstoreOrdersPage />),
    },
    {
      path: "guanli/admin-home",
      element: withSuspense(<GuanliHomePage />),
    },
    {
      path: "guanli/admin-doctors",
      element: withSuspense(<GuanliDoctorsPage />),
    },
    {
      path: "guanli/admin-doctor-detail",
      element: withSuspense(<GuanliDoctorDetailPage />),
    },
    {
      path: "guanli/admin-doctor-detail/:doctorId",
      element: withSuspense(<GuanliDoctorDetailPage />),
    },
    {
      path: "guanli/admin-patients",
      element: withSuspense(<GuanliPatientsPage />),
    },
    {
      path: "guanli/admin-patient-detail",
      element: withSuspense(<GuanliPatientDetailPage />),
    },
    {
      path: "guanli/admin-patient-detail/:patientId",
      element: withSuspense(<GuanliPatientDetailPage />),
    },
    {
      path: "guanli/admin-records",
      element: withSuspense(<GuanliRecordsPage />),
    },
    {
      path: "guanli/admin-record-detail",
      element: withSuspense(<GuanliRecordDetailPage />),
    },
    {
      path: "guanli/admin-record-detail/:courseId",
      element: withSuspense(<GuanliRecordDetailPage />),
    },
    {
      path: "guanli/admin-clinics",
      element: withSuspense(<GuanliClinicsPage />),
    },
    {
      path: "guanli/admin-subscriptions",
      element: withSuspense(<GuanliSubscriptionsPage />),
    },
    {
      path: "guanli/admin-batch-import",
      element: withSuspense(<GuanliImportPage />),
    },
    {
      path: "guanli/admin-pharmacy-orders",
      element: withSuspense(<GuanliPharmacyOrdersPage />),
    },
    {
      path: "guanli/admin-drugstore-orders",
      element: withSuspense(<GuanliDrugstoreOrdersPage />),
    },
    {
      path: "learning/hub",
      element: withSuspense(<LearningHubPage />),
    },
    {
      path: "learning/courses",
      element: withSuspense(<LearningCoursesPage />),
    },
    {
      path: "learning/activities",
      element: withSuspense(<LearningActivitiesPage />),
    },
    {
      path: "learning/favorites",
      element: withSuspense(<LearningFavoritesPage />),
    },
    {
      path: "engagement/hub",
      element: withSuspense(<EngagementHubPage />),
    },
    {
      path: "engagement/mall",
      element: withSuspense(<EngagementMallPage />),
    },
    {
      path: "engagement/messages-feedback",
      element: withSuspense(<EngagementMessagesFeedbackPage />),
    },
    {
      path: "chuancheng/index",
      element: withSuspense(<LearningHubPage />),
    },
    {
      path: "chuancheng/pages/course/list",
      element: withSuspense(<LearningCoursesPage />),
    },
    {
      path: "chuancheng/pages/course/detail",
      element: withSuspense(<LearningCourseDetailPage />),
    },
    {
      path: "chuancheng/pages/course/open",
      element: withSuspense(<LearningCoursesPremiumPage />),
    },
    {
      path: "chuancheng/pages/course/premium",
      element: withSuspense(<LearningCoursesPremiumPage />),
    },
    {
      path: "chuancheng/pages/course/resource",
      element: withSuspense(<LearningCoursesResourcePage />),
    },
    {
      path: "chuancheng/pages/course/mooc",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-detail",
      element: withSuspense(<LearningCoursesMoocDetailPage />),
    },
    {
      path: "chuancheng/pages/course/video-study",
      element: withSuspense(<LearningCourseVideoStudyPage />),
    },
    {
      path: "chuancheng/pages/course/video-yixue",
      element: withSuspense(<LearningCourseVideoYixuePage />),
    },
    {
      path: "chuancheng/pages/course/video-zhibing",
      element: withSuspense(<LearningCourseVideoZhibingPage />),
    },
    {
      path: "chuancheng/pages/course/article-linzheng",
      element: withSuspense(<LearningCourseArticleLinzhengPage />),
    },
    {
      path: "chuancheng/pages/activity/list",
      element: withSuspense(<LearningActivityListPage />),
    },
    {
      path: "chuancheng/pages/activity/skills",
      element: withSuspense(<LearningActivitySkillsPage />),
    },
    {
      path: "chuancheng/pages/activity/skill-fuyang",
      element: withSuspense(<LearningActivitySkillFuyangPage />),
    },
    {
      path: "chuancheng/pages/activity/skill-jingluo",
      element: withSuspense(<LearningActivitySkillJingluoPage />),
    },
    {
      path: "chuancheng/pages/activity/skill-maizhen",
      element: withSuspense(<LearningActivitySkillMaizhenPage />),
    },
    {
      path: "chuancheng/pages/activity/skill-fangji",
      element: withSuspense(<LearningActivitySkillFangjiPage />),
    },
    {
      path: "chuancheng/pages/activity/aigc",
      element: withSuspense(<LearningActivityAigcPage />),
    },
    {
      path: "chuancheng/pages/user/favorites",
      element: withSuspense(<LearningFavoritesPage />),
    },
    {
      path: "chuancheng/pages/message/list",
      element: withSuspense(<ChuanchengMessageListPage />),
    },
    {
      path: "chuancheng/pages/mall/index",
      element: withSuspense(<ChuanchengMallPage />),
    },
    {
      path: "chuancheng/pages/order/index",
      element: withSuspense(<ChuanchengOrderPage />),
    },
    {
      path: "chuancheng/pages/user/my-courses",
      element: withSuspense(<ChuanchengUserMyCoursesPage />),
    },
    {
      path: "chuancheng/pages/user/center",
      element: withSuspense(<ChuanchengUserCenterPage />),
    },
    {
      path: "chuancheng/pages/user/settings",
      element: withSuspense(<UserSettingsPage />),
    },
    {
      path: "chuancheng/pages/user/subscription",
      element: withSuspense(<UserSubscriptionPage />),
    },
    {
      path: "chuancheng/pages/ai/botrix",
      element: withSuspense(<ChuanchengBotrixPage />),
    },
    {
      path: "chuancheng/pages/course/article-guizhi",
      element: withSuspense(<LearningCourseArticleGuizhiPage />),
    },
    {
      path: "chuancheng/pages/course/article-shezhen",
      element: withSuspense(<LearningCourseArticleShezhenPage />),
    },
    {
      path: "chuancheng/pages/course/article-yangzhuyin",
      element: withSuspense(<LearningCourseArticleYangzhuyinPage />),
    },
    {
      path: "chuancheng/pages/course/detail-guizhi",
      element: withSuspense(<LearningCourseDetailGuizhiPage />),
    },
    {
      path: "chuancheng/pages/course/detail-linzheng",
      element: withSuspense(<LearningCourseDetailLinzhengPage />),
    },
    {
      path: "chuancheng/pages/course/detail-shezhen",
      element: withSuspense(<LearningCourseDetailShezhenPage />),
    },
    {
      path: "chuancheng/pages/course/detail-yangzhuyin",
      element: withSuspense(<LearningCourseDetailYangzhuyinPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-fangji-cdutcm",
      element: withSuspense(<LearningCoursesMoocFangjiCdutcmPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-fangjixue",
      element: withSuspense(<LearningCoursesMoocFangjixuePage />),
    },
    {
      path: "chuancheng/pages/course/mooc-jichulilun-bucm",
      element: withSuspense(<LearningCoursesMoocJichulilunBucmPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-jichulilun-gzzy",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-jichulilun-hactcm",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-jichulilun-jnu",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-jichulilun-sdutcm",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-jichuliun-bucm",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-neijing-hactcm",
      element: withSuspense(<LearningCoursesMoocNeijingHactcmPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-neike-ccucm",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-neike-njutcm",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-rumen-bucm",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-zhenduan-bucm",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-zhenduan-jnu",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-zhenduan-njutcm",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-zhongyao-cdutcm",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-zhongyao-hactcm",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-zhongyao-njutcm",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/mooc-zhongyaoxue",
      element: withSuspense(<LearningCoursesMoocPage />),
    },
    {
      path: "chuancheng/pages/course/video-guizhi",
      element: withSuspense(<LearningCourseVideoGuizhiPage />),
    },
    {
      path: "chuancheng/pages/course/video-linzheng",
      element: withSuspense(<LearningCourseVideoLinzhengPage />),
    },
    {
      path: "chuancheng/pages/course/video-maifa",
      element: withSuspense(<LearningCourseVideoMaifaPage />),
    },
    {
      path: "chuancheng/pages/course/video-shezhen",
      element: withSuspense(<LearningCourseVideoShezhenPage />),
    },
    {
      path: "chuancheng/pages/course/video-yangzhuyin",
      element: withSuspense(<LearningCourseVideoYangzhuyinPage />),
    },
    {
      path: "chuancheng/pages/user/certificates",
      element: withSuspense(<ChuanchengUserCertificatesPage />),
    },
    {
      path: "chuancheng/pages/user/class",
      element: withSuspense(<ChuanchengUserClassPage />),
    },
    {
      path: "chuancheng/pages/user/earnings",
      element: withSuspense(<ChuanchengUserEarningsPage />),
    },
    {
      path: "chuancheng/pages/user/errors",
      element: withSuspense(<ChuanchengUserErrorsPage />),
    },
    {
      path: "chuancheng/pages/user/practice",
      element: withSuspense(<ChuanchengUserPracticePage />),
    },
    {
      path: "chuancheng/pages/user/role-select",
      element: withSuspense(<ChuanchengUserRoleSelectPage />),
    },
    {
      path: "chuancheng/pages/user/todo",
      element: withSuspense(<ChuanchengUserTodoPage />),
    },
    {
      path: "medical/hub",
      element: withSuspense(<MedicalHubPage />),
    },
    {
      path: "medical/assets-reports",
      element: withSuspense(<MedicalAssetsReportsPage />),
    },
    {
      path: "medical/appointments",
      element: withSuspense(<MedicalAppointmentsPage />),
    },
    {
      path: "medical/courses-consultations",
      element: withSuspense(<MedicalCoursesConsultationsPage />),
    },
    {
      path: "medical/prescription-delivery",
      element: withSuspense(<MedicalPrescriptionDeliveryPage />),
    },
    {
      path: "medical/chat",
      element: withSuspense(<MedicalChatPage />),
    },
    {
      path: "patient/hub",
      element: withSuspense(<PatientHubPage />),
    },
    {
      path: "doctor/hub",
      element: withSuspense(<DoctorHubPage />),
    },
    {
      path: "patient/appointments",
      element: withSuspense(<PatientAppointmentsPage />),
    },
    {
      path: "patient/prescriptions",
      element: withSuspense(<PatientPrescriptionsPage />),
    },
    {
      path: "patient/chat",
      element: withSuspense(<PatientChatPage />),
    },
    {
      path: "patient/courses-reports",
      element: withSuspense(<PatientCourseReportsPage />),
    },
    {
      path: "patient/my-profile",
      element: withSuspense(<PatientMyProfilePage />),
    },
    {
      path: "patient/my-appointments",
      element: withSuspense(<PatientAppointmentsPage />),
    },
    {
      path: "patient/my-consultation-status",
      element: withSuspense(<PatientMyConsultationStatusPage />),
    },
    {
      path: "patient/my-checkin-status",
      element: withSuspense(<PatientMyCheckinStatusPage />),
    },
    {
      path: "patient/my-courses",
      element: withSuspense(<PatientMyCoursesPage />),
    },
    {
      path: "patient/medication-reminders",
      element: withSuspense(<PatientMedicationRemindersPage />),
    },
    {
      path: "patient/tongue-upload",
      element: withSuspense(<PatientTongueUploadPage />),
    },
    {
      path: "patient/well-points-self-test",
      element: withSuspense(<PatientWellPointsSelfTestPage />),
    },
    {
      path: "huanzhe/doctors-list",
      element: withSuspense(<HuanzheDoctorsListPage />),
    },
    {
      path: "huanzhe/appointment-offline",
      element: withSuspense(<HuanzheAppointmentOfflinePage />),
    },
    {
      path: "huanzhe/consultation-apply",
      element: withSuspense(<HuanzheConsultationApplyPage />),
    },
    {
      path: "huanzhe/waiting-queue",
      element: withSuspense(<HuanzheWaitingQueuePage />),
    },
    {
      path: "huanzhe/my-prescriptions",
      element: withSuspense(<HuanzheMyPrescriptionsPage />),
    },
    {
      path: "huanzhe/my-prescriptions-by-course",
      element: withSuspense(<HuanzheMyPrescriptionsByCoursePage />),
    },
    {
      path: "huanzhe/my-prescription-status",
      element: withSuspense(<HuanzheMyPrescriptionStatusPage />),
    },
    {
      path: "huanzhe/medication-reminders",
      element: withSuspense(<HuanzheMedicationRemindersPage />),
    },
    {
      path: "huanzhe/medication-delivery",
      element: withSuspense(<HuanzheMedicationDeliveryPage />),
    },
    {
      path: "huanzhe/patient-chat",
      element: withSuspense(<HuanzhePatientChatPage />),
    },
    {
      path: "huanzhe/my-courses",
      element: withSuspense(<HuanzheMyCoursesPage />),
    },
    {
      path: "huanzhe/my-profile",
      element: withSuspense(<HuanzheMyProfilePage />),
    },
    {
      path: "huanzhe/tongue-upload",
      element: withSuspense(<HuanzheTongueUploadPage />),
    },
    {
      path: "huanzhe/well-points-self-test",
      element: withSuspense(<HuanzheWellPointsSelfTestPage />),
    },
    {
      path: "huanzhe/feedback",
      element: withSuspense(<HuanzheFeedbackPage />),
    },
    {
      path: "doctor/appointments",
      element: withSuspense(<DoctorAppointmentsPage />),
    },
    {
      path: "doctor/courses",
      element: withSuspense(<DoctorCoursesPage />),
    },
    {
      path: "doctor/consultations",
      element: withSuspense(<DoctorConsultationsPage />),
    },
    {
      path: "doctor/patients-list",
      element: withSuspense(<DoctorPatientsListPage />),
    },
    {
      path: "doctor/patient-detail",
      element: withSuspense(<DoctorPatientDetailPage />),
    },
    {
      path: "doctor/diagnosis",
      element: withSuspense(<DoctorDiagnosisPage />),
    },
    {
      path: "doctor/follow-up",
      element: withSuspense(<DoctorFollowUpPage />),
    },
    {
      path: "doctor/prescription",
      element: withSuspense(<DoctorPrescriptionPage />),
    },
    {
      path: "doctor/pharmacy-management",
      element: withSuspense(<DoctorPharmacyManagementPage />),
    },
    {
      path: "doctor/drugstore-management",
      element: withSuspense(<DoctorDrugstoreManagementPage />),
    },
    {
      path: "yisheng/patients-list",
      element: withSuspense(<YishengPatientsListPage />),
    },
    {
      path: "yisheng/patient-detail",
      element: withSuspense(<YishengPatientDetailPage />),
    },
    {
      path: "yisheng/diagnosis",
      element: withSuspense(<YishengDiagnosisPage />),
    },
    {
      path: "yisheng/follow-up",
      element: withSuspense(<YishengFollowUpPage />),
    },
    {
      path: "yisheng/prescription",
      element: withSuspense(<YishengPrescriptionPage />),
    },
    {
      path: "yisheng/pharmacy-management",
      element: withSuspense(<YishengPharmacyManagementPage />),
    },
    {
      path: "yisheng/drugstore-management",
      element: withSuspense(<YishengDrugstoreManagementPage />),
    },
    {
      path: "yisheng/patient-chat",
      element: withSuspense(<YishengPatientChatPage />),
    },
    {
      path: "huanzhe/customer-service",
      element: withSuspense(<HuanzheCustomerServicePage />),
    },
    {
      path: "huanzhe/index",
      element: withSuspense(<HuanzheHomePage />),
    },
    {
      path: "huanzhe/my-appointments",
      element: withSuspense(<HuanzheMyAppointmentsPage />),
    },
    {
      path: "huanzhe/my-checkin-status",
      element: withSuspense(<HuanzheMyCheckinStatusPage />),
    },
    {
      path: "huanzhe/my-consultation-status",
      element: withSuspense(<HuanzheMyConsultationStatusPage />),
    },
    {
      path: "huanzhe/patient-chat-old",
      element: withSuspense(<HuanzhePatientChatOldPage />),
    },
    {
      path: "huanzhe/personal-timeline",
      element: withSuspense(<HuanzhePersonalTimelinePage />),
    },
    {
      path: "huanzhe/registration-payment",
      element: withSuspense(<HuanzheRegistrationPaymentPage />),
    },
    {
      path: "huanzhe/registration",
      element: withSuspense(<HuanzheRegistrationPage />),
    },
    {
      path: "huanzhe/video-consultation-patient",
      element: withSuspense(<HuanzheVideoConsultationPage />),
    },
    {
      path: "huanzhe/view-prescription",
      element: withSuspense(<HuanzheViewPrescriptionPage />),
    },
    {
      path: "yisheng/complete-diagnosis",
      element: withSuspense(<YishengCompleteDiagnosisPage />),
    },
    {
      path: "yisheng/course-detail",
      element: withSuspense(<YishengCourseDetailPage />),
    },
    {
      path: "yisheng/feedback",
      element: withSuspense(<YishengFeedbackPage />),
    },
    {
      path: "yisheng/home-offline",
      element: withSuspense(<YishengHomePage />),
    },
    {
      path: "yisheng/home",
      element: withSuspense(<YishengHomePage />),
    },
    {
      path: "yisheng/import-data",
      element: withSuspense(<YishengImportDataPage />),
    },
    {
      path: "yisheng/index",
      element: withSuspense(<YishengHomePage />),
    },
    {
      path: "yisheng/medical-record",
      element: withSuspense(<YishengMedicalRecordPage />),
    },
    {
      path: "yisheng/mode-select",
      element: withSuspense(<YishengModeSelectPage />),
    },
    {
      path: "yisheng/patient-info",
      element: withSuspense(<YishengPatientInfoPage />),
    },
    {
      path: "yisheng/patient-requests",
      element: withSuspense(<YishengPatientRequestsPage />),
    },
    {
      path: "yisheng/patient-timeline",
      element: withSuspense(<YishengPatientTimelinePage />),
    },
    {
      path: "yisheng/pharmacy-dispense",
      element: withSuspense(<YishengPharmacyDispensePage />),
    },
    {
      path: "yisheng/pulse-diagnosis-template",
      element: withSuspense(<YishengPulseDiagnosisPage />),
    },
    {
      path: "yisheng/pulse-diagnosis",
      element: withSuspense(<YishengPulseDiagnosisPage />),
    },
    {
      path: "yisheng/registration-payment",
      element: withSuspense(<YishengSubscriptionManagementPage />),
    },
    {
      path: "yisheng/subscription-management",
      element: withSuspense(<YishengSubscriptionManagementPage />),
    },
    {
      path: "yisheng/tongue-diagnosis",
      element: withSuspense(<YishengTongueDiagnosisPage />),
    },
    {
      path: "yisheng/triage-station",
      element: withSuspense(<YishengTriageStationPage />),
    },
    {
      path: "yisheng/video-consultation",
      element: withSuspense(<YishengVideoConsultationPage />),
    },
    {
      path: "yisheng/well-points",
      element: withSuspense(<YishengWellPointsPage />),
    },
    {
      path: "guanli/clinic-management",
      element: withSuspense(<GuanliClinicManagementPage />),
    },
    {
      path: "guanli/clinic-registration",
      element: withSuspense(<GuanliClinicRegistrationPage />),
    },
    {
      path: "guanli/data-import",
      element: withSuspense(<GuanliDataImportPage />),
    },
    {
      path: "guanli/doctor-subscription",
      element: withSuspense(<GuanliDoctorSubscriptionPage />),
    },
    {
      path: "guanli/index",
      element: withSuspense(<GuanliHomePage />),
    },
    {
      path: "yisheng/login",
      element: <Navigate to="/yisheng/index" replace />,
    },
    {
      path: "huanzhe/login",
      element: <Navigate to="/huanzhe/index" replace />,
    },
    {
      path: "guanli/admin-login",
      element: <Navigate to="/guanli/index" replace />,
    },

    {
      path: "logout",
      element: withSuspense(<LogoutPage />),
    },
  ],
}




























