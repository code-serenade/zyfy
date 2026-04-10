# 启动与入口回归清单

更新时间：2026-04-07

## 1. 环境预检

- 执行：`python scripts/auto_prepare.py --json`
- 结果：`success=true`，缺失工具 `0`
- 已确认：`rustc`、`cargo`、`cargo-generate`、`docker` 均可用
- 配置生成：
  - `backend/config/services.toml`
  - `backend/.env`
  - `frontend/.env.development.local`
  - `frontend/.env.production.local`

## 2. 端口与启动脚本

- 前端开发端口固定：`43127`（`vite.config.ts`）
- `START_ZYFY.cmd`：默认打开 `http://localhost:43127/yisheng/login`
- `START_ZYFY_WEB_ONLY.cmd`：默认打开 `http://localhost:43127/yisheng/login`

## 3. 验收脚本

- `START_ZYFY_ACCEPTANCE.cmd`：一键打开三端核心验收页（全量）
- `START_ZYFY_ACCEPTANCE_DOCTOR.cmd`：仅打开医生端验收页
- `START_ZYFY_ACCEPTANCE_PATIENT.cmd`：仅打开患者端验收页
- `START_ZYFY_ACCEPTANCE_ADMIN.cmd`：仅打开管理端验收页
- `START_ZYFY_ACCEPTANCE_MENU.cmd`：菜单式入口（推荐）
- `START_ZYFY_ACCEPTANCE_STEP.cmd`：顺序模式（每次按回车打开一个页面）
- `START_ZYFY_ACCEPTANCE_CHECK.cmd`：检查模式（每页 `y/n`，自动生成验收结果）

## 4. 验收结果目录

- 自动输出目录：`development_docs/frontend/acceptance_results/`
- 文件格式：`acceptance_check_yyyyMMdd_HHmmss.md`

## 5. 三端登录入口

- 医生端：`/yisheng/login`（医生专属视觉）
- 患者端：`/huanzhe/login`（患者视觉）
- 管理端：`/guanli/admin-login`（管理视觉）
- 通用入口：`/login`、`/chuancheng/pages/auth/login`

## 6. 角色默认落地页

- 医生登录默认：`/yisheng/index`
- 患者登录默认：`/huanzhe/index`
- 管理登录默认：`/guanli/index`
- 通用默认：`/chuancheng/index`

## 7. 路由与构建

- 三端非义诊原型路由已覆盖
- 三端原型外路由已清零（`yisheng/huanzhe/guanli`）
- 构建验证：`pnpm -C frontend/apps/web build` 通过

## 备注

- 当前验收脚本通过浏览器人工确认页面视觉与流程，脚本负责汇总记录，不直接断言页面业务数据正确性。
