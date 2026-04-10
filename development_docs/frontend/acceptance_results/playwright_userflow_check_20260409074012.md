# Playwright 关键路径按钮专项验收

- time: 2026-04-09T07:39:36.517Z
- pass: 3
- fail: 1

## pass
- 患者-我的预约 -> 去挂号登记
- 患者-我的预约 -> 查看签到状态
- 患者-我的预约 -> 进入医患沟通

## fail
- TimeoutError: locator.click: Timeout 30000ms exceeded.
Call log:
[2m  - waiting for getByRole('button', { name: '下一步：确认支付' })[22m
[2m    - locator resolved to <button disabled type="button" class="mt-6 h-11 rounded-lg bg-[#8b1a1a] px-6 text-sm font-semibold text-white disabled:opacity-60">下一步：确认支付</button>[22m
[2m  - attempting click action[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is not enabled[22m
[2m    - retrying click action[22m
[2m    - waiting 20ms[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is not enabled[22m
[2m    - retrying click action[22m
[2m      - waiting 100ms[22m
[2m    57 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not enabled[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m
