# 原型覆盖审计（仅 `requirements/zyfy_projects`）

## 范围
- 已纳入：`huanzhe`、`yisheng`、`guanli`、`chuancheng`
- 排除：`yizhen`（用户明确不开发）
- 说明：原型目录中存在大量演示/临时/说明页面，本审计聚焦业务原型主链。

## 统计概览
- 患者端原型 HTML：30
- 医生端原型 HTML：44
- 管理端原型 HTML：19
- 传承端原型 HTML：68
- Web 已配置业务路由：38（不含通用 `/`, `guide`, `about`, `login`, `register`, `logout`）

## 覆盖结论
- 管理端（`guanli`）核心页面已基本覆盖：看板、医生、患者、病案、诊所、订阅、批量导入、药房订单、药店订单。
- 患者端（`huanzhe`）与医生端（`yisheng`）主流程已覆盖，但多个原型独立页仍未拆为独立路由（当前多以聚合页承载）。
- 传承端（`chuancheng`）当前覆盖课程/活动/收藏/商城/消息反馈核心链路，原型中的大量静态内容页尚未逐页落地。

## 已覆盖（核心）
- 患者：预约、处方与配送、聊天、病程报告
- 医生：预约处理、病程管理、问诊与处方
- 管理：看板、医生/患者/病案、诊所、订阅、导入、订单
- 传承：课程、活动、收藏、积分商城、消息反馈

## 待补（仅原型内）

### 患者端优先补齐
- `my-profile.html`
- `my-appointments.html`
- `my-consultation-status.html`
- `my-checkin-status.html`
- `my-courses.html`
- `medication-reminders.html`
- `tongue-upload.html`
- `well-points-self-test.html`

### 医生端补齐状态
- 已补齐：`patients-list.html`、`patient-detail.html`、`diagnosis.html`、`follow-up.html`、`prescription.html`、`pharmacy-management.html`、`drugstore-management.html`

### 传承端优先补齐
- `pages/message/*`（若与现有消息页存在结构差异）
- `pages/course/*` 中未覆盖的明细页
- `pages/activity/*` 中未覆盖的明细页

## 不纳入
- `yizhen` 全量页面
- 各目录中的 `tmpclaude-*`、说明文档、调试/测试页面
- 义诊相关 `free-clinic-*` 页面

## 执行规则（后续）
- 仅补原型内缺口，不再新增原型外页面。
- 已有页面如与原型不一致，优先做“结构与交互对齐”，不做产品扩展。

## 原型命名路由别名（新增）
- `huanzhe/*`：已接入到患者端对应功能页（appointments/prescriptions/chat/profile/tongue/well-points/feedback）。
- `yisheng/*`：已接入到医生端对应功能页（patients-list/patient-detail/diagnosis/follow-up/prescription/pharmacy/drugstore/chat）。
- `guanli/*`：已接入到管理端对应功能页（dashboard/doctors/patients/records/clinics/subscriptions/import/orders）。

说明：别名路由用于对齐原型命名入口，不新增原型外业务能力。

## chuancheng 路由覆盖
- 已完成 `requirements/zyfy_projects/chuancheng` 68 个 HTML 原型页面的路由别名映射（含 `pages/auth/login|register` 公共路由）。
- 明细见：`development_docs/frontend/chuancheng_route_coverage.md`。

## 总体路由覆盖结论
- 在排除义诊(`free-clinic*`)与临时目录后，`huanzhe/yisheng/guanli/chuancheng` 的原型 HTML 已完成 100% 文件名入口路由覆盖。
- 统计明细见：`development_docs/frontend/prototype_route_coverage_overall.md`。
