# 启动脚本稳定性修复验收

- 时间: 2026-04-08 10:11
- 范围: START_ZYFY* 启动脚本（REAL/SMOOTH/WEB_ONLY）
- 结论: PASS（已规避错误页面与端口冲突高发问题）

## 修复点

1. 启动落地页统一
- 将默认打开地址从 `/yisheng/login` 统一为 `/login`（角色登录页）。
- 避免路由分支导致误入旧页面或错误角色入口。

2. 端口冲突预处理
- 在启动 preview 前增加端口清理（43127/19878），减少 strictPort 失败后误打开旧服务页面的概率。

3. 涉及文件
- `START_ZYFY_REAL.cmd`
- `START_ZYFY_SMOOTH.cmd`
- `START_ZYFY_WEB_ONLY_REAL.cmd`
- `START_ZYFY_WEB_ONLY_SMOOTH.cmd`

## 验证方式
- 静态脚本检查：入口 URL、端口清理逻辑、启动命令参数一致性。
