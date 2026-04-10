# ZYFY 患者主链路交互核对

- 核对时间: 2026-04-08 09:30:40
- 核对范围: 患者核心链路（不含义诊）
- 核对结论: PASS（本轮修正后）

## 链路与结果

1. 医生列表 `/huanzhe/doctors-list`
- 按钮: `申请问诊`
- 结果: 跳转 `/huanzhe/consultation-apply`
- 本轮修复: 点击时写入 `patientWorkflow.doctorId`，问诊页可自动带出所选医生。

2. 在线问诊申请 `/huanzhe/consultation-apply`
- 按钮: `提交申请`
- 状态: 未选医生禁用，提交成功提示 `问诊申请已提交`
- 按钮: `下一步：进入沟通`
- 状态: 未生成预约ID禁用，生成后可跳转 `/huanzhe/patient-chat`
- 本轮修复: `mode` 改为下拉（线上/线下），日期/时间改为标准输入控件，减少错误输入。

3. 医患沟通 `/huanzhe/patient-chat`
- 按钮: `下一步：查看处方`
- 状态: 需先选中会话
- 结果: 跳转 `/huanzhe/view-prescription`

4. 诊疗处方 `/huanzhe/view-prescription`
- 按钮: `接受处方`
- 结果: 提示 `已接受处方并提交配送`
- 按钮: `下一步：查看配送`
- 状态: 需存在处方ID
- 结果: 跳转 `/huanzhe/medication-delivery`
- 本轮修复: `delivery_type` 改为下拉（院内药房配送/合作药店配送），避免自由输入。

5. 药品配送追踪 `/huanzhe/medication-delivery`
- 按钮: `下一步：提交反馈`
- 状态: 需选中订单详情
- 结果: 跳转 `/huanzhe/feedback`

6. 意见反馈 `/huanzhe/feedback`
- 按钮: `提交反馈`
- 状态: 内容为空禁用
- 结果: 成功提示 `反馈已提交，感谢你的建议`

## 本轮改动文件

- frontend/apps/web/src/pages/protected/patient/HuanzheDoctorsList.tsx
- frontend/apps/web/src/pages/protected/patient/HuanzheConsultationApply.tsx
- frontend/apps/web/src/pages/protected/patient/HuanzheViewPrescription.tsx

## 构建验证

- `pnpm -C frontend/apps/web build` -> PASS
