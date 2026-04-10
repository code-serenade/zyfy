# Playwright 关键路径按钮专项验收

- time: 2026-04-09T15:44:10.619Z
- pass: 5
- fail: 1

## pass
- 患者-我的预约 -> 去挂号登记
- 患者-我的预约 -> 查看签到状态
- 患者-我的预约 -> 进入医患沟通
- 患者-挂号页入口与状态校验（下一步默认禁用）
- 患者-旧沟通 -> 下一步查看处方

## fail
- TimeoutError: locator.click: Timeout 30000ms exceeded.
Call log:
[2m  - waiting for getByRole('link', { name: '上一步：课程中心' })[22m
