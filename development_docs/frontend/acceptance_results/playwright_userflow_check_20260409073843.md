# Playwright 关键路径按钮专项验收

- time: 2026-04-09T07:38:07.042Z
- pass: 3
- fail: 1

## pass
- 患者-我的预约 -> 去挂号登记
- 患者-我的预约 -> 查看签到状态
- 患者-我的预约 -> 进入医患沟通

## fail
- TimeoutError: locator.click: Timeout 30000ms exceeded.
Call log:
[2m  - waiting for locator('section.rounded-2xl.bg-white.p-6.shadow-lg button.rounded-xl').first()[22m
