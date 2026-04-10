# ZYFY 医生首页原型对齐

- 核对时间: 2026-04-08 09:38:26
- 页面: `/yisheng/index`
- 结论: PASS（本轮对齐）

## 对齐项

1. 新增“今日待办”区块（待确认预约优先展示）。
2. 核心功能卡片扩充为原型同类结构（含完整诊疗流程、视频问诊、舌诊、井穴、药房/药店、意见建议）。
3. 统计概览调整为原型语义（在诊患者/待复诊/今日接诊/总患者数）。
4. 维持真实数据驱动：来自预约与病程接口，不使用静态假数据。

## 变更文件

- frontend/apps/web/src/pages/protected/doctor/YishengHome.tsx

## 构建验证

- `pnpm -C frontend/apps/web build` -> PASS
