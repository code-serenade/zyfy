# 原型外路由清理确认单

更新时间：2026-04-07
范围：`yisheng/*`、`huanzhe/*`、`guanli/*`
基准：`requirements/zyfy_projects/*/*.html`（排除义诊）

## 核对结论

- `yisheng/*`：未发现原型外路由
- `huanzhe/*`：未发现原型外路由
- `guanli/*`：发现 3 条参数化详情别名（非原型文件名直映射）

## 候选清理项（需确认）

1. `/guanli/admin-doctor-detail/:doctorId`
2. `/guanli/admin-patient-detail/:patientId`
3. `/guanli/admin-record-detail/:courseId`

## 风险说明

- 这 3 条是详情页深链接兼容路由。若删除，而页面内跳转仍使用带参数形式，可能导致详情打不开。
- 原型本身使用的是无参数页面名形式（`admin-doctor-detail.html` 等），因此“严格按原型”可删除；但需先确认页面内跳转已全部改为无参数形式或 query 形式。

## 建议

- 先保留，待确认详情页跳转策略后再统一删除，避免回归。
