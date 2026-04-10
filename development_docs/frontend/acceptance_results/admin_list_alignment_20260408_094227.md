# ZYFY 管理端列表行为对齐

- 核对时间: 2026-04-08 09:42:27
- 范围: `/guanli/admin-doctors` `/guanli/admin-patients` `/guanli/admin-records`
- 结论: PASS

## 对齐内容

1. 医生列表
- 新增状态筛选、排序（姓名/状态/专长）、分页（上一页/下一页）。
- 保留详情跳转：`/guanli/admin-doctor-detail/:doctorId`。

2. 患者列表
- 新增状态筛选、排序（姓名/状态/创建时间）、分页。
- 针对后端返回字段不稳定（status/created_at 可缺失）做兼容读取。
- 保留详情跳转：`/guanli/admin-patient-detail/:patientId`。

3. 病案列表
- 新增状态筛选、排序（更新时间/开始时间/就诊次数）、分页。
- 保留详情跳转：`/guanli/admin-record-detail/:courseId`。

## 修改文件

- frontend/apps/web/src/pages/protected/admin/GuanliDoctors.tsx
- frontend/apps/web/src/pages/protected/admin/GuanliPatients.tsx
- frontend/apps/web/src/pages/protected/admin/GuanliRecords.tsx

## 构建验证

- `pnpm -C frontend/apps/web build` -> PASS
