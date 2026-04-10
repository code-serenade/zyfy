# ZYFY 原型对齐 TODO（逐项确认）

- 更新时间: 2026-04-08 10:19
- 原型范围: requirements/zyfy_projects/{huanzhe,yisheng,guanli,chuancheng}
- 明确排除: yizhen 与 free-clinic（义诊）

## A. 范围与路由

- [x] A1. 原型业务页面路由覆盖率核对完成（143/143）
- [x] A2. 非原型调试路由清理完成（mode-switch-debug/system-test/test-*）
- [x] A3. 每个业务页面执行一次“入口可达性”冒烟（按角色菜单进入，不靠手输 URL）
  - 记录: development_docs/frontend/acceptance_results/menu_route_smoke_20260408_093730.md
  - 追加: development_docs/frontend/acceptance_results/menu_entry_route_smoke_20260408_100650.md

## B. 患者主链路（原型核心）

- [x] B1. 医生列表 -> 申请问诊 -> 患者聊天 -> 查看处方 -> 配送追踪 -> 反馈 的页面与路由已打通
- [x] B2. 上述链路逐按钮核对与原型一致（文案、状态提示、禁用态、下一步跳转）
  - 记录: development_docs/frontend/acceptance_results/patient_flow_interaction_check_20260408_093040.md
- [x] B3. 患者端登录页视觉继续贴齐原型（细节层级/间距/图文信息密度）
  - 记录: development_docs/frontend/acceptance_results/login_alignment_20260408_094620.md

## C. 医生主链路（原型核心）

- [x] C1. 患者请求 -> 诊断 -> 处方 -> 医患沟通 -> 复诊/随访 页面已存在并可访问
- [x] C2. 医生首页与各功能页的卡片信息密度对齐原型（统计、快捷操作、最近任务）
  - 记录: development_docs/frontend/acceptance_results/doctor_home_alignment_20260408_093826.md
  - 追加: development_docs/frontend/acceptance_results/doctor_flow_alignment_20260408_100116.md
- [x] C3. 医生端关键表单交互核对（保存后反馈、校验提示、跳转闭环）
  - 记录: development_docs/frontend/acceptance_results/doctor_flow_interaction_check_20260408_093329.md
  - 追加: development_docs/frontend/acceptance_results/doctor_flow_alignment_20260408_100116.md

## D. 管理端主链路（原型核心）

- [x] D1. 首页/医生/患者/病历/诊所/订阅/导入/药房订单/药店订单 页面已存在并可访问
- [x] D2. 管理端列表页筛选、分页、详情跳转行为对齐原型
  - 记录: development_docs/frontend/acceptance_results/admin_list_alignment_20260408_094227.md
- [x] D3. 导入与订单页面状态流转文案对齐原型
  - 记录: development_docs/frontend/acceptance_results/admin_status_copy_alignment_20260408_094424.md

## E. 传承模块（chuancheng）

- [x] E1. 课程、活动、消息、商城、个人中心相关页面路由可达
- [x] E2. 文章/视频/MOOC 详情差异化展示对齐原型（避免过度复用同一模板）
  - 记录: development_docs/frontend/acceptance_results/chuancheng_detail_usercenter_alignment_20260408_100116.md
- [x] E3. 用户中心子页（证书/班级/练习/错题/待办）信息结构对齐原型
  - 记录: development_docs/frontend/acceptance_results/chuancheng_detail_usercenter_alignment_20260408_100116.md

## F. 性能与体验

- [x] F1. 会话页/配送页骨架屏与轻背景优化完成
- [x] F2. 高频输入页“输入态/生效态分离”完成
- [x] F3. 三角色首页滚动与切换流畅度专项复测（含低配机体感）
  - 记录: development_docs/frontend/acceptance_results/home_smoothness_retest_20260408_100420.md

## G. 验收输出

- [x] G1. 本轮覆盖率文档已输出
- [x] G2. 生成“逐页交互核对结果”文档（按页面 PASS/FAIL + 差异点）
- [x] G3. 生成“真链路回归记录”文档（患者->医生->管理）
  - 记录: development_docs/frontend/acceptance_results/real_chain_regression_20260408_094459.md


## H. 启动稳定性

- [x] H1. 双击启动脚本默认入口与端口冲突处理修复
  - 记录: development_docs/frontend/acceptance_results/launcher_stability_fix_20260408_101120.md


## I. 最终自动验收

- [x] I1. 核心原型路由 HTTP 自动冒烟（患者/医生/管理/传承）
  - 记录: development_docs/frontend/acceptance_results/http_route_smoke_20260408_101302.md


## J. 交付收口

- [x] J1. 发布前双击启动与入口说明文档
  - 记录: user_docs/release_quick_verify.md
- [x] J2. 最终交付检查记录
  - 记录: development_docs/frontend/acceptance_results/final_delivery_check_20260408_101800.md


## K. 一键自检

- [x] K1. 新增双击最终自检脚本（构建 + HTTP 冒烟）
  - 脚本: START_ZYFY_FINAL_CHECK.cmd
  - 记录: development_docs/frontend/acceptance_results/http_route_smoke_20260408_101758.md
