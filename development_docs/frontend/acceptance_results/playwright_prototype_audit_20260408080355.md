# Playwright 原型全路由审计（登录后真实点击）

- time: 2026-04-08T07:46:41.350Z
- checked routes: 192
- route pass/fail: 197/0
- redirect failures: 0
- expected redirects(after login): 6
- click pass/fail: 443/1
- raw: development_docs/frontend/acceptance_results/playwright_prototype_audit_20260408080355.json

## route failures

## click failures (top 120)
- /chuancheng/pages/activity/skill-fangji text="核心 扶阳技能认证 进入对应训练页面查看内容与报名入口。" href="/chuancheng/pages/activity/skill-fuyang" | TimeoutError: locator.click: Timeout 4000ms exceeded.
Call log:
[2m  - waiting for locator('main a[href], main button:not([disabled])').first()[22m
[2m    - locator resolved to <a data-discover="true" href="/chuanchen