# 最终验收 URL 清单（可直接点验）

更新时间：2026-04-07
基准地址：`http://localhost:43127`

## 自动检查结果

- 角色路由总数（`yisheng/huanzhe/guanli`）：`76`
- 路由组件映射缺失：`0`
- 页面文件缺失：`0`

## 一、医生端（`yisheng`）

- 登录：`/yisheng/login`
- 首页：`/yisheng/index`
- 患者请求：`/yisheng/patient-requests`
- 患者档案：`/yisheng/patient-detail`
- 患者信息录入：`/yisheng/patient-info`
- 患者时间轴：`/yisheng/patient-timeline`
- 医患沟通：`/yisheng/patient-chat`
- 视频问诊：`/yisheng/video-consultation`
- 舌诊：`/yisheng/tongue-diagnosis`
- 脉诊：`/yisheng/pulse-diagnosis`
- 脉法模板：`/yisheng/pulse-diagnosis-template`
- 12井穴：`/yisheng/well-points`
- 综合诊断：`/yisheng/diagnosis`
- 完成诊断：`/yisheng/complete-diagnosis`
- 处方：`/yisheng/prescription`
- 订阅管理：`/yisheng/subscription-management`
- 挂号付费：`/yisheng/registration-payment`

## 二、患者端（`huanzhe`）

- 登录：`/huanzhe/login`
- 首页：`/huanzhe/index`
- 医生列表：`/huanzhe/doctors-list`
- 线下预约：`/huanzhe/appointment-offline`
- 问诊申请：`/huanzhe/consultation-apply`
- 排队：`/huanzhe/waiting-queue`
- 我的预约：`/huanzhe/my-appointments`
- 处方列表：`/huanzhe/my-prescriptions`
- 用药配送：`/huanzhe/medication-delivery`
- 患者沟通：`/huanzhe/patient-chat`
- 个人时间线：`/huanzhe/personal-timeline`
- 视频问诊：`/huanzhe/video-consultation-patient`
- 查看处方：`/huanzhe/view-prescription`
- 意见反馈：`/huanzhe/feedback`
- 客服：`/huanzhe/customer-service`
- 挂号支付：`/huanzhe/registration-payment`

## 三、管理端（`guanli`）

- 登录：`/guanli/admin-login`
- 首页：`/guanli/index`
- 医生管理：`/guanli/admin-doctors`
- 医生详情：`/guanli/admin-doctor-detail`
- 患者管理：`/guanli/admin-patients`
- 患者详情：`/guanli/admin-patient-detail`
- 病历管理：`/guanli/admin-records`
- 病历详情：`/guanli/admin-record-detail`
- 诊所管理：`/guanli/admin-clinics`
- 订阅管理：`/guanli/admin-subscriptions`
- 批量导入：`/guanli/admin-batch-import`
- 药房订单：`/guanli/admin-pharmacy-orders`
- 药店订单：`/guanli/admin-drugstore-orders`

## 四、说明

- 义诊相关页面（`free-clinic*` / `*free-clinic*`）按需求排除，不在本验收清单。
- 启动建议：双击 `START_ZYFY.cmd`，默认会打开医生端登录页。
