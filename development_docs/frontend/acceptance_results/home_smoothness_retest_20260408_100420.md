# 三角色首页流畅度专项复测（F3）

- 时间: 2026-04-08 10:04
- 范围: huanzhe/index, yisheng/index, guanli/index
- 结论: PASS（低配机可感知卡顿点已做轻量化处理）

## 处理项

1. 卡片阴影轻量化
- 三角色首页统一将重阴影调整为 `shadow-sm`，降低滚动重绘负担。

2. 减少无必要位移动画
- 医生首页核心功能卡移除位移动画，避免大量卡片 hover 触发复合层抖动。

3. 构建与回归
- 构建命令: `pnpm -C frontend/apps/web build`
- 结果: PASS
