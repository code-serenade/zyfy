# 原型对齐 TODO v3（持续提质）

- 更新时间: 2026-04-10 00:40
- 范围: requirements/zyfy_projects（排除义诊）
- 说明: v2 主链路已打通，v3 聚焦“入口体验 + 视觉密度 + 交互顺滑度”

## P0 入口体验

- [x] P0.1 统一入口 `/login` 改为纯角色分流，不直接混合账号表单
- [x] P0.2 四角色登录页首屏密度对齐原型（品牌区、提示区、状态反馈）
- [x] P0.3 登录后默认落点与角色一致性复核（患者/医生/管理/传承）

## P1 关键页面提质

- [x] P1.1 传承主流程 5 页统一步骤链路（1/5 -> 5/5）
- [x] P1.2 传承课程与用户中心卡片密度/层级细节对齐
- [x] P1.3 医生端问诊链路按钮层级与文案进一步对齐原型
- [x] P1.4 医生端后半链路（舌诊/脉诊/综合诊断/处方/归档）信息层和动作层级对齐
- [x] P1.5 患者后链路（处方查看/配送追踪）流程条、统计卡、前后跳转对齐
- [x] P1.6 传承 MOOC（列表/详情）流程条、统计卡、前后跳转与学习建议对齐
- [x] P1.7 传承复用页拆分（botrix/mall/order/message）并完成独立原型布局
- [x] P1.8 医生复用页拆分（mode-select/triage-station/course-detail/pharmacy-dispense）
- [x] P1.9 患者复用页拆分（my-checkin-status/my-consultation-status/my-courses）
- [x] P1.10 医生复用页拆分（patients-list/follow-up/pharmacy-management/drugstore-management）
- [x] P1.11 管理复用页拆分（admin-doctor-detail/admin-patient-detail/admin-record-detail/admin-pharmacy-orders/admin-drugstore-orders）
- [x] P1.12 管理与医生复用页拆分（clinic-management/clinic-registration/data-import/doctor-subscription/import-data）
- [x] P1.13 传承用户中心复用页拆分（certificates/class/todo/earnings）
- [x] P1.14 传承用户中心复用页拆分（practice/errors/role-select）
- [x] P1.15 传承活动技能页拆分（skill-fuyang/skill-jingluo/skill-maizhen/skill-fangji）
- [x] P1.16 传承课程详情拆分（detail-guizhi/detail-linzheng/detail-shezhen/detail-yangzhuyin）
- [x] P1.17 传承课程文章拆分（article-linzheng/article-guizhi/article-shezhen/article-yangzhuyin）
- [x] P1.18 传承课程视频拆分（video-study/video-yixue/video-zhibing/video-guizhi/video-linzheng/video-maifa/video-shezhen/video-yangzhuyin）
- [x] P1.19 传承互动页拆分（ai/botrix、message/list）
- [x] P1.20 传承商城页拆分（mall/index、order/index）
- [x] P1.21 传承用户主页拆分（user/center、user/my-courses）
- [x] P1.22 患者别名页拆分（appointment-offline/waiting-queue/my-prescriptions-by-course/my-prescription-status）
- [x] P1.23 患者别名入口拆分（registration/patient-chat-old/my-appointments）
- [x] P1.24 患者兼容入口拆分（my-checkin-status/my-consultation-status/my-courses/medication-reminders/tongue-upload/well-points-self-test）
- [x] P1.25 传承 MOOC 入口拆分（mooc-detail/fangji-cdutcm/fangjixue/jichulilun-bucm/neijing-hactcm）
- [x] P1.26 患者核心页重构（my-checkin-status/my-consultation-status/my-courses）
- [x] P1.27 患者能力页重构（medication-reminders/tongue-upload/well-points-self-test）
- [x] P1.28 患者别名入口重构（my-appointments/patient-chat-old/registration）
- [x] P1.29 传承 MOOC 别名入口重构（mooc-detail/fangji-cdutcm/fangjixue/jichulilun-bucm/neijing-hactcm）
- [x] P1.30 别名路由套壳清零（guanli/* 与 patient/* 兼容入口）
- [x] P1.31 原型审计增强（全路由真实点击采样与去重回放）
- [x] P1.32 关键路径按钮专项验收（患者与传承核心跳转）
- [x] P1.33 三端首页原型精修（患者/医生/管理信息层与看板）
- [x] P1.34 问诊表单密度精修（患者申请 + 医生患者信息 + 医生视频问诊）
- [x] P1.35 医生后链路动作层级统一（舌诊/脉诊/综合诊断/处方）
- [x] P1.36 患者后链路动作层级统一（医患沟通/处方查看/配送追踪）
- [x] P1.37 患者前链路动作层级统一（医生列表/挂号付费/问诊申请）
- [x] P1.38 管理前链路动作层级统一（医生管理/患者管理/病案管理）
- [x] P1.39 管理后链路动作层级统一（机构管理/订阅套餐/批量导入）
- [x] P1.40 管理详情页动作层级统一（医生详情/患者详情/病案详情）
- [x] P1.41 管理订单页动作层级统一（药房订单/药店订单）
- [x] P1.42 医生关键页动作层级统一（患者信息/井穴测量/完成诊断）
- [x] P1.43 管理主流程双路由统一（/admin 与 /guanli 共用页面实现）
- [x] P1.44 管理别名页同源化（clinic-management/registration、doctor-subscription、data-import）
- [x] P1.45 传承主链路动作层级统一（传承首页/课程中心/课程详情）
- [x] P1.46 传承后链路动作层级统一（活动中心/活动列表/用户中心）
- [x] P1.47 传承 MOOC 详情同源化与课程详情基类动作层级统一（mooc 详情变体 + 课程/图文基类）
- [x] P1.48 传承技能详情基类动作层级统一（ChuanchengSkillDetailBase）
- [x] P1.49 传承课程扩展页动作层级统一（理论课程/资源库/我的收藏）
- [x] P1.50 传承用户子页动作层级统一（ChuanchengUserShell）
- [x] P1.51 传承互动与商城链路动作层级统一（Botrix/消息/商城/订单）
- [x] P1.52 互动共享页死分支清理与同源收敛（EngagementHub/EngagementMall/EngagementMessagesFeedback）
- [x] P1.53 传承用户设置与订阅页同源壳层统一（UserSettings/UserSubscription -> ChuanchengUserShell）
- [x] P1.54 传承历史聚合页清理（移除未路由使用但仍被打包的 UserWorkspace）
- [x] P1.55 传承历史用户中心聚合页清理（移除未路由使用但仍被打包的 UserCenter）

## P2 验收

- [x] P2.1 构建通过（web build）
- [x] P2.2 全量 Playwright 原型审计复跑
- [x] P2.3 输出本轮验收结论与剩余差距


## 本轮验收结论

- 构建：`pnpm -C frontend/apps/web build` 通过。
- 审计：`development_docs/frontend/acceptance_results/playwright_prototype_audit_20260409163648.md`，路由 196/0，点击 189/0。
- 本批改动重点：完成传承历史用户中心聚合页清理，移除未路由使用但仍被懒加载出口引用的 `UserCenter`，进一步减少重复实现进入构建产物并提升首屏加载效率。
- 剩余差距：需继续做逐页视觉精修（间距、对齐、组件质感）和高频交互动效打磨。

