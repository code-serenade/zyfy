# 扶阳系统统一前端开发文档 V1.1

## 1. 范围与约束

- 对应原型：`requirements/zyfy_projects/{huanzhe,yisheng,guanli,chuancheng}`
- 排除模块：`requirements/zyfy_projects/yizhen`（不开发）
- 后端契约来源：`api_docs/zyfy_unified_api_v1.md`
- 实现约束：严格按原型页面与信息结构，不做产品扩展

## 2. 前端分层落点

1. 业务页面与路由落点：`frontend/apps/web/src`
2. 可复用 API 能力落点：`frontend/packages/services/src/api`
3. `apps/web/src/api/index.ts` 只做 API 聚合转发，不直接写请求实现

本轮新增的统一业务 API 已封装在：
- `@workspace/services/api/zyfy`
- `@workspace/services/api/zyfy-medical`
- 管理核心接口（看板/医生/患者/病案）已在 `@workspace/services/api/zyfy` 补齐

## 3. 角色与页面组装

### 3.1 患者端（huanzhe）

- 登录/注册：`login.html`、`registration.html`
- 就诊流程：`doctors-list.html` -> `appointment-offline.html` / `consultation-apply.html` -> `waiting-queue.html`
- 诊疗资料：`tongue-upload.html`、`well-points-self-test.html`
- 处方与配送：`my-prescriptions*.html`、`medication-reminders.html`、`medication-delivery.html`
- 医患沟通：`patient-chat.html`
- 反馈：`feedback.html`
- 已落地页面（web）：`/patient/appointments`、`/patient/prescriptions`、`/patient/chat`、`/patient/courses-reports`

### 3.2 医生端（yisheng）

- 接诊与病程：`patients-list.html`、`patient-detail.html`、`diagnosis.html`、`follow-up.html`
- 处方与药事：`prescription.html`、`pharmacy-management.html`、`drugstore-management.html`
- 沟通：`patient-chat.html`
- 已落地页面（web）：`/doctor/appointments`、`/doctor/courses`、`/doctor/consultations`
- 就医资料联调页（web）：`/medical/assets-reports`（舌象/井穴/报告）
- 就医主链拆分页（web）：`/medical/appointments`、`/medical/courses-consultations`、`/medical/prescription-delivery`、`/medical/chat`

### 3.3 管理后台（guanli）

- 看板与管理：`admin-home.html`、`admin-doctors.html`、`admin-patients.html`、`admin-records.html`
- 运营扩展：`admin-clinics.html`、`admin-subscriptions.html`、`admin-pharmacy-orders.html`、`admin-drugstore-orders.html`、`admin-batch-import.html`
- 已落地页面（web）：`/admin/dashboard`、`/admin/doctors`、`/admin/doctors/{doctor_id}`、`/admin/patients`、`/admin/patients/{patient_id}`、`/admin/records`、`/admin/records/{course_id}`、`/admin/clinics`、`/admin/subscriptions`、`/admin/pharmacy-orders`、`/admin/drugstore-orders`、`/admin/import-jobs`

### 3.4 传承内容（chuancheng）

- 课程与学习：`pages/course/*`
- 活动：`pages/activity/*`
- 收藏/消息/积分商城：`pages/user/favorites.html`、`pages/message/list.html`、`pages/mall/index.html`
- 已落地页面（web）：`/engagement/mall`、`/engagement/messages-feedback`

## 4. 页面到接口映射（可直接联调）

### 4.1 管理后台

1. 看板：`GET /v1/admin/dashboard/statistics`
2. 医生管理：`GET /v1/admin/doctors`、`GET /v1/admin/doctors/{doctor_id}`、`PATCH /v1/admin/doctors/{doctor_id}`
   - 详情页展示字段：`doctor_id`、`display_name`、`title`、`specialty`、`experience_years`、`phone`、`intro`、`online_enabled`、`offline_enabled`、`status`
3. 患者管理：`GET /v1/admin/patients`、`GET /v1/admin/patients/{patient_id}`
4. 病案管理：`GET /v1/admin/records`、`GET /v1/admin/records/{course_id}`
5. 诊所管理：`GET/POST/PATCH /v1/admin/clinics*`
6. 订阅管理：`GET /v1/admin/subscriptions`、`PATCH /v1/admin/subscriptions/{subscription_id}`
7. 配送订单管理：`GET /v1/admin/delivery-orders`（按 `order_type=pharmacy/drugstore` 区分药房/药店页面，支持 `status/keyword/date_from/date_to` 筛选，含快捷状态按钮、最近7天/30天快捷日期、清空筛选，前端支持创建时间升降序切换、总条数展示、状态统计卡片、订单详情弹窗与当前结果导出 CSV；CSV 支持列可选导出，文件名附带筛选摘要标签，导出前有预览确认弹窗、文件名可编辑，并记忆上次导出列配置），页面状态更新调用 `PATCH /v1/operator/delivery-orders/{order_id}/status`
8. 批量导入：`POST /v1/admin/import-jobs`、`GET /v1/admin/import-jobs/{import_job_id}`（页面支持导入类型卡片选择、任务进度条、运行中自动轮询与本地导入历史列表）

### 4.2 课程、活动、收藏

1. 课程列表：`GET /v1/courses`
2. 课程详情：`GET /v1/learning/courses/{course_id}`
3. 课程报名：`POST /v1/courses/{course_id}/enroll`
4. 学习进度更新：`POST /v1/lessons/{lesson_id}/progress`
5. 我的进度：`GET /v1/me/learning-progress`
6. 活动列表：`GET /v1/activities`
7. 活动报名：`POST /v1/activities/{activity_id}/register`
8. 收藏：`GET/POST/DELETE /v1/me/favorites*`

### 4.3 积分商城、消息、反馈

1. 积分余额：`GET /v1/me/points`
2. 积分流水：`GET /v1/me/points/ledger`
3. 商城商品：`GET /v1/mall/products`
4. 商城下单：`POST /v1/mall/orders`
5. 我的商城订单：`GET /v1/me/mall/orders`
6. 站内消息：`GET /v1/messages`、`POST /v1/messages/{message_id}/read`
7. 反馈提交：`POST /v1/feedbacks`


### 4.4 就医主链（患者+医生）

1. 医生与排班：`GET /v1/doctors`、`GET /v1/doctors/{doctor_id}/schedules`
2. 患者预约：`POST/GET /v1/patient/appointments`、`PATCH /v1/patient/appointments/{appointment_id}/cancel`
3. 医生预约处理：`GET /v1/doctor/appointments`、`PATCH /v1/doctor/appointments/{appointment_id}/status`
4. 病程：`POST/GET /v1/doctor/courses`、`GET /v1/patient/courses`、`GET /v1/courses/{course_id}`
5. 诊疗与处方：`POST /v1/doctor/consultations`、`GET /v1/courses/{course_id}/consultations`、`POST /v1/doctor/consultations/{consultation_id}/prescription`、`GET /v1/patient/prescriptions`
6. 报告：`GET /v1/courses/{course_id}/reports`
7. 用药与配送：`GET /v1/patient/medication-plans`、`POST /v1/patient/medication-logs`、`GET /v1/patient/delivery-orders`
8. 聊天：`GET/POST /v1/chat/conversations`、`GET/POST /v1/chat/conversations/{conversation_id}/messages`、`POST /v1/chat/messages/{message_id}/read`

## 5. 关键字段映射（前端表单 -> 后端）

### 5.1 诊所管理表单

- `name` -> 诊所名称（必填）
- `contact_phone` -> 联系电话
- `address` -> 地址
- `status` -> `active/inactive`

### 5.2 学习进度更新

- `progress_percent` -> 0~100
- `last_position_sec` -> 当前学习时长秒数（>=0）

### 5.3 积分下单

- `items[].product_id` -> 商品 UUID
- `items[].quantity` -> 数量（>0）
- `shipping_address` -> 实物商品时建议必填

### 5.4 反馈

- `source_module` -> 来源页面标识（如 `patient`, `doctor`, `course`, `mall`）
- `content` -> 反馈正文
- `contact` -> 联系方式（手机号/微信）

- Hub 页面职责：仅作为导航总览页，业务交互全部在拆分子页面实现，避免重复实现与状态分叉。
- 顶部导航策略：只保留各域总览入口（admin/learning/engagement/medical/patient/doctor），子模块入口在各总览页内呈现。
- 总览卡片组件：`frontend/apps/web/src/components/navigation/OverviewNavCards.tsx`，各域总览页统一复用。
- 患者端页面交互节奏：统一采用“步骤化区块 + 空状态提示 + 前置条件禁用按钮”的交互规范。
- 医生端页面交互节奏：统一采用“步骤化区块 + 空状态提示 + 前置条件禁用按钮”的交互规范。
- 管理端核心页面交互节奏：统一采用“步骤化区块 + 空状态提示 + 前置条件禁用按钮”的交互规范。
- 学习/互动页面交互节奏：统一采用“步骤化区块 + 空状态提示 + 前置条件禁用按钮”的交互规范。
- 管理扩展页面（诊所/订阅/批量导入）与学习收藏页面：同样采用“步骤化区块 + 空状态提示 + 前置条件禁用按钮”的交互规范。
- 医疗拆分页与资料报告页（medical/* 与 MedicalAssetsReports）：同样采用“步骤化区块 + 空状态提示 + 前置条件禁用按钮”的交互规范。

## 6. 前端状态策略（按当前 API）

1. 统一 query 参数带 `auth_user_id`（当前后端开发环境约定）
2. 列表页 queryKey 需包含筛选条件：
   - 例如 `['admin', 'clinics', authUserId, status]`
3. 写接口成功后，按资源粒度失效缓存：
   - 诊所：`['admin','clinics',...]`
   - 学习进度：`['learning','my-progress',authUserId]`
   - 积分订单：`['mall','orders',authUserId]` + `['points','account',authUserId]`
4. 错误码处理：
   - `4031`：权限不足
   - `4041`：资源不存在
   - `4091`：状态冲突或业务失败

## 7. 联调顺序（下一步执行）

1. 管理后台页面接入 8.5~8.7（优先 `guanli`）
2. 课程/活动/收藏接入 9.x（`chuancheng`）
3. 积分商城/消息/反馈接入 10.x（`chuancheng + huanzhe + yisheng`）
4. 患者与医生页面统一使用同一套聊天与反馈接口

## 8. 已完成的前端基础能力

- `@workspace/services/api/zyfy` 已提供 8.5~10.8 对应请求封装
- `apps/web/src/api/index.ts` 已完成统一导出，可直接被页面调用


