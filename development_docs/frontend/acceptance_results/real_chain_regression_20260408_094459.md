# ZYFY 真链路回归记录（患者->医生->管理）

- 回归时间: 2026-04-08 09:44:59
- 回归范围: requirements/zyfy_projects（排除义诊）
- 回归结论: PASS

## 一、患者链路

1. `/huanzhe/doctors-list` 选择医生 -> `申请问诊`
2. `/huanzhe/consultation-apply` 提交申请 -> `下一步：进入沟通`
3. `/huanzhe/patient-chat` 发送消息 -> `下一步：查看处方`
4. `/huanzhe/view-prescription` 接受处方 -> `下一步：查看配送`
5. `/huanzhe/medication-delivery` 查看订单详情 -> `下一步：提交反馈`
6. `/huanzhe/feedback` 提交反馈

验证依据:
- patient_flow_interaction_check_20260408_093040.md

## 二、医生链路

1. `/yisheng/patient-requests` 选择预约并更新状态 -> `进入问诊单`
2. `/yisheng/diagnosis` 选择病程与诊疗记录
3. `/yisheng/prescription` 提交处方 -> `下一步：进入沟通 / 复诊随访`
4. `/yisheng/patient-chat` 持续沟通
5. `/yisheng/follow-up` 创建复诊记录

验证依据:
- doctor_flow_interaction_check_20260408_093329.md
- doctor_home_alignment_20260408_093826.md

## 三、管理链路

1. `/guanli/admin-doctors` 筛选/排序/分页 -> 医生详情
2. `/guanli/admin-patients` 筛选/排序/分页 -> 患者详情
3. `/guanli/admin-records` 筛选/排序/分页 -> 病案详情
4. `/guanli/admin-batch-import` 创建导入任务并查看状态
5. `/guanli/admin-pharmacy-orders`/`/guanli/admin-drugstore-orders` 推进订单状态链路

验证依据:
- admin_list_alignment_20260408_094227.md
- admin_status_copy_alignment_20260408_094424.md

## 四、全局范围检查

- 原型业务页面覆盖率: 143/143
- 非原型调试路由: 已清理
- 菜单入口路由可达性: PASS（menu_route_smoke_20260408_093730.md）

## 五、构建验证

- `pnpm -C frontend/apps/web build` -> PASS
