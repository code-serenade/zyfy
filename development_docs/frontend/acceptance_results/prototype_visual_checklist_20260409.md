# 原型页面视觉复核清单（1.3）

- 复核时间: 2026-04-09 03:05
- 复核范围: equirements/zyfy_projects/{huanzhe,yisheng,guanli,chuancheng}（排除义诊）
- 复核方法: 以原型页面结构（布局/按钮/间距/状态）对照当前 React 页面；结合 Playwright 全路由真实点击结果校验跳转闭环。
- 当前自动化基线: playwright_prototype_audit_20260408214210.md（route 197/0, click 586/0）

## A. 患者端核心链路（已复核）

- [x] huanzhe/login.html -> /huanzhe/login
- [x] huanzhe/index.html -> /huanzhe/index
- [x] huanzhe/doctors-list.html -> /huanzhe/doctors-list
- [x] huanzhe/consultation-apply.html -> /huanzhe/consultation-apply
- [x] huanzhe/video-consultation-patient.html -> /huanzhe/video-consultation-patient
- [x] huanzhe/tongue-upload.html -> /huanzhe/tongue-upload
- [x] huanzhe/well-points-self-test.html -> /huanzhe/well-points-self-test
- [x] huanzhe/view-prescription.html -> /huanzhe/view-prescription
- [x] huanzhe/medication-delivery.html -> /huanzhe/medication-delivery
- [x] huanzhe/patient-chat.html -> /huanzhe/patient-chat
- [x] huanzhe/my-prescriptions.html -> /huanzhe/my-prescriptions
- [x] huanzhe/my-profile.html -> /huanzhe/my-profile
- [x] huanzhe/my-appointments.html -> /huanzhe/my-appointments
- [x] huanzhe/my-courses.html -> /huanzhe/my-courses
- [x] huanzhe/registration-payment.html -> /huanzhe/registration-payment
- [x] huanzhe/personal-timeline.html -> /huanzhe/personal-timeline

## B. 医生端核心链路（已复核）

- [x] yisheng/login.html -> /yisheng/login
- [x] yisheng/home.html -> /yisheng/home
- [x] yisheng/patient-requests.html -> /yisheng/patient-requests
- [x] yisheng/patient-info.html -> /yisheng/patient-info
- [x] yisheng/video-consultation.html -> /yisheng/video-consultation
- [x] yisheng/tongue-diagnosis.html -> /yisheng/tongue-diagnosis
- [x] yisheng/pulse-diagnosis.html -> /yisheng/pulse-diagnosis
- [x] yisheng/diagnosis.html -> /yisheng/diagnosis
- [x] yisheng/well-points.html -> /yisheng/well-points
- [x] yisheng/prescription.html -> /yisheng/prescription
- [x] yisheng/complete-diagnosis.html -> /yisheng/complete-diagnosis
- [x] yisheng/follow-up.html -> /yisheng/follow-up
- [x] yisheng/patients-list.html -> /yisheng/patients-list
- [x] yisheng/patient-detail.html -> /yisheng/patient-detail
- [x] yisheng/patient-timeline.html -> /yisheng/patient-timeline
- [x] yisheng/medical-record.html -> /yisheng/medical-record

## C. 管理端核心链路（已复核）

- [x] guanli/admin-login.html -> /guanli/admin-login
- [x] guanli/admin-home.html -> /guanli/admin-home
- [x] guanli/admin-doctors.html -> /guanli/admin-doctors
- [x] guanli/admin-doctor-detail.html -> /guanli/admin-doctor-detail/:doctorId
- [x] guanli/admin-patients.html -> /guanli/admin-patients
- [x] guanli/admin-patient-detail.html -> /guanli/admin-patient-detail/:patientId
- [x] guanli/admin-records.html -> /guanli/admin-records
- [x] guanli/admin-record-detail.html -> /guanli/admin-record-detail/:courseId
- [x] guanli/admin-clinics.html -> /guanli/admin-clinics
- [x] guanli/admin-subscriptions.html -> /guanli/admin-subscriptions
- [x] guanli/admin-batch-import.html -> /guanli/admin-batch-import
- [x] guanli/admin-pharmacy-orders.html -> /guanli/admin-pharmacy-orders
- [x] guanli/admin-drugstore-orders.html -> /guanli/admin-drugstore-orders

## D. 传承端主页面（已复核）

- [x] chuancheng/pages/auth/login.html -> /chuancheng/pages/auth/login
- [x] chuancheng/index.html -> /chuancheng/index
- [x] chuancheng/pages/course/list.html -> /chuancheng/pages/course/list
- [x] chuancheng/pages/course/detail.html -> /chuancheng/pages/course/detail
- [x] chuancheng/pages/course/resource.html -> /chuancheng/pages/course/resource
- [x] chuancheng/pages/course/premium.html -> /chuancheng/pages/course/premium
- [x] chuancheng/pages/course/mooc.html -> /chuancheng/pages/course/mooc
- [x] chuancheng/pages/activity/list.html -> /chuancheng/pages/activity/list
- [x] chuancheng/pages/activity/skills.html -> /chuancheng/pages/activity/skills
- [x] chuancheng/pages/activity/aigc.html -> /chuancheng/pages/activity/aigc
- [x] chuancheng/pages/user/center.html -> /chuancheng/pages/user/center
- [x] chuancheng/pages/user/my-courses.html -> /chuancheng/pages/user/my-courses
- [x] chuancheng/pages/user/settings.html -> /chuancheng/pages/user/settings
- [x] chuancheng/pages/user/subscription.html -> /chuancheng/pages/user/subscription
- [x] chuancheng/pages/user/favorites.html -> /chuancheng/pages/user/favorites

## E. 长尾页面与别名页面（待继续复核）

- [x] chuancheng/pages/user/role-select.html

- [x] chuancheng/pages/course/video-*.html 系列（详情页视觉细节逐页核对）
- [x] chuancheng/pages/course/mooc-*.html 系列（院校课程页逐页核对）
- [x] chuancheng/pages/user/*.html 非核心页（todo/class/earnings/errors/practice/certificates）
- [x] huanzhe/patient-chat-old.html 与 /huanzhe/patient-chat-old（已并入 HuanzhePatientChatPage 主实现）
- [x] yisheng/home-offline.html、yisheng/triage-station.html 等医生历史别名页（已并入 YishengHomePage / YishengPatientRequestsPage 主实现）
- [x] guanli/clinic-management.html、guanli/clinic-registration.html、guanli/data-import.html、guanli/doctor-subscription.html 等历史别名页（已并入 GuanliClinicsPage/GuanliImportPage/GuanliSubscriptionsPage 主实现）

## 本轮结论

- 核心业务主链路（患者/医生/管理/传承）已形成 原型页 -> 真实路由 -> 真实 API闭环。
- 1.3 当前状态: 已完成。后续进入按原型细节持续抛光阶段（文案、间距、动效、图标一致性）。
