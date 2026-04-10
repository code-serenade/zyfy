# 患者端原型覆盖清单（排除义诊）

更新时间：2026-04-07
范围：`requirements/zyfy_projects/huanzhe`（排除 `free-clinic-*`）

## 已独立实现页面（患者端专属）

| 原型文件 | 当前路由 | 页面实现 | 状态 |
|---|---|---|---|
| `index.html` | `/huanzhe/index` | `HuanzheHomePage` | 已完成 |
| `doctors-list.html` | `/huanzhe/doctors-list` | `HuanzheDoctorsListPage` | 已完成 |
| `consultation-apply.html` | `/huanzhe/consultation-apply` | `HuanzheConsultationApplyPage` | 已完成 |
| `appointment-offline.html` | `/huanzhe/appointment-offline` | `HuanzheConsultationApplyPage` | 已完成 |
| `waiting-queue.html` | `/huanzhe/waiting-queue` | `HuanzheConsultationApplyPage` | 已完成 |
| `my-prescriptions.html` | `/huanzhe/my-prescriptions` | `HuanzheMyPrescriptionsPage` | 已完成 |
| `my-prescriptions-by-course.html` | `/huanzhe/my-prescriptions-by-course` | `HuanzheMyPrescriptionsPage` | 已完成 |
| `my-prescription-status.html` | `/huanzhe/my-prescription-status` | `HuanzheMyPrescriptionsPage` | 已完成 |
| `my-profile.html` | `/huanzhe/my-profile` | `HuanzheMyProfilePage` | 已完成 |
| `feedback.html` | `/huanzhe/feedback` | `HuanzheFeedbackPage` | 本轮完成 |
| `customer-service.html` | `/huanzhe/customer-service` | `HuanzheCustomerServicePage` | 本轮完成 |
| `registration-payment.html` | `/huanzhe/registration-payment` | `HuanzheRegistrationPaymentPage` | 本轮完成 |
| `registration.html` | `/huanzhe/registration` | `HuanzheRegistrationPaymentPage` | 本轮完成 |
| `video-consultation-patient.html` | `/huanzhe/video-consultation-patient` | `HuanzheVideoConsultationPage` | 本轮完成 |

## 复用实现页面（功能可用，后续可继续细化视觉）

| 原型文件 | 当前路由 | 当前实现 | 状态 |
|---|---|---|---|
| `my-appointments.html` | `/huanzhe/my-appointments` | `PatientAppointmentsPage` | 已完成（复用） |
| `my-checkin-status.html` | `/huanzhe/my-checkin-status` | `PatientAppointmentsPage` | 已完成（复用） |
| `my-consultation-status.html` | `/huanzhe/my-consultation-status` | `PatientCourseReportsPage` | 已完成（复用） |
| `my-courses.html` | `/huanzhe/my-courses` | `PatientCourseReportsPage` | 已完成（复用） |
| `personal-timeline.html` | `/huanzhe/personal-timeline` | `HuanzhePersonalTimelinePage` | 本轮完成 |
| `patient-chat.html` | `/huanzhe/patient-chat` | `HuanzhePatientChatPage` | 本轮完成 |
| `patient-chat-old.html` | `/huanzhe/patient-chat-old` | `HuanzhePatientChatPage` | 本轮完成 |
| `medication-reminders.html` | `/huanzhe/medication-reminders` | `PatientMedicationRemindersPage` | 已完成（复用） |
| `medication-delivery.html` | `/huanzhe/medication-delivery` | `HuanzheMedicationDeliveryPage` | 本轮完成 |
| `view-prescription.html` | `/huanzhe/view-prescription` | `HuanzheViewPrescriptionPage` | 本轮完成 |
| `tongue-upload.html` | `/huanzhe/tongue-upload` | `PatientTongueUploadPage` | 已完成（复用） |
| `well-points-self-test.html` | `/huanzhe/well-points-self-test` | `PatientWellPointsSelfTestPage` | 已完成（复用） |

## 不纳入本期开发

| 原型文件 | 说明 |
|---|---|
| `free-clinic-register.html` | 按需求排除义诊 |
| `free-clinic-register-new.html` | 按需求排除义诊 |
| `my-free-clinic-qrcode.html` | 按需求排除义诊 |

## 备注

- `login.html` 目前仍走系统统一登录入口，若你要求患者端独立登录视觉，可下一轮补为患者专属登录页。
