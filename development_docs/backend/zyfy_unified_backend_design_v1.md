# 扶阳系统统一后端设计文档 V1

## 需求对应

- 原型来源（纳入本次统一系统）：
  - `requirements/zyfy_projects/chuancheng/`
  - `requirements/zyfy_projects/guanli/`
  - `requirements/zyfy_projects/huanzhe/`
  - `requirements/zyfy_projects/yisheng/`
- 明确排除：
  - `requirements/zyfy_projects/yizhen/`（义诊模块不开发）

## 业务目标

将四套原型合并为一个账号体系下的统一系统，覆盖：

1. 医疗主链路：患者预约、医生接诊、问诊记录、处方、配送、随访、沟通、时间轴
2. 运营后台：医生/患者/病案/诊所/订阅/批量导入/药房订单/药店订单
3. 内容与学习：课程、活动、学习进度、收藏、通知
4. 积分与商城：博豆账户、积分流水、商品兑换订单

## 角色与权限模型

### 角色定义

- `patient`：患者端能力
- `doctor`：医生端能力
- `admin`：管理后台能力
- `operator`：药房/药店/运营人员能力

### 权限原则

1. 同一 `auth_user_id` 可以绑定多个角色
2. 医疗数据默认按“患者本人/主治医生/管理员”三层隔离
3. 管理后台默认全局可见，但敏感操作保留审计日志

## 鉴权设计

基于现有后端协议，统一采用外部 `auth` 服务 JWT：

1. 启动时从 `/internal/jwt_verify_config` 拉取 `public_key_pem/issuer/audience`
2. 受保护路由统一挂 `auth::<VerifyJwt>` 中间件
3. 业务侧仅依赖 `auth_user.user_id`（UUID 字符串）作为用户主标识
4. 不在业务服务内重复实现登录、注册、签发 Token

## 统一数据库设计（PostgreSQL）

说明：

- 主键统一 `uuid`
- 通用审计字段统一：`created_at`, `updated_at`, `created_by`, `updated_by`
- 软删除字段按需使用：`deleted_at`
- 状态字段使用 `varchar` + 检查约束或枚举表

---

### 1. 用户与组织域

#### `users`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 业务用户主键 |
| auth_user_id | varchar(64) | 是 |  | UNIQUE | 外部 auth 的 user_id（UUID 字符串） |
| display_name | varchar(64) | 是 |  | IDX | 显示名 |
| avatar_url | text | 否 | null |  | 头像 |
| phone | varchar(32) | 否 | null | IDX | 脱敏前手机号 |
| status | varchar(20) | 是 | active | IDX | active/disabled |
| created_at | timestamptz | 是 | now() |  | 创建时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `user_roles`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| user_id | uuid | 是 |  | IDX | 关联 users.id |
| role_code | varchar(20) | 是 |  | UQ(user_id, role_code) | patient/doctor/admin/operator |
| created_at | timestamptz | 是 | now() |  | 创建时间 |

#### `clinics`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 诊所主键 |
| clinic_name | varchar(128) | 是 |  | IDX | 诊所名称 |
| contact_phone | varchar(32) | 否 | null |  | 联系电话 |
| address | text | 否 | null |  | 地址 |
| status | varchar(20) | 是 | active | IDX | active/inactive |
| created_at | timestamptz | 是 | now() |  | 创建时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `doctor_profiles`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| user_id | uuid | 是 |  | UNIQUE | 关联 users.id |
| clinic_id | uuid | 否 | null | IDX | 关联 clinics.id |
| title | varchar(64) | 否 | null |  | 职称 |
| specialty | text | 否 | null | GIN(可选) | 擅长方向（可 JSON） |
| experience_years | int | 否 | null |  | 从业年限 |
| online_enabled | boolean | 是 | true | IDX | 是否可线上问诊 |
| offline_enabled | boolean | 是 | true | IDX | 是否可线下问诊 |
| intro | text | 否 | null |  | 医生简介 |
| status | varchar(20) | 是 | active | IDX | active/offline/disabled |
| created_at | timestamptz | 是 | now() |  | 创建时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `patient_profiles`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| user_id | uuid | 是 |  | UNIQUE | 关联 users.id |
| real_name | varchar(64) | 否 | null | IDX | 真实姓名 |
| gender | varchar(16) | 否 | null |  | 性别 |
| birthday | date | 否 | null |  | 生日 |
| phone | varchar(32) | 否 | null | IDX | 联系方式 |
| id_card | varchar(32) | 否 | null |  | 身份证 |
| address | text | 否 | null |  | 地址 |
| emergency_contact | varchar(64) | 否 | null |  | 紧急联系人 |
| medical_allergy | text | 否 | null |  | 过敏史 |
| history_summary | text | 否 | null |  | 既往史摘要 |
| created_at | timestamptz | 是 | now() |  | 创建时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `doctor_schedules`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| doctor_id | uuid | 是 |  | IDX | 关联 doctor_profiles.id |
| mode | varchar(20) | 是 |  | IDX | online/offline |
| weekday | smallint | 是 |  | IDX | 1-7 |
| slot_start | time | 是 |  |  | 开始时间 |
| slot_end | time | 是 |  |  | 结束时间 |
| capacity | int | 是 | 1 |  | 名额 |
| status | varchar(20) | 是 | active | IDX | active/closed |

---

### 2. 医疗业务域

#### `appointments`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 预约主键 |
| patient_id | uuid | 是 |  | IDX | 关联 patient_profiles.id |
| doctor_id | uuid | 是 |  | IDX | 关联 doctor_profiles.id |
| mode | varchar(20) | 是 |  | IDX | online/offline |
| appointment_date | date | 是 |  | IDX | 预约日期 |
| appointment_time | time | 是 |  |  | 预约时间 |
| reason | text | 否 | null |  | 主诉 |
| status | varchar(20) | 是 | pending | IDX | pending/confirmed/completed/cancelled |
| source | varchar(20) | 是 | patient |  | patient/admin/doctor |
| created_at | timestamptz | 是 | now() |  | 创建时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `medical_courses`（病程）

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 病程主键 |
| patient_id | uuid | 是 |  | IDX | 患者 |
| primary_doctor_id | uuid | 是 |  | IDX | 主治医生 |
| disease_name | varchar(128) | 是 |  | IDX | 病种/主题 |
| mode | varchar(20) | 是 |  | IDX | online/offline |
| status | varchar(20) | 是 | ongoing | IDX | ongoing/healed/paused/closed |
| start_date | date | 是 |  | IDX | 开始日期 |
| end_date | date | 否 | null |  | 结束日期 |
| initial_symptoms | text | 否 | null |  | 初始症状 |
| summary | text | 否 | null |  | 病程总结 |
| created_at | timestamptz | 是 | now() |  | 创建时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `consultations`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 诊疗记录主键 |
| course_id | uuid | 是 |  | IDX | 关联 medical_courses.id |
| appointment_id | uuid | 否 | null | IDX | 关联 appointments.id |
| patient_id | uuid | 是 |  | IDX | 冗余患者索引 |
| doctor_id | uuid | 是 |  | IDX | 冗余医生索引 |
| consultation_type | varchar(20) | 是 | followup | IDX | initial/followup |
| consultation_time | timestamptz | 是 | now() | IDX | 问诊时间 |
| chief_complaint | text | 否 | null |  | 主诉 |
| present_illness | text | 否 | null |  | 现病史 |
| past_history | text | 否 | null |  | 既往史 |
| tongue_exam_text | text | 否 | null |  | 舌诊文字 |
| pulse_exam_text | text | 否 | null |  | 脉诊文字 |
| tcm_diagnosis | text | 否 | null |  | 中医诊断 |
| syndrome | text | 否 | null |  | 证型 |
| treatment_principle | text | 否 | null |  | 治则 |
| method | text | 否 | null |  | 治法 |
| doctor_notes | text | 否 | null |  | 医嘱/备注 |
| created_at | timestamptz | 是 | now() |  | 创建时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `consultation_steps`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 步骤主键 |
| consultation_id | uuid | 是 |  | IDX | 关联 consultations.id |
| step_type | varchar(30) | 是 |  | IDX | interview/tongue/well_points/pulse/prescription |
| step_status | varchar(20) | 是 | pending | IDX | pending/in_progress/completed |
| started_at | timestamptz | 否 | null |  | 开始时间 |
| completed_at | timestamptz | 否 | null |  | 完成时间 |
| payload_json | jsonb | 否 | null | GIN | 扩展结构 |

#### `tongue_exam_images`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| consultation_id | uuid | 是 |  | IDX | 关联 consultations.id |
| uploaded_by_user_id | uuid | 是 |  | IDX | 上传人 |
| image_url | text | 是 |  |  | 图片地址 |
| shot_part | varchar(32) | 否 | null |  | 舌尖/舌中/舌根/舌下络脉等 |
| ai_analysis | jsonb | 否 | null | GIN | AI 辅助分析 |
| created_at | timestamptz | 是 | now() |  | 上传时间 |

#### `well_point_measurements`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| consultation_id | uuid | 是 |  | IDX | 关联 consultations.id |
| patient_id | uuid | 是 |  | IDX | 患者 |
| meridian_code | varchar(32) | 是 |  | IDX | 经络编码 |
| point_name | varchar(64) | 是 |  |  | 穴位名称 |
| side | varchar(8) | 否 | null |  | L/R |
| score | numeric(5,2) | 是 | 0 |  | 热感评分 0-10 |
| measured_at | timestamptz | 是 | now() | IDX | 测量时间 |

#### `patient_reports`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| course_id | uuid | 是 |  | IDX | 关联 medical_courses.id |
| consultation_id | uuid | 否 | null | IDX | 可选关联 |
| report_type | varchar(30) | 是 |  | IDX | lab/imaging/well_points/other |
| title | varchar(128) | 是 |  |  | 报告标题 |
| content_json | jsonb | 否 | null | GIN | 报告内容 |
| attachment_url | text | 否 | null |  | 附件 |
| report_time | timestamptz | 是 | now() | IDX | 报告时间 |

#### `prescriptions`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 处方主键 |
| consultation_id | uuid | 是 |  | UNIQUE | 一次诊疗一张处方（首版） |
| patient_id | uuid | 是 |  | IDX | 患者 |
| doctor_id | uuid | 是 |  | IDX | 医生 |
| diagnosis | text | 否 | null |  | 诊断 |
| method | text | 否 | null |  | 治法 |
| doses | varchar(64) | 否 | null |  | 剂数 |
| cooking_method | text | 否 | null |  | 煎煮方法 |
| precautions | text | 否 | null |  | 注意事项 |
| advice | text | 否 | null |  | 医嘱 |
| status | varchar(20) | 是 | draft | IDX | draft/issued/cancelled |
| issued_at | timestamptz | 否 | null | IDX | 开方时间 |
| created_at | timestamptz | 是 | now() |  | 创建时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `prescription_items`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| prescription_id | uuid | 是 |  | IDX | 关联 prescriptions.id |
| item_type | varchar(20) | 是 | herb |  | herb/patent_medicine |
| medicine_name | varchar(128) | 是 |  | IDX | 药名 |
| dosage_text | varchar(64) | 否 | null |  | 规格剂量 |
| unit | varchar(16) | 否 | null |  | 单位 |
| usage_text | varchar(128) | 否 | null |  | 用法 |
| sort_order | int | 是 | 0 |  | 展示顺序 |

#### `medication_plans`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| prescription_id | uuid | 是 |  | UNIQUE | 关联处方 |
| start_date | date | 否 | null | IDX | 开始日期 |
| end_date | date | 否 | null | IDX | 结束日期 |
| total_doses | int | 否 | null |  | 总剂数 |
| reminder_scheme | jsonb | 否 | null |  | 提醒配置（早中晚） |
| status | varchar(20) | 是 | active | IDX | active/completed/paused |

#### `medication_logs`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| plan_id | uuid | 是 |  | IDX | 关联 medication_plans.id |
| patient_id | uuid | 是 |  | IDX | 患者 |
| taken_at | timestamptz | 否 | null | IDX | 实际服药时间 |
| status | varchar(20) | 是 | pending | IDX | pending/taken/skipped |
| feedback | text | 否 | null |  | 服药反馈 |

#### `delivery_orders`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 配送订单主键 |
| order_no | varchar(32) | 是 |  | UNIQUE | 订单号 |
| prescription_id | uuid | 否 | null | IDX | 关联处方 |
| patient_id | uuid | 是 |  | IDX | 患者 |
| order_type | varchar(20) | 是 | pharmacy | IDX | pharmacy/drugstore |
| status | varchar(20) | 是 | pending | IDX | pending/processing/completed/shipped/received |
| shipping_address | text | 否 | null |  | 地址 |
| receiver_name | varchar(64) | 否 | null |  | 收件人 |
| receiver_phone | varchar(32) | 否 | null |  | 联系电话 |
| courier | varchar(64) | 否 | null |  | 快递公司 |
| tracking_no | varchar(64) | 否 | null | IDX | 运单号 |
| estimated_delivery_date | date | 否 | null |  | 预计送达 |
| actual_delivery_at | timestamptz | 否 | null |  | 实际送达 |
| created_at | timestamptz | 是 | now() |  | 创建时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `delivery_order_events`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| order_id | uuid | 是 |  | IDX | 关联 delivery_orders.id |
| event_status | varchar(20) | 是 |  | IDX | 同订单状态 |
| event_time | timestamptz | 是 | now() | IDX | 状态时间 |
| note | text | 否 | null |  | 状态说明 |
| operator_user_id | uuid | 否 | null | IDX | 操作人 |

#### `chat_conversations`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 会话主键 |
| course_id | uuid | 是 |  | IDX | 对应病程 |
| patient_id | uuid | 是 |  | IDX | 患者 |
| doctor_id | uuid | 是 |  | IDX | 医生 |
| status | varchar(20) | 是 | active | IDX | active/closed |
| last_message_at | timestamptz | 否 | null | IDX | 最后消息时间 |
| created_at | timestamptz | 是 | now() |  | 创建时间 |

#### `chat_messages`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 消息主键 |
| conversation_id | uuid | 是 |  | IDX | 会话 |
| sender_user_id | uuid | 是 |  | IDX | 发送者 |
| sender_role | varchar(20) | 是 |  | IDX | patient/doctor/system |
| message_type | varchar(20) | 是 | text |  | text/image/voice/system |
| content | text | 否 | null |  | 文本内容 |
| attachment_url | text | 否 | null |  | 附件 |
| sent_at | timestamptz | 是 | now() | IDX | 发送时间 |
| read_at | timestamptz | 否 | null | IDX | 已读时间 |

---

### 3. 内容学习域（传承）

#### `course_categories`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| parent_id | uuid | 否 | null | IDX | 父分类 |
| category_name | varchar(64) | 是 |  | UNIQUE | 分类名 |
| sort_order | int | 是 | 0 |  | 排序 |
| status | varchar(20) | 是 | active | IDX | 状态 |

#### `courses`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 课程主键 |
| category_id | uuid | 否 | null | IDX | 分类 |
| course_type | varchar(20) | 是 | premium | IDX | premium/open/mooc/resource |
| title | varchar(256) | 是 |  | IDX | 标题 |
| cover_url | text | 否 | null |  | 封面 |
| teacher_name | varchar(64) | 否 | null |  | 讲师 |
| price_points | int | 是 | 0 |  | 积分/价格 |
| status | varchar(20) | 是 | published | IDX | draft/published/offline |
| intro | text | 否 | null |  | 介绍 |
| created_at | timestamptz | 是 | now() |  | 创建时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `course_sections`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| course_id | uuid | 是 |  | IDX | 课程 |
| section_title | varchar(256) | 是 |  |  | 章节名 |
| sort_order | int | 是 | 0 |  | 排序 |

#### `course_lessons`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| section_id | uuid | 是 |  | IDX | 章节 |
| lesson_title | varchar(256) | 是 |  |  | 课时名 |
| video_url | text | 否 | null |  | 视频地址 |
| is_preview | boolean | 是 | false |  | 是否试看 |
| duration_sec | int | 否 | null |  | 时长 |
| sort_order | int | 是 | 0 |  | 排序 |

#### `course_enrollments`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| user_id | uuid | 是 |  | IDX | 学员 |
| course_id | uuid | 是 |  | IDX/UQ(user_id,course_id) | 课程 |
| enrolled_at | timestamptz | 是 | now() |  | 报名时间 |
| status | varchar(20) | 是 | active | IDX | active/completed/refunded |

#### `learning_progress`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| user_id | uuid | 是 |  | IDX | 学员 |
| lesson_id | uuid | 是 |  | IDX/UQ(user_id,lesson_id) | 课时 |
| progress_percent | numeric(5,2) | 是 | 0 |  | 进度 |
| last_position_sec | int | 否 | null |  | 播放位置 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `favorites`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| user_id | uuid | 是 |  | IDX | 用户 |
| target_type | varchar(20) | 是 |  | IDX | course/activity/article |
| target_id | uuid | 是 |  | IDX/UQ(user_id,target_type,target_id) | 目标对象 |
| created_at | timestamptz | 是 | now() |  | 收藏时间 |

#### `activities`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| title | varchar(256) | 是 |  | IDX | 活动标题 |
| category | varchar(32) | 否 | null | IDX | 竞技/培训/热点等 |
| start_at | timestamptz | 否 | null | IDX | 开始时间 |
| end_at | timestamptz | 否 | null | IDX | 结束时间 |
| status | varchar(20) | 是 | published | IDX | published/closed |
| intro | text | 否 | null |  | 活动说明 |

#### `activity_registrations`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| activity_id | uuid | 是 |  | IDX | 活动 |
| user_id | uuid | 是 |  | IDX/UQ(activity_id,user_id) | 报名用户 |
| status | varchar(20) | 是 | registered | IDX | registered/cancelled/checked_in |
| created_at | timestamptz | 是 | now() |  | 报名时间 |

---

### 4. 积分商城域

#### `points_accounts`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| user_id | uuid | 是 |  | UNIQUE | 用户 |
| balance | bigint | 是 | 0 |  | 当前博豆 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `points_ledger`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| account_id | uuid | 是 |  | IDX | 账户 |
| biz_type | varchar(30) | 是 |  | IDX | task_reward/order_spend/manual_adjust |
| delta | bigint | 是 |  |  | 正负变动值 |
| balance_after | bigint | 是 |  |  | 变更后余额 |
| ref_type | varchar(30) | 否 | null |  | 关联类型 |
| ref_id | uuid | 否 | null |  | 关联对象 |
| created_at | timestamptz | 是 | now() | IDX | 流水时间 |

#### `mall_products`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 商品主键 |
| product_name | varchar(128) | 是 |  | IDX | 商品名 |
| category | varchar(32) | 否 | null | IDX | 分类 |
| points_price | bigint | 是 | 0 |  | 博豆价格 |
| stock | int | 是 | 0 |  | 库存 |
| cover_url | text | 否 | null |  | 封面 |
| status | varchar(20) | 是 | on_sale | IDX | on_sale/off_sale |
| created_at | timestamptz | 是 | now() |  | 创建时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `mall_orders`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 订单主键 |
| order_no | varchar(32) | 是 |  | UNIQUE | 订单号 |
| user_id | uuid | 是 |  | IDX | 下单用户 |
| total_points | bigint | 是 | 0 |  | 总博豆 |
| status | varchar(20) | 是 | pending | IDX | pending/paid/shipped/completed/cancelled |
| shipping_address | text | 否 | null |  | 收货地址 |
| created_at | timestamptz | 是 | now() | IDX | 下单时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `mall_order_items`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| order_id | uuid | 是 |  | IDX | 关联订单 |
| product_id | uuid | 是 |  | IDX | 商品 |
| quantity | int | 是 | 1 |  | 数量 |
| points_price | bigint | 是 | 0 |  | 下单时单价 |
| subtotal_points | bigint | 是 | 0 |  | 小计 |

---

### 5. 平台消息与运营域

#### `site_messages`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 站内消息主键 |
| title | varchar(256) | 是 |  | IDX | 标题 |
| content | text | 是 |  |  | 内容 |
| target_scope | varchar(20) | 是 | all | IDX | all/role/user |
| target_role | varchar(20) | 否 | null | IDX | patient/doctor/admin |
| target_user_id | uuid | 否 | null | IDX | 单用户投递 |
| status | varchar(20) | 是 | published | IDX | draft/published/revoked |
| published_at | timestamptz | 否 | null | IDX | 发布时间 |

#### `user_message_reads`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| user_id | uuid | 是 |  | IDX/UQ(user_id,message_id) | 用户 |
| message_id | uuid | 是 |  | IDX | 消息 |
| read_at | timestamptz | 否 | null | IDX | 已读时间 |

#### `feedbacks`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 主键 |
| user_id | uuid | 是 |  | IDX | 提交人 |
| source_module | varchar(32) | 否 | null | IDX | huanzhe/yisheng/chuancheng/guanli |
| content | text | 是 |  |  | 反馈内容 |
| contact | varchar(64) | 否 | null |  | 联系方式 |
| status | varchar(20) | 是 | open | IDX | open/processing/closed |
| created_at | timestamptz | 是 | now() | IDX | 提交时间 |

#### `import_jobs`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 导入任务主键 |
| job_type | varchar(32) | 是 |  | IDX | patients/records/courses/products |
| file_url | text | 否 | null |  | 文件地址 |
| status | varchar(20) | 是 | pending | IDX | pending/running/succeeded/failed |
| summary | jsonb | 否 | null |  | 导入统计 |
| created_by_user_id | uuid | 是 |  | IDX | 创建人 |
| created_at | timestamptz | 是 | now() | IDX | 创建时间 |
| updated_at | timestamptz | 是 | now() |  | 更新时间 |

#### `audit_logs`

| 字段 | 类型 | 必填 | 默认值 | 索引 | 说明 |
|---|---|---|---|---|---|
| id | uuid | 是 | gen_random_uuid() | PK | 审计日志主键 |
| actor_user_id | uuid | 否 | null | IDX | 操作人 |
| action | varchar(64) | 是 |  | IDX | 操作码 |
| target_type | varchar(32) | 否 | null | IDX | 目标对象类型 |
| target_id | uuid | 否 | null | IDX | 目标 ID |
| payload_json | jsonb | 否 | null | GIN | 变更内容 |
| created_at | timestamptz | 是 | now() | IDX | 操作时间 |

## 核心关系图（文字版）

1. `users` 1:N `user_roles`
2. `users` 1:1 `doctor_profiles` / `patient_profiles`
3. `patient_profiles` 1:N `medical_courses`
4. `doctor_profiles` 1:N `medical_courses`（主治）
5. `medical_courses` 1:N `consultations`
6. `consultations` 1:1 `prescriptions`，1:N `consultation_steps`
7. `prescriptions` 1:N `prescription_items`，1:1 `medication_plans`
8. `medication_plans` 1:N `medication_logs`
9. `consultations` 1:N `tongue_exam_images` / `well_point_measurements`
10. `medical_courses` 1:N `patient_reports`
11. `medical_courses` 1:1 `chat_conversations`，`chat_conversations` 1:N `chat_messages`
12. `prescriptions` 1:N `delivery_orders`（允许拆单）
13. `users` 1:N `course_enrollments` / `learning_progress` / `favorites`
14. `users` 1:1 `points_accounts`，`points_accounts` 1:N `points_ledger`

## 接口设计（首版清单）

以下为后端 API 设计确认范围，具体字段将在 `api_docs/` 输出标准化文档。

### A. 用户与权限

1. `GET /v1/me`：获取当前用户与角色
2. `PUT /v1/me/profile`：更新基础资料
3. `POST /v1/admin/users/{id}/roles`：管理员分配角色

### B. 医患预约与接诊

1. `GET /v1/doctors`：医生列表（线上/线下过滤）
2. `GET /v1/doctors/{id}/schedules`：医生排班
3. `POST /v1/patient/appointments`：患者创建预约
4. `GET /v1/patient/appointments`：患者预约列表
5. `PATCH /v1/patient/appointments/{id}/cancel`：患者取消预约
6. `GET /v1/doctor/appointments`：医生待接诊列表
7. `PATCH /v1/doctor/appointments/{id}/status`：医生确认/完成预约

### C. 病程与诊疗记录

1. `POST /v1/doctor/courses`：医生创建病程
2. `GET /v1/patient/courses`：患者病程列表
3. `GET /v1/doctor/courses`：医生病程列表
4. `GET /v1/courses/{id}`：病程详情
5. `POST /v1/doctor/consultations`：新增诊疗记录
6. `GET /v1/courses/{id}/consultations`：病程诊疗记录列表
7. `GET /v1/consultations/{id}`：诊疗详情

### D. 舌诊、井穴、报告

1. `POST /v1/patient/consultations/{id}/tongue-images`：上传舌象
2. `GET /v1/consultations/{id}/tongue-images`：查询舌象
3. `POST /v1/patient/consultations/{id}/well-points`：提交井穴数据
4. `GET /v1/consultations/{id}/well-points`：井穴数据明细
5. `POST /v1/reports`：上传检查报告
6. `GET /v1/courses/{id}/reports`：报告列表

### E. 处方、用药、配送

1. `POST /v1/doctor/consultations/{id}/prescription`：医生开方
2. `GET /v1/patient/prescriptions`：患者处方列表
3. `GET /v1/prescriptions/{id}`：处方详情
4. `POST /v1/patient/prescriptions/{id}/accept`：患者确认处方
5. `POST /v1/patient/medication-logs`：患者服药打卡
6. `GET /v1/patient/medication-plans`：患者用药计划
7. `POST /v1/operator/delivery-orders`：生成配送单
8. `PATCH /v1/operator/delivery-orders/{id}/status`：更新配送状态
9. `GET /v1/patient/delivery-orders`：患者查看配送进度
10. `GET /v1/admin/delivery-orders`：后台订单总览

### F. 医患沟通

1. `GET /v1/chat/conversations`：会话列表（按角色）
2. `POST /v1/chat/conversations`：创建会话
3. `GET /v1/chat/conversations/{id}/messages`：消息列表
4. `POST /v1/chat/conversations/{id}/messages`：发送消息
5. `POST /v1/chat/messages/{id}/read`：消息已读

### G. 运营后台

1. `GET /v1/admin/dashboard/statistics`：后台统计总览
2. `GET /v1/admin/doctors` / `PATCH /v1/admin/doctors/{id}`
3. `GET /v1/admin/patients` / `GET /v1/admin/patients/{id}`
4. `GET /v1/admin/records` / `GET /v1/admin/records/{id}`
5. `GET /v1/admin/clinics` / `POST /v1/admin/clinics`
6. `GET /v1/admin/subscriptions` / `PATCH /v1/admin/subscriptions/{id}`
7. `POST /v1/admin/import-jobs` / `GET /v1/admin/import-jobs/{id}`

### H. 学习内容与活动

1. `GET /v1/courses`：课程列表（精品/公开/慕课/资源库）
2. `GET /v1/courses/{id}`：课程详情
3. `POST /v1/courses/{id}/enroll`：报名课程
4. `POST /v1/lessons/{id}/progress`：更新学习进度
5. `GET /v1/me/learning-progress`：我的学习进度
6. `GET /v1/activities`：活动列表
7. `POST /v1/activities/{id}/register`：活动报名
8. `GET /v1/me/favorites` / `POST /v1/me/favorites` / `DELETE /v1/me/favorites/{id}`

### I. 积分商城与通知

1. `GET /v1/me/points`：积分余额
2. `GET /v1/me/points/ledger`：积分流水
3. `GET /v1/mall/products`：商品列表
4. `POST /v1/mall/orders`：积分下单
5. `GET /v1/me/mall/orders`：我的商城订单
6. `GET /v1/messages`：站内消息列表
7. `POST /v1/messages/{id}/read`：标记已读
8. `POST /v1/feedbacks`：提交反馈

## 业务流程（关键链路）

### 1. 线上问诊流程

1. 患者创建线上预约
2. 医生确认并开始接诊
3. 生成诊疗记录，按步骤推进：问诊 -> 舌诊 -> 井穴 -> 开方
4. 患者确认处方，生成配送单
5. 患者服药打卡与医患沟通
6. 复诊进入同一病程，时间轴持续累积

### 2. 线下问诊流程

1. 患者创建线下预约
2. 医生门诊接诊并记录四诊信息
3. 开具处方（可门诊取药或配送）
4. 按病程归档至患者时间轴

### 3. 后台运营流程

1. 管理员查看统计看板
2. 维护医生、患者、诊所、订阅
3. 处理药房/药店订单状态流转
4. 执行批量导入并留存审计日志

## 错误处理与边界情况

1. 权限错误：非本人患者、非主治医生、无管理员角色统一返回 403
2. 资源不存在：统一返回 404，并记录资源类型与 ID
3. 状态流转非法：如已取消预约再次完成，返回 409
4. 并发冲突：
   - 积分扣减采用乐观锁或行级锁
   - 库存扣减采用事务 + `FOR UPDATE`
5. 幂等处理：
   - 预约创建、下单、状态更新接口支持幂等键
6. 数据完整性：
   - 处方删除采用软删除或作废，不物理删除历史
   - 诊疗与消息历史不可篡改，修改走修订日志
7. 文件上传安全：
   - 舌象和报告仅支持白名单类型
   - 对象存储链接使用短时签名

## 开发顺序（确认后执行）

1. migration：先建用户、医疗核心表，再建内容与积分表
2. entity：严格脚本生成，不手写
3. repo：按单表原则实现
4. service：实现病程、问诊、处方、订单、积分编排
5. web-server：按模块开放 API，补齐 OpenAPI
6. 自测：`cargo check` + 迁移 + Swagger + 核心接口 smoke test

## 已确认范围冻结

按你的最新确认，范围冻结如下：

1. 严格按现有原型实现，不新增超出原型的新模块
2. 角色固定为 `patient/doctor/admin/operator`
3. 病程默认单主治医生模型（不做多医生协作扩展）
4. 处方按“一次诊疗一张处方（1:1）”实现
5. 商城按纯积分兑换流程实现，不接入现金支付
6. 传承内容按原型中的课程、活动、收藏、学习进度实现，不扩展题库考试系统
7. 义诊（`yizhen`）不纳入本期开发


## 13. 增量实现（2026-04-06）

新增迁移：`m0005_add_admin_learning_points`，补齐以下域模型：

1. 管理扩展：`clinics`、`doctor_subscriptions`、`import_jobs`
2. 学习活动收藏：`learning_courses`、`lesson_progress`、`activities`、`activity_registrations`、`favorites`
3. 积分商城消息反馈：`point_accounts`、`point_ledger`、`mall_products`、`mall_orders`、`mall_order_items`、`user_messages`、`feedbacks`

对应 API 已在 `v1` 路由开放（8.5~10.8）。
