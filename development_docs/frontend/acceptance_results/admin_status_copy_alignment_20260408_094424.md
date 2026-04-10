# ZYFY 管理端状态文案与流转对齐

- 核对时间: 2026-04-08 09:44:24
- 范围: 批量导入、药房订单、药店订单
- 结论: PASS

## 对齐内容

1. 批量导入页 `/guanli/admin-batch-import`
- 导入类型改为下拉（患者数据/处方数据）。
- 文件名输入改为业务文案占位。
- 任务状态文案改为阶段语义：已创建、执行中、导入完成、导入失败。

2. 药房订单页 `/guanli/admin-pharmacy-orders`
- 补齐状态推进按钮：待处理->处理中->已完成->配送中->已签收。
- 保留原有订单详情弹窗与筛选统计。

3. 药店订单页 `/guanli/admin-drugstore-orders`
- 同步补齐完整状态推进按钮链路。
- 保留原有订单详情弹窗与筛选统计。

## 修改文件

- frontend/apps/web/src/pages/protected/admin/GuanliImport.tsx
- frontend/apps/web/src/pages/protected/AdminPharmacyOrders.tsx
- frontend/apps/web/src/pages/protected/AdminDrugstoreOrders.tsx

## 构建验证

- `pnpm -C frontend/apps/web build` -> PASS
