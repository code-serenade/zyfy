# 扶阳系统统一 API 文档 V1

## 文档范围

- 本文档对应：`chuancheng + guanli + huanzhe + yisheng` 统一系统
- 不包含：`yizhen` 义诊模块
- 鉴权：需要登录的接口统一使用 Bearer JWT
- 通用响应结构：

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

- 通用错误码：
  - `0` 成功
  - `40001` 参数错误
  - `40101` 未登录/Token 无效
  - `40301` 无权限
  - `40401` 资源不存在
  - `40901` 状态冲突
  - `50000` 服务异常

## 1. 账户与角色

### 1.1 获取当前用户
- 路由：`GET /v1/me`
- JWT：是
- 响应 data：
  - `user_id` string
  - `display_name` string
  - `roles` string[]

### 1.2 更新个人资料
- 路由：`PUT /v1/me/profile`
- JWT：是
- 请求：
  - `display_name` string
  - `avatar_url` string
  - `phone` string

## 2. 医生与排班

### 2.1 医生列表
- 路由：`GET /v1/doctors`
- JWT：否
- 查询参数：
  - `mode` online/offline（可选）
  - `status` online/offline/active（可选）
  - `keyword` string（可选）

### 2.2 医生排班
- 路由：`GET /v1/doctors/{doctor_id}/schedules`
- JWT：否
- 响应 data：
  - `doctor_id`
  - `schedules[]`：`weekday`, `mode`, `slot_start`, `slot_end`, `capacity`

## 3. 预约

### 3.1 患者创建预约
- 路由：`POST /v1/patient/appointments`
- JWT：是（patient）
- 请求：
  - `doctor_id` uuid
  - `mode` online/offline
  - `appointment_date` yyyy-mm-dd
  - `appointment_time` HH:mm
  - `reason` string

### 3.2 患者预约列表
- 路由：`GET /v1/patient/appointments`
- JWT：是（patient）
- 查询：`status`（可选）

### 3.3 患者取消预约
- 路由：`PATCH /v1/patient/appointments/{id}/cancel`
- JWT：是（patient）

### 3.4 医生预约列表
- 路由：`GET /v1/doctor/appointments`
- JWT：是（doctor）
- 查询：`status`, `date_from`, `date_to`

### 3.5 更新预约状态
- 路由：`PATCH /v1/doctor/appointments/{id}/status`
- JWT：是（doctor）
- 请求：
  - `status` confirmed/completed/cancelled

## 4. 病程与诊疗

### 4.1 创建病程
- 路由：`POST /v1/doctor/courses`
- JWT：是（doctor）
- 请求：
  - `patient_id` uuid
  - `disease_name` string
  - `mode` online/offline
  - `initial_symptoms` string

### 4.2 病程列表（患者）
- 路由：`GET /v1/patient/courses`
- JWT：是（patient）

### 4.3 病程列表（医生）
- 路由：`GET /v1/doctor/courses`
- JWT：是（doctor）
- 查询：`status`, `keyword`

### 4.4 病程详情
- 路由：`GET /v1/courses/{id}`
- JWT：是（patient/doctor/admin）

### 4.5 新增诊疗记录
- 路由：`POST /v1/doctor/consultations`
- JWT：是（doctor）
- 请求核心字段：
  - `course_id`, `appointment_id`(可选), `consultation_type`
  - `chief_complaint`, `present_illness`, `past_history`
  - `tongue_exam_text`, `pulse_exam_text`
  - `tcm_diagnosis`, `syndrome`, `treatment_principle`, `method`, `doctor_notes`

### 4.6 病程诊疗记录列表
- 路由：`GET /v1/courses/{id}/consultations`
- JWT：是

### 4.7 诊疗详情
- 路由：`GET /v1/consultations/{id}`
- JWT：是

## 5. 舌诊、井穴、报告

### 5.1 上传舌象
- 路由：`POST /v1/patient/consultations/{id}/tongue-images`
- JWT：是（patient）
- 请求：
  - `image_url`
  - `shot_part`

### 5.2 舌象列表
- 路由：`GET /v1/consultations/{id}/tongue-images`
- JWT：是

### 5.3 提交井穴数据
- 路由：`POST /v1/patient/consultations/{id}/well-points`
- JWT：是（patient）
- 请求：
  - `measurements[]`
  - 每项：`meridian_code`, `point_name`, `side`, `score`

### 5.4 井穴数据列表
- 路由：`GET /v1/consultations/{id}/well-points`
- JWT：是

### 5.5 上传检查报告
- 路由：`POST /v1/reports`
- JWT：是（doctor/patient）
- 请求：
  - `course_id`
  - `consultation_id`（可选）
  - `report_type`
  - `title`
  - `content_json`
  - `attachment_url`（可选）

### 5.6 报告列表
- 路由：`GET /v1/courses/{id}/reports`
- JWT：是

## 6. 处方、用药、配送

### 6.1 医生开方
- 路由：`POST /v1/doctor/consultations/{id}/prescription`
- JWT：是（doctor）
- 请求：
  - `diagnosis`, `method`, `doses`, `cooking_method`, `precautions`, `advice`
  - `items[]`: `item_type`, `medicine_name`, `dosage_text`, `unit`, `usage_text`, `sort_order`

### 6.2 处方列表（患者）
- 路由：`GET /v1/patient/prescriptions`
- JWT：是（patient）

### 6.3 处方详情
- 路由：`GET /v1/prescriptions/{id}`
- JWT：是

### 6.4 患者确认处方
- 路由：`POST /v1/patient/prescriptions/{id}/accept`
- JWT：是（patient）
- 请求：
  - `delivery_type` pharmacy/drugstore/pickup
  - `shipping_address`, `receiver_name`, `receiver_phone`（配送时必填）

### 6.5 用药打卡
- 路由：`POST /v1/patient/medication-logs`
- JWT：是（patient）
- 请求：
  - `plan_id`
  - `taken_at`
  - `status` taken/skipped
  - `feedback`

### 6.6 用药计划列表
- 路由：`GET /v1/patient/medication-plans`
- JWT：是（patient）

### 6.7 创建配送单
- 路由：`POST /v1/operator/delivery-orders`
- JWT：是（operator/admin）

### 6.8 更新配送状态
- 路由：`PATCH /v1/operator/delivery-orders/{id}/status`
- JWT：是（operator/admin）
- 请求：
  - `status` pending/processing/completed/shipped/received
  - `note`
  - `courier`, `tracking_no`（发货时可填）

### 6.9 患者配送列表
- 路由：`GET /v1/patient/delivery-orders`
- JWT：是（patient）

### 6.10 后台配送总览
- 路由：`GET /v1/admin/delivery-orders`
- JWT：是（admin/operator）
- 查询：`order_type`, `status`, `keyword`, `date_from`, `date_to`

## 7. 医患沟通

### 7.1 会话列表
- 路由：`GET /v1/chat/conversations`
- JWT：是

### 7.2 创建会话
- 路由：`POST /v1/chat/conversations`
- JWT：是（patient/doctor）
- 请求：`course_id`, `patient_id`, `doctor_id`

### 7.3 消息列表
- 路由：`GET /v1/chat/conversations/{id}/messages`
- JWT：是
- 查询：`cursor`, `page_size`

### 7.4 发送消息
- 路由：`POST /v1/chat/conversations/{id}/messages`
- JWT：是
- 请求：`message_type`, `content`, `attachment_url`（可选）

### 7.5 消息已读
- 路由：`POST /v1/chat/messages/{id}/read`
- JWT：是

## 8. 管理后台

### 8.1 统计看板
- 路由：`GET /v1/admin/dashboard/statistics`
- JWT：是（admin）
- 返回：患者总数、活跃病程、医生在线数、订单状态分布等

### 8.2 医生管理
- `GET /v1/admin/doctors`
- `GET /v1/admin/doctors/{id}`
- `PATCH /v1/admin/doctors/{id}`
- 医生返回字段补充：`experience_years`（从业年限）、`intro`（医生简介）、`phone`（联系方式）

### 8.3 患者管理
- `GET /v1/admin/patients`
- `GET /v1/admin/patients/{id}`

### 8.4 病案管理
- `GET /v1/admin/records`
- `GET /v1/admin/records/{id}`

### 8.5 诊所管理
- `GET /v1/admin/clinics`
- `POST /v1/admin/clinics`
- `PATCH /v1/admin/clinics/{id}`

### 8.6 订阅管理
- `GET /v1/admin/subscriptions`
- `PATCH /v1/admin/subscriptions/{id}`

### 8.7 配送订单管理
- `GET /v1/admin/delivery-orders`
- 查询参数：`order_type`（`pharmacy/drugstore`）、`status`、`keyword`、`date_from`、`date_to`
- 管理页状态更新复用运营接口：`PATCH /v1/operator/delivery-orders/{order_id}/status`

### 8.8 批量导入
- `POST /v1/admin/import-jobs`
- `GET /v1/admin/import-jobs/{id}`

## 9. 课程、活动、收藏

### 9.1 课程列表
- 路由：`GET /v1/courses`
- 查询：`course_type`, `category_id`, `keyword`, `page`, `page_size`

### 9.2 课程详情
- 路由：`GET /v1/learning/courses/{id}`
- 兼容说明：`/v1/courses/{id}` 已被病程详情占用（医疗模块），学习课程详情使用 `/v1/learning/courses/{id}`

### 9.3 课程报名
- 路由：`POST /v1/courses/{id}/enroll`
- JWT：是

### 9.4 更新学习进度
- 路由：`POST /v1/lessons/{id}/progress`
- JWT：是
- 请求：`progress_percent`, `last_position_sec`

### 9.5 我的学习进度
- 路由：`GET /v1/me/learning-progress`
- JWT：是

### 9.6 活动列表
- 路由：`GET /v1/activities`

### 9.7 活动报名
- 路由：`POST /v1/activities/{id}/register`
- JWT：是

### 9.8 收藏
- `GET /v1/me/favorites`
- `POST /v1/me/favorites`
- `DELETE /v1/me/favorites/{id}`

## 10. 积分商城、消息、反馈

### 10.1 我的积分余额
- 路由：`GET /v1/me/points`
- JWT：是

### 10.2 积分流水
- 路由：`GET /v1/me/points/ledger`
- JWT：是

### 10.3 商城商品列表
- 路由：`GET /v1/mall/products`
- 查询：`category`, `sort`, `page`, `page_size`

### 10.4 积分下单
- 路由：`POST /v1/mall/orders`
- JWT：是
- 请求：
  - `items[]`: `product_id`, `quantity`
  - `shipping_address`（实物时必填）

### 10.5 我的商城订单
- 路由：`GET /v1/me/mall/orders`
- JWT：是

### 10.6 站内消息列表
- 路由：`GET /v1/messages`
- JWT：是

### 10.7 消息已读
- 路由：`POST /v1/messages/{id}/read`
- JWT：是

### 10.8 提交反馈
- 路由：`POST /v1/feedbacks`
- JWT：是
- 请求：`source_module`, `content`, `contact`

## 字段命名与返回约定

1. 时间统一 ISO8601（UTC 存储）
2. 主键统一 UUID 字符串
3. 列表接口统一支持 `page/page_size` 或 `cursor/page_size`
4. 枚举字段返回 code 值，同时尽量附带 `*_label` 供前端直出
5. 所有写接口返回最新资源摘要，减少前端二次查询


## 11. 前端联调请求示例（8.5~10.8）

### 11.1 新增诊所

`POST /v1/admin/clinics`

```json
{
  "auth_user_id": "admin-user-001",
  "name": "成都扶阳一诊所",
  "contact_phone": "028-12345678",
  "address": "成都市高新区天府大道 100 号",
  "status": "active"
}
```

响应 `data`：

```json
{
  "clinic_id": "b5ec9a68-7855-4f76-a10f-369bcf45531c",
  "name": "成都扶阳一诊所",
  "contact_phone": "028-12345678",
  "address": "成都市高新区天府大道 100 号",
  "status": "active",
  "created_at": "2026-04-07 01:12:23.120011 +00:00:00",
  "updated_at": "2026-04-07 01:12:23.120011 +00:00:00"
}
```

### 11.2 更新学习进度

`POST /v1/lessons/{id}/progress`

```json
{
  "auth_user_id": "test-user-001",
  "progress_percent": 45,
  "last_position_sec": 986
}
```

### 11.3 积分下单

`POST /v1/mall/orders`

```json
{
  "auth_user_id": "test-user-001",
  "shipping_address": "成都市武侯区 XX 路 XX 号",
  "items": [
    { "product_id": "11111111-2222-3333-4444-555555555555", "quantity": 1 },
    { "product_id": "66666666-7777-8888-9999-aaaaaaaaaaaa", "quantity": 2 }
  ]
}
```

成功响应 `data`：

```json
{
  "order_id": "6cb087df-4217-4d8f-9103-6f36f20578bf",
  "order_no": "MO1743990671123123456",
  "status": "pending",
  "total_points": 800,
  "shipping_address": "成都市武侯区 XX 路 XX 号",
  "created_at": "2026-04-07 01:14:31.523456 +00:00:00",
  "updated_at": "2026-04-07 01:14:31.523456 +00:00:00",
  "items": [
    {
      "product_id": "11111111-2222-3333-4444-555555555555",
      "product_name": "扶阳课程兑换券",
      "points_cost": 200,
      "quantity": 1,
      "subtotal_points": 200
    }
  ]
}
```

### 11.4 消息已读

`POST /v1/messages/{id}/read`

```json
{
  "auth_user_id": "test-user-001"
}
```

### 11.5 提交反馈

`POST /v1/feedbacks`

```json
{
  "auth_user_id": "test-user-001",
  "source_module": "patient",
  "content": "处方页建议增加按医生筛选。",
  "contact": "13800000000"
}
```

错误响应示例：

```json
{
  "code": 4031,
  "message": "admin role required"
}
```

