# ZYFY 原型覆盖率核对（按 requirements/zyfy_projects）

- 核对时间: 2026-04-08 00:00:04
- 核对范围: chuancheng / huanzhe / yisheng / guanli
- 明确排除: yizhen（义诊系统）、free-clinic* 页面、tmpclaude*、test*、system-test、mode-switch-debug

## 汇总

- 原型 html 总数（剔除排除项后）: 148
- 业务页面（剔除 components/includes 片段后）: 143
- 已有路由覆盖页面数: 143
- 未覆盖业务页面数: 0
- 项目内额外路由数（不在原型 html 清单）: 4

## 结论

- 业务原型页面路由覆盖率: 100%（143/143）
- 当前未覆盖项仅来自原型片段文件（components/includes），不属于独立业务页面

## 额外路由（建议保留或归档）

- /yisheng/mode-switch-debug
- /yisheng/system-test
- /yisheng/test-mode-switch
- /yisheng/test-tongue-jump

## 下一步 TODO（原型内）

1. 做页面级交互核对（不是仅路由）：逐页确认按钮、流程跳转、字段展示与原型一致。
2. 做三角色真链路回归（患者->医生->管理）并记录每条链路的输入数据与结果。
3. 对仍有卡顿的高频页继续做渲染收敛（仅限原型页面，不新增原型外功能）。
