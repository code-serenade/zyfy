# 医生端原型覆盖清单（排除义诊）

更新时间：2026-04-07
范围：`requirements/zyfy_projects/yisheng`（排除 `free-clinic-*`）

## 已独立实现页面（医生端专属）

| 原型文件 | 当前路由 | 页面实现 | 状态 |
|---|---|---|---|
| `index.html` | `/yisheng/index` | `YishengHomePage` | 已完成 |
| `home.html` | `/yisheng/home` | `YishengHomePage` | 已完成 |
| `home-offline.html` | `/yisheng/home-offline` | `YishengHomePage` | 已完成 |
| `patient-requests.html` | `/yisheng/patient-requests` | `YishengPatientRequestsPage` | 已完成 |
| `medical-record.html` | `/yisheng/medical-record` | `YishengMedicalRecordPage` | 已完成 |
| `prescription.html` | `/yisheng/prescription` | `YishengPrescriptionPage` | 已完成 |
| `patient-chat.html` | `/yisheng/patient-chat` | `YishengPatientChatPage` | 本轮完成 |
| `feedback.html` | `/yisheng/feedback` | `YishengFeedbackPage` | 本轮完成 |
| `well-points.html` | `/yisheng/well-points` | `YishengWellPointsPage` | 本轮完成 |
| `subscription-management.html` | `/yisheng/subscription-management` | `YishengSubscriptionManagementPage` | 本轮完成 |
| `registration-payment.html` | `/yisheng/registration-payment` | `YishengSubscriptionManagementPage` | 本轮完成 |
| `patient-timeline.html` | `/yisheng/patient-timeline` | `YishengPatientTimelinePage` | 本轮完成 |
| `video-consultation.html` | `/yisheng/video-consultation` | `YishengVideoConsultationPage` | 本轮完成 |
| `diagnosis.html` | `/yisheng/diagnosis` | `YishengDiagnosisPage` | 本轮完成 |
| `tongue-diagnosis.html` | `/yisheng/tongue-diagnosis` | `YishengTongueDiagnosisPage` | 本轮完成 |
| `pulse-diagnosis.html` | `/yisheng/pulse-diagnosis` | `YishengPulseDiagnosisPage` | 本轮完成 |
| `pulse-diagnosis-template.html` | `/yisheng/pulse-diagnosis-template` | `YishengPulseDiagnosisPage` | 本轮完成 |
| `complete-diagnosis.html` | `/yisheng/complete-diagnosis` | `YishengCompleteDiagnosisPage` | 本轮完成 |
| `patient-detail.html` | `/yisheng/patient-detail` | `YishengPatientDetailPage` | 本轮完成 |
| `patient-info.html` | `/yisheng/patient-info` | `YishengPatientInfoPage` | 本轮完成 |

## 复用实现页面（功能可用，后续可继续细化视觉）

| 原型文件 | 当前路由 | 当前实现 | 状态 |
|---|---|---|---|
| `patients-list.html` | `/yisheng/patients-list` | `DoctorPatientsListPage` | 已完成（复用） |
| `follow-up.html` | `/yisheng/follow-up` | `DoctorFollowUpPage` | 已完成（复用） |
| `pharmacy-management.html` | `/yisheng/pharmacy-management` | `DoctorPharmacyManagementPage` | 已完成（复用） |
| `drugstore-management.html` | `/yisheng/drugstore-management` | `DoctorDrugstoreManagementPage` | 已完成（复用） |
| `course-detail.html` | `/yisheng/course-detail` | `YishengMedicalRecordPage` | 已完成（复用） |
| `triage-station.html` | `/yisheng/triage-station` | `YishengPatientRequestsPage` | 已完成（复用） |
| `pharmacy-dispense.html` | `/yisheng/pharmacy-dispense` | `YishengPrescriptionPage` | 已完成（复用） |

## 不纳入本期开发

| 原型文件 | 说明 |
|---|---|
| `free-clinic-consultation-new.html` | 按需求排除义诊 |
| `free-clinic-consultation.html` | 按需求排除义诊 |
| `free-clinic-doctor.html` | 按需求排除义诊 |
| `free-clinic-inventory.html` | 按需求排除义诊 |
| `free-clinic-management.html` | 按需求排除义诊 |
| `free-clinic-pharmacy.html` | 按需求排除义诊 |
| `free-clinic-register.html` | 按需求排除义诊 |
| `free-clinic-statistics.html` | 按需求排除义诊 |
| `free-clinic-triage-new.html` | 按需求排除义诊 |
| `free-clinic-triage.html` | 按需求排除义诊 |

## 备注

- `login.html` 当前仍走系统统一登录入口；如需医生端独立登录视觉，可在下一轮补齐。
