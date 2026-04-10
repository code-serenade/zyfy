# 原型最终核对清单（排除义诊）

更新时间：2026-04-07
核对范围：
- `requirements/zyfy_projects/yisheng/*.html`
- `requirements/zyfy_projects/huanzhe/*.html`
- `requirements/zyfy_projects/guanli/*.html`
- 对比路由：`frontend/apps/web/src/routes/protectedRoutes.tsx` + `publicRoutes.tsx`

## 规则

- 原型页面默认按 `角色前缀/文件名(去.html)` 映射路由
- 排除所有义诊相关页面：`free-clinic*`、`*free-clinic*`
- 登录页按角色入口路由独立处理：`/yisheng/login`、`/huanzhe/login`、`/guanli/admin-login`

## 核对结果

| 端 | 应覆盖页面数（排除义诊） | 缺失 | 结论 |
|---|---:|---:|---|
| 医生端 `yisheng` | 33 | 0 | 通过 |
| 患者端 `huanzhe` | 26 | 0 | 通过 |
| 管理端 `guanli` | 17 | 0 | 通过 |

## 说明

- 自动比对时曾出现 `huanzhe/my-free-clinic-qrcode` 被识别为“缺失”，该页面属于义诊二维码页面，按需求已排除，不纳入开发范围。
- 目前三端非义诊原型页面均已具备路由入口，并已完成医生端关键差距页（诊断链路、患者档案链路、医生登录视觉）补齐。

## 结论

- 你要求的“原型之内开发出来即可，不属于原型可不要”在当前三端（排除义诊）范围内已达成。
