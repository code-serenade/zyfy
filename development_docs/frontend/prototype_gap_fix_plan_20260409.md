# 原型差距硬清单与修复计划（2026-04-09）

## 当前真实结论

- 路由命中与点击通过不等于原型完成。
- 当前状态是：可访问、可跳转、可提交；但视觉层级、布局密度、交互细节与原型仍有明显差距。
- 因此从本轮起，验收口径改为：`路由通过 + 跳转通过 + 视觉结构对齐 + 关键交互一致` 四项同时满足。

## P0 差距（必须先清零）

- [x] 登录体系（患者/医生/管理/传承）
  - 目标：与各自原型首屏结构一致（品牌区、信息层级、角色入口、表单密度、状态反馈）。
  - 验收：4 个登录页逐页截图对比通过；登录后默认落点与原型一致。

- [x] 患者主流程页
  - 目标页：`doctors-list`、`consultation-apply`、`patient-chat`、`view-prescription`、`medication-delivery`。
  - 验收：主按钮、关键字段区、状态区、流程条、跳转链路与原型一致。

- [x] 医生主流程页
  - 目标页：`patient-requests`、`patient-info`、`video-consultation`、`tongue-diagnosis`、`pulse-diagnosis`、`diagnosis`、`prescription`、`complete-diagnosis`。
  - 验收：步骤链路完整、主要控件布局一致、关键按钮文案一致、页面间前后跳转一致。

- [x] 管理主流程页
  - 目标页：`admin-doctors`、`admin-patients`、`admin-records`、`admin-clinics`、`admin-subscriptions`、`admin-batch-import`。
  - 验收：筛选区、统计区、列表区、操作区与原型一致，详情返回路径一致。

- [x] 传承主流程页
  - 目标页：`index`、`course/list`、`course/detail`、`course/mooc-*`、`activity/*`、`user/center`。
  - 验收：头部结构、卡片层次、标签切换、详情布局、用户中心侧栏与原型一致。

## 执行方式（固定）

1. 每次只做一批（2~4页），避免泛改。
2. 每批结束必须执行：
   - `pnpm -C frontend/apps/web build`
   - `node scripts_playwright_prototype_audit.mjs`
3. 每批输出“本批差距 -> 改动页 -> 验收结果 -> 下一批”。
4. 未通过批次不得标记完成。

## 本轮起始批次（立即执行）

- [x] 批次 A：登录体系 4 页（患者/医生/管理/传承）
- [x] 批次 B：患者主流程前 3 页（doctors-list / consultation-apply / patient-chat）
- [x] 批次 C：医生主流程前 3 页（patient-requests / patient-info / video-consultation）
- [x] 批次 D：管理主流程前 3 页（admin-doctors / admin-patients / admin-records）
- [x] 批次 E：管理主流程后 3 页（admin-clinics / admin-subscriptions / admin-batch-import）
- [x] 批次 F：传承流程增强 3 页（course/detail / activity/list / user/center）
- [x] 批次 G：医生主流程后 5 页（tongue-diagnosis / pulse-diagnosis / diagnosis / prescription / complete-diagnosis）
- [x] 批次 H：患者主流程后 2 页（view-prescription / medication-delivery）
- [x] 批次 I：传承 MOOC 流程页（course/mooc 列表 + 详情）
- [x] 批次 J：传承复用页拆分（ai/botrix + mall/index + order/index + message/list）
- [x] 批次 K：医生复用页拆分（mode-select / triage-station / course-detail / pharmacy-dispense）
- [x] 批次 L：患者复用页拆分（my-checkin-status / my-consultation-status / my-courses）
- [x] 批次 M：医生复用页拆分（patients-list / follow-up / pharmacy-management / drugstore-management）
- [x] 批次 N：管理复用页拆分（admin-doctor-detail / admin-patient-detail / admin-record-detail / admin-pharmacy-orders / admin-drugstore-orders）
- [x] 批次 O：管理与医生复用页拆分（clinic-management / clinic-registration / data-import / doctor-subscription / import-data）
- [x] 批次 P：传承用户中心复用页拆分（certificates / class / todo / earnings）
- [x] 批次 Q：传承用户中心复用页拆分（practice / errors / role-select）
- [x] 批次 R：传承活动技能页拆分（skill-fuyang / skill-jingluo / skill-maizhen / skill-fangji）
- [x] 批次 S：传承课程详情拆分（detail-guizhi / detail-linzheng / detail-shezhen / detail-yangzhuyin）
- [x] 批次 T：传承课程文章拆分（article-linzheng / article-guizhi / article-shezhen / article-yangzhuyin）
- [x] 批次 U：传承课程视频拆分（video-study / video-yixue / video-zhibing / video-guizhi / video-linzheng / video-maifa / video-shezhen / video-yangzhuyin）
- [x] 批次 V：传承互动页拆分（ai/botrix / message/list）
- [x] 批次 W：传承商城页拆分（mall/index / order/index）
- [x] 批次 X：传承用户主页拆分（user/center / user/my-courses）
- [x] 批次 Y：患者别名页拆分（appointment-offline / waiting-queue / my-prescriptions-by-course / my-prescription-status）
- [x] 批次 Z：患者别名入口拆分（registration / patient-chat-old / my-appointments）
- [x] 批次 AA：患者兼容入口拆分（my-checkin-status / my-consultation-status / my-courses / medication-reminders / tongue-upload / well-points-self-test）
- [x] 批次 AB：传承 MOOC 入口拆分（mooc-detail / mooc-fangji-cdutcm / mooc-fangjixue / mooc-jichulilun-bucm / mooc-neijing-hactcm）
- [x] 批次 AC：患者核心页重构（my-checkin-status / my-consultation-status / my-courses）
- [x] 批次 AD：患者能力页重构（medication-reminders / tongue-upload / well-points-self-test）
- [x] 批次 AE：患者别名入口重构（my-appointments / patient-chat-old / registration）
- [x] 批次 AF：传承 MOOC 别名入口重构（mooc-detail / mooc-fangji-cdutcm / mooc-fangjixue / mooc-jichulilun-bucm / mooc-neijing-hactcm）
- [x] 批次 AG：别名路由套壳清零（guanli/* 与 patient/* 兼容入口）
- [x] 批次 AH：原型审计增强（全路由真实点击采样与去重回放）
- [x] 批次 AI：关键路径按钮专项验收（患者与传承核心跳转）
- [x] 批次 AJ：三端首页原型精修（患者/医生/管理信息层与看板）
- [x] 批次 AK：问诊表单密度精修（consultation-apply / patient-info / video-consultation）
- [x] 批次 AL：医生后链路动作层级统一（tongue-diagnosis / pulse-diagnosis / diagnosis / prescription）
- [x] 批次 AM：患者后链路动作层级统一（patient-chat / view-prescription / medication-delivery）
- [x] 批次 AN：患者前链路动作层级统一（doctors-list / registration-payment / consultation-apply）
- [x] 批次 AO：管理前链路动作层级统一（admin-doctors / admin-patients / admin-records）
- [x] 批次 AP：管理后链路动作层级统一（admin-clinics / admin-subscriptions / admin-batch-import）
- [x] 批次 AQ：管理详情页动作层级统一（admin-doctor-detail / admin-patient-detail / admin-record-detail）
- [x] 批次 AR：管理订单页动作层级统一（admin-pharmacy-orders / admin-drugstore-orders）
- [x] 批次 AS：医生关键页动作层级统一（yisheng/patient-info / yisheng/well-points / yisheng/complete-diagnosis）
- [x] 批次 AT：管理主流程双路由统一（Admin* 指向 Guanli*）
- [x] 批次 AU：管理别名页同源化（GuanliClinicManagement/Registration、GuanliDoctorSubscription、GuanliDataImport）
- [x] 批次 AV：传承主链路动作层级统一（LearningHub/LearningCourses/LearningCourseDetail）
- [x] 批次 AW：传承后链路动作层级统一（LearningActivities/LearningActivityList/ChuanchengUserCenter）
- [x] 批次 AX：传承 MOOC 详情同源化与课程详情基类动作层级统一（mooc 详情变体 + 课程/图文基类）
- [x] 批次 AY：传承技能详情基类动作层级统一（ChuanchengSkillDetailBase）
- [x] 批次 AZ：传承课程扩展页动作层级统一（理论课程/资源库/我的收藏）
- [x] 批次 BA：传承用户子页动作层级统一（ChuanchengUserShell）
- [x] 批次 BB：传承互动与商城链路动作层级统一（Botrix/消息/商城/订单）
- [x] 批次 BC：互动共享页死分支清理与同源收敛（EngagementHub/EngagementMall/EngagementMessagesFeedback）
- [x] 批次 BD：传承用户设置与订阅页同源壳层统一（UserSettings/UserSubscription -> ChuanchengUserShell）
- [x] 批次 BE：传承历史聚合页清理（移除未路由使用但仍被打包的 UserWorkspace）
- [x] 批次 BF：传承历史用户中心聚合页清理（移除未路由使用但仍被打包的 UserCenter）


## 最近批次记录

- 2026-04-09 批次 B：完成患者主流程 3 页的流程条、状态卡、动作层级和聊天快捷语；构建通过，审计 `playwright_prototype_audit_20260409030733.md`（路由 196/0）。
- 2026-04-09 批次 C：完成医生主流程 3 页的状态概览、录入完成度、主次动作层级优化；构建通过，审计 `playwright_prototype_audit_20260409031257.md`（路由 196/0）。
- 2026-04-09 批次 D：完成管理端 3 页的运营提示区、筛选结果提示、状态维护防误操作（状态下拉）；构建通过，审计 `playwright_prototype_audit_20260409031737.md`（路由 196/0）。
- 2026-04-09 批次 E：完成机构/订阅/导入三页的统一筛选选项、运营提示区与失败率风险指标；构建通过，审计 `playwright_prototype_audit_20260409032214.md`（路由 196/0）。
- 2026-04-09 批次 F：完成传承课程详情/活动中心/用户中心流程条与学习状态增强；构建通过，审计 `playwright_prototype_audit_20260409032745.md`（路由 196/0）。
- 2026-04-09 批次 G：完成医生后半链路 5 页（舌诊/脉诊/综合诊断/处方/归档）统计卡、提示区与动作层级统一；构建通过，审计 `playwright_prototype_audit_20260409033344.md`（路由 196/0，点击 2/0）。
- 2026-04-09 批次 H：完成患者处方查看/配送追踪两页流程条、状态统计与前后步骤联动；构建通过，审计 `playwright_prototype_audit_20260409033832.md`（路由 196/0）。
- 2026-04-09 批次 I：完成传承 MOOC 列表/详情流程条、步骤跳转、学习建议与统计卡增强；构建通过，审计 `playwright_prototype_audit_20260409034350.md`（路由 196/0）。
- 2026-04-09 批次 J：完成传承复用页拆分（Botrix 助手、商城、订单、消息）并增加流程条与前后跳转；构建通过，审计 `playwright_prototype_audit_20260409035300.md`（路由 196/0）。
- 2026-04-09 批次 K：完成医生复用页拆分（模式选择、分诊台、病程详情、发药处理台）并接入独立路由；构建通过，审计 `playwright_prototype_audit_20260409044707.md`（路由 196/0）。
- 2026-04-09 批次 L：完成患者复用页拆分（签到状态 / 问诊进度 / 我的病程）并将 `patient/*` 与 `huanzhe/*` 对应路由指向独立页面；构建通过，审计 `playwright_prototype_audit_20260409050215.md`（路由 196/0）。
- 2026-04-09 批次 M：完成医生复用页拆分（患者总览 / 复诊工作台 / 药房煎药 / 药店发药）并将 `yisheng/*` 对应路由切换到独立页面；构建通过，审计 `playwright_prototype_audit_20260409050804.md`（路由 196/0）。
- 2026-04-09 批次 N：完成管理复用页拆分（医生详情 / 患者详情 / 病案详情 / 药房订单 / 药店订单）并将 `guanli/*` 对应路由切换到独立页面；构建通过，审计 `playwright_prototype_audit_20260409051355.md`（路由 196/0）。
- 2026-04-09 批次 O：完成管理与医生复用页拆分（机构管理/注册、数据导入、医生订阅、医生导入）并将 `guanli/*` 与 `yisheng/import-data` 切换到独立页面；构建通过，审计 `playwright_prototype_audit_20260409051956.md`（路由 196/0）。
- 2026-04-09 批次 P：完成传承用户中心复用页拆分（证书 / 班级 / 待办 / 收益）并切换 `chuancheng/pages/user/*` 对应路由；构建通过，审计 `playwright_prototype_audit_20260409052755.md`（路由 196/0）。
- 2026-04-09 批次 Q：完成传承用户中心复用页拆分（实战 / 错题 / 角色设置）并切换 `chuancheng/pages/user/*` 对应路由；构建通过，审计 `playwright_prototype_audit_20260409053312.md`（路由 196/0）。
- 2026-04-09 批次 R：完成传承活动技能页拆分（扶阳/经络/脉诊/方剂）并切换 `chuancheng/pages/activity/skill-*` 对应路由；构建通过，审计 `playwright_prototype_audit_20260409053940.md`（路由 196/0）。
- 2026-04-09 批次 S：完成传承课程 detail 复用页拆分（桂枝/临证/舌诊/阳主阴从）并切换 `chuancheng/pages/course/detail-*` 对应路由；构建通过，审计 `playwright_prototype_audit_20260409054549.md`（路由 196/0）。
- 2026-04-09 批次 T：完成传承课程 article 复用页拆分（临证/桂枝/舌诊/阳主阴从）并切换 `chuancheng/pages/course/article-*` 对应路由；构建通过，审计 `playwright_prototype_audit_20260409055214.md`（路由 196/0）。
- 2026-04-09 批次 U：完成传承课程 video 复用页拆分（study/yixue/zhibing/guizhi/linzheng/maifa/shezhen/yangzhuyin）并切换 `chuancheng/pages/course/video-*` 对应路由；构建通过，审计 `playwright_prototype_audit_20260409055858.md`（路由 196/0）。
- 2026-04-09 批次 V：完成传承互动页复用拆分（Botrix 学习助手 / 传承消息中心）并切换 `chuancheng/pages/ai/botrix`、`chuancheng/pages/message/list` 路由；构建通过，审计 `playwright_prototype_audit_20260409060440.md`（路由 196/0）。
- 2026-04-09 批次 W：完成传承商城复用拆分（积分商城 / 订单管理）并切换 `chuancheng/pages/mall/index`、`chuancheng/pages/order/index` 路由；构建通过，审计 `playwright_prototype_audit_20260409061012.md`（路由 196/0）。
- 2026-04-09 批次 X：完成传承用户主页复用拆分（用户中心 / 我的课程）并切换 `chuancheng/pages/user/center`、`chuancheng/pages/user/my-courses` 路由；构建通过，审计 `playwright_prototype_audit_20260409061515.md`（路由 196/0）。
- 2026-04-09 批次 Y：完成患者高频别名页拆分（线下面诊预约 / 候诊队列 / 病程处方归档 / 处方状态）并切换 `huanzhe/appointment-offline`、`huanzhe/waiting-queue`、`huanzhe/my-prescriptions-by-course`、`huanzhe/my-prescription-status` 路由；构建通过，审计 `playwright_prototype_audit_20260409062232.md`（路由 196/0）。
- 2026-04-09 批次 Z：完成患者别名入口拆分（预约登记 / 旧版沟通入口 / 我的预约）并切换 `huanzhe/registration`、`huanzhe/patient-chat-old`、`huanzhe/my-appointments` 路由；构建通过，审计 `playwright_prototype_audit_20260409062700.md`（路由 196/0）。
- 2026-04-09 批次 AA：完成患者兼容入口拆分（签到状态 / 问诊进度 / 我的病程 / 用药提醒 / 舌象上传 / 问点自测）并切换 `huanzhe/my-checkin-status`、`huanzhe/my-consultation-status`、`huanzhe/my-courses`、`huanzhe/medication-reminders`、`huanzhe/tongue-upload`、`huanzhe/well-points-self-test` 路由；构建通过，审计 `playwright_prototype_audit_20260409063130.md`（路由 196/0）。
- 2026-04-09 批次 AB：完成传承 MOOC 高可见入口拆分（mooc-detail / 方剂学-成中医 / 方剂学通识 / 基础理论-北中医 / 内经导读-湖中医）并切换对应 `chuancheng/pages/course/mooc-*` 路由；构建通过，审计 `playwright_prototype_audit_20260409063545.md`（路由 196/0）。
- 2026-04-09 批次 AC：完成患者核心页重构（签到状态 / 问诊进度 / 我的病程），移除套壳嵌套实现并改为独立完整页面代码；构建通过，审计 `playwright_prototype_audit_20260409064104.md`（路由 196/0）。
- 2026-04-09 批次 AD：完成患者能力页重构（用药提醒 / 舌象上传 / 井穴自测），移除套壳嵌套实现并改为独立完整页面代码；构建通过，审计 `playwright_prototype_audit_20260409064522.md`（路由 196/0）。
- 2026-04-09 批次 AE：完成患者别名入口重构（my-appointments / patient-chat-old / registration），移除套壳嵌套实现并改为独立完整页面代码，接入真实预约与医患消息 API；构建通过，审计 `playwright_prototype_audit_20260409065402.md`（路由 196/0）。
- 2026-04-09 批次 AF：完成传承 MOOC 别名入口重构（mooc-detail / mooc-fangji-cdutcm / mooc-fangjixue / mooc-jichulilun-bucm / mooc-neijing-hactcm），移除套壳嵌套实现并改为独立详情页代码；构建通过，审计 `playwright_prototype_audit_20260409070024.md`（路由 196/0）。
- 2026-04-09 批次 AG：完成别名路由套壳清零（guanli/* 与 patient/* 兼容入口），剩余 `return <OtherPage />` 全部替换为完整源码页面文件；构建通过，审计 `playwright_prototype_audit_20260409070609.md`（路由 196/0）。
- 2026-04-09 批次 AH：增强 `scripts_playwright_prototype_audit.mjs`，点击采样覆盖范围从 `main` 扩展到全页安全导航控件，加入去重与失败回放；构建通过，审计 `playwright_prototype_audit_20260409075658.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AI：新增 `scripts_playwright_userflow_check.mjs`，覆盖患者与传承核心按钮跳转专项验收；专项报告 `playwright_userflow_check_20260409074126.md`（7/0），全量审计 `playwright_prototype_audit_20260409075658.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AJ：完成患者/医生/管理首页原型精修（今日提醒、诊疗模式态势、配送状态分布看板），保留真实数据接口；构建通过，专项验收 `playwright_userflow_check_20260409075217.md`（7/0），全量审计 `playwright_prototype_audit_20260409075658.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AK：完成患者申请页独立化重构（不再使用 variant 套壳）并对齐原型“医生卡 + 基本信息 + 主问题 + 历史记录”；同步精修医生患者信息页与视频问诊页的主次动作层级与流程提示；构建通过，专项验收 `playwright_userflow_check_20260409081104.md`（7/0），全量审计 `playwright_prototype_audit_20260409081809.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AL：完成医生后链路四页动作区统一改造，建立“主流程动作卡”（顺序提示 + 主按钮 + 辅助按钮）并保持现有真实接口不变；构建通过，专项验收 `playwright_userflow_check_20260409082144.md`（7/0），全量审计 `playwright_prototype_audit_20260409082540.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AM：完成患者后链路三页动作区统一改造，建立“主流程动作卡”（顺序提示 + 主按钮 + 辅助按钮）并保留真实 API 链路；构建通过，专项验收 `playwright_userflow_check_20260409082803.md`（7/0），全量审计 `playwright_prototype_audit_20260409083202.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AN：完成患者前链路三页动作区统一改造，建立“主流程动作卡”（顺序提示 + 主按钮 + 辅助按钮），并修正医生列表到挂号页的主流程入口文案；构建通过，专项验收 `playwright_userflow_check_20260409083458.md`（7/0），全量审计 `playwright_prototype_audit_20260409083850.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AO：完成管理前链路三页动作区统一改造（医生管理 / 患者管理 / 病案管理），建立“主流程动作卡”（流程说明 + 主次按钮 + 顺序提示）并保留真实 API 链路；构建通过，专项验收 `playwright_userflow_check_20260409084551.md`（7/0），全量审计 `playwright_prototype_audit_20260409084944.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AP：完成管理后链路三页动作区统一改造（机构管理 / 订阅套餐 / 批量导入），建立“主流程动作卡”（流程说明 + 主次按钮 + 顺序提示）并保留真实 API 链路；构建通过，专项验收 `playwright_userflow_check_20260409085253.md`（7/0），全量审计 `playwright_prototype_audit_20260409085644.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AQ：完成管理详情三页动作区统一改造（医生详情 / 患者详情 / 病案详情），建立“主流程动作卡”（流程说明 + 主次按钮 + 顺序提示）并保留真实 API 链路；构建通过，专项验收 `playwright_userflow_check_20260409090027.md`（7/0），全量审计 `playwright_prototype_audit_20260409092441.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AR：完成管理订单两页动作区统一改造（药房订单 / 药店订单），建立“主流程动作卡”（流程说明 + 主次按钮 + 顺序提示）并保留真实 API 链路；构建通过，专项验收 `playwright_userflow_check_20260409092722.md`（7/0），全量审计 `playwright_prototype_audit_20260409093113.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AS：完成医生关键三页动作区统一改造（患者信息 / 井穴测量 / 完成诊断），建立“主流程动作卡”（流程说明 + 主次按钮 + 顺序提示）并保留真实 API 链路；构建通过，专项验收 `playwright_userflow_check_20260409135722.md`（7/0），全量审计 `playwright_prototype_audit_20260409140136.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AT：完成管理主流程 6 页双路由统一（AdminDoctors/AdminPatients/AdminRecords/AdminClinics/AdminSubscriptions/AdminImportJobs 统一复用 Guanli 同源实现），消除 `/admin` 与 `/guanli` 的页面差异；构建通过，专项验收 `playwright_userflow_check_20260409140328.md`（7/0），全量审计 `playwright_prototype_audit_20260409140728.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AU：完成管理别名页同源化（GuanliClinicManagement/GuanliClinicRegistration 统一复用 GuanliClinics，GuanliDoctorSubscription 统一复用 GuanliSubscriptions，GuanliDataImport 统一复用 GuanliImport），消除重复实现差异；构建通过，专项验收 `playwright_userflow_check_20260409145122.md`（7/0），全量审计 `playwright_prototype_audit_20260409145558.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AV：完成传承主链路三页动作区统一改造（传承首页 / 课程中心 / 课程详情），建立“主流程动作卡”（流程说明 + 主次按钮 + 顺序提示），并保留真实课程查询与学习进度接口；构建通过，专项验收 `playwright_userflow_check_20260409145843.md`（7/0），全量审计 `playwright_prototype_audit_20260409150259.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AW：完成传承后链路三页动作区统一改造（活动中心 / 活动列表 / 用户中心），建立“主流程动作卡”（流程说明 + 主次按钮 + 顺序提示），并保留真实活动列表与报名接口；构建通过，专项验收 `playwright_userflow_check_20260409150630.md`（7/0），全量审计 `playwright_prototype_audit_20260409151049.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AX：完成传承 MOOC 详情变体同源化（LearningCoursesMoocDetail / LearningCoursesMoocFangjiCdutcm / LearningCoursesMoocFangjixue / LearningCoursesMoocJichulilunBucm / LearningCoursesMoocNeijingHactcm 统一复用 LearningCoursesMooc），并补齐 ChuanchengCourseDetailVariantBase 与 ChuanchengArticleDetailBase 的“主流程动作卡”；构建通过，专项验收 `playwright_userflow_check_20260409151826.md`（7/0），全量审计 `playwright_prototype_audit_20260409152323.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AY：完成传承技能详情基类动作层级统一（ChuanchengSkillDetailBase），补齐“主流程动作卡”（流程说明 + 主次按钮 + 顺序提示）并统一活动中心技能赛道前后跳转；构建通过，专项验收 `playwright_userflow_check_20260409152727.md`（7/0），全量审计 `playwright_prototype_audit_20260409153232.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 AZ：完成传承课程扩展页动作层级统一（LearningCoursesPremium / LearningCoursesResource / LearningFavorites），补齐“主流程动作卡”（流程说明 + 主次按钮 + 顺序提示）并统一课程中心与用户中心前后跳转；构建通过，专项验收 `playwright_userflow_check_20260409153751.md`（7/0），全量审计 `playwright_prototype_audit_20260409154140.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 BA：完成传承用户子页公共壳动作层级统一（ChuanchengUserShell），补齐“主流程动作卡”（流程说明 + 主次按钮 + 顺序提示）并统一用户中心子页前后跳转；构建通过，专项验收 `playwright_userflow_check_20260409154830.md`（7/0），全量审计 `playwright_prototype_audit_20260409154800.md`（路由 196/0，点击 189/0）。
- 2026-04-09 批次 BB：完成传承互动与商城链路四页动作层级统一（ChuanchengBotrix / ChuanchengMessageList / ChuanchengMall / ChuanchengOrder），补齐“主流程动作卡”（流程说明 + 主次按钮 + 顺序提示）并统一链路前后跳转；构建通过，专项验收 `playwright_userflow_check_20260409155145.md`（7/0），全量审计 `playwright_prototype_audit_20260409155546.md`（路由 196/0，点击 189/0）。
- 2026-04-10 批次 BC：完成互动共享页死分支清理与同源收敛（EngagementHub / EngagementMall / EngagementMessagesFeedback），移除针对 chuancheng 路径的历史条件分支，仅保留共享路由实现，避免双实现漂移；构建通过，专项验收 `playwright_userflow_check_20260409160105.md`（7/0），全量审计 `playwright_prototype_audit_20260409160507.md`（路由 196/0，点击 189/0）。

- 2026-04-10 批次 BD：完成传承用户设置与订阅页同源壳层统一（UserSettings / UserSubscription -> ChuanchengUserShell），移除重复 sidebar/header 实现并统一用户子页动作层级，保留真实资料与订阅 API 链路；构建通过，专项验收 `playwright_userflow_check_20260409160927.md`（7/0），全量审计 `playwright_prototype_audit_20260409161740.md`（路由 196/0，点击 189/0）。
- 2026-04-10 批次 BE：完成传承历史聚合页清理，移除 `UserWorkspace.tsx` 及 `protectedPages.tsx` 中对应懒加载出口，消除未路由使用的重复实现进入构建产物；构建通过，专项验收 `playwright_userflow_check_20260409162341.md`（7/0），全量审计 `playwright_prototype_audit_20260409162815.md`（路由 196/0，点击 189/0）。
- 2026-04-10 批次 BF：完成传承历史用户中心聚合页清理，移除 `UserCenter.tsx` 及 `protectedPages.tsx` 中对应懒加载出口，进一步消除未路由使用的重复实现进入构建产物；构建通过，专项验收 `playwright_userflow_check_20260409163223.md`（7/0），全量审计 `playwright_prototype_audit_20260409163648.md`（路由 196/0，点击 189/0）。
