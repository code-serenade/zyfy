# 管理端原型覆盖清单（排除义诊）

更新时间：2026-04-07
范围：`requirements/zyfy_projects/guanli`（排除 `free-clinic-stats.html`）

## 已覆盖页面

| 原型文件 | 当前路由 | 页面实现 | 状态 |
|---|---|---|---|
| `index.html` | `/guanli/index` | `GuanliHomePage` | 已完成 |
| `admin-home.html` | `/guanli/admin-home` | `GuanliHomePage` | 已完成 |
| `admin-doctors.html` | `/guanli/admin-doctors` | `GuanliDoctorsPage` | 已完成 |
| `admin-doctor-detail.html` | `/guanli/admin-doctor-detail/:doctorId` | `AdminDoctorDetailPage` | 已完成 |
| `admin-patients.html` | `/guanli/admin-patients` | `GuanliPatientsPage` | 已完成 |
| `admin-patient-detail.html` | `/guanli/admin-patient-detail/:patientId` | `AdminPatientDetailPage` | 已完成 |
| `admin-records.html` | `/guanli/admin-records` | `GuanliRecordsPage` | 已完成 |
| `admin-record-detail.html` | `/guanli/admin-record-detail/:courseId` | `AdminRecordDetailPage` | 已完成 |
| `admin-clinics.html` | `/guanli/admin-clinics` | `GuanliClinicsPage` | 已完成 |
| `clinic-management.html` | `/guanli/clinic-management` | `GuanliClinicsPage` | 已完成 |
| `clinic-registration.html` | `/guanli/clinic-registration` | `GuanliClinicsPage` | 已完成 |
| `admin-subscriptions.html` | `/guanli/admin-subscriptions` | `GuanliSubscriptionsPage` | 已完成 |
| `doctor-subscription.html` | `/guanli/doctor-subscription` | `GuanliSubscriptionsPage` | 已完成 |
| `admin-batch-import.html` | `/guanli/admin-batch-import` | `GuanliImportPage` | 已完成 |
| `data-import.html` | `/guanli/data-import` | `GuanliImportPage` | 已完成 |
| `admin-pharmacy-orders.html` | `/guanli/admin-pharmacy-orders` | `AdminPharmacyOrdersPage` | 已完成 |
| `admin-drugstore-orders.html` | `/guanli/admin-drugstore-orders` | `AdminDrugstoreOrdersPage` | 已完成 |

## 不纳入本期开发

| 原型文件 | 说明 |
|---|---|
| `free-clinic-stats.html` | 按需求明确排除义诊模块 |

## 说明

- `admin-login.html` 未单独做管理端专属登录静态页，当前系统使用统一登录入口。若你要求完全 1:1 原型拆分，可在下一步补做管理端独立登录皮肤。
