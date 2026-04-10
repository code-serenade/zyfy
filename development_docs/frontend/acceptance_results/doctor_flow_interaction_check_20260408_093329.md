# ZYFY 医生主链路交互核对（阶段）

- 核对时间: 2026-04-08 09:33:29
- 范围: 患者请求 -> 诊断 -> 处方 -> 沟通/随访
- 结论: PASS（本轮修复项）

## 本轮修复

1. 患者请求页 `/yisheng/patient-requests`
- `status` 由自由输入改为下拉选项（待处理/已确认/已完成/已取消）。
- 查询增加 `enabled: Boolean(auth_user_id.trim())`，避免空用户发起无效请求。

2. 处方页 `/yisheng/prescription`
- 病程切换时自动清空诊疗记录，防止跨病程误用旧 consultation。
- 诊疗记录下拉在未选病程时禁用。
- 药名输入占位改为中文 `药品名称`。
- 新增链路按钮：`下一步：进入沟通`、`下一步：复诊随访`。

## 变更文件

- frontend/apps/web/src/pages/protected/doctor/YishengPatientRequests.tsx
- frontend/apps/web/src/pages/protected/doctor/YishengPrescription.tsx

## 构建验证

- `pnpm -C frontend/apps/web build` -> PASS
