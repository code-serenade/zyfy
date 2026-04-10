# Playwright 原型全路由审计（登录后真实点击）

- time: 2026-04-09T08:27:52.262Z
- checked routes: 191
- route pass/fail: 196/0
- redirect failures: 0
- expected redirects(after login): 4
- click pass/fail: 188/1
- raw: development_docs/frontend/acceptance_results/playwright_prototype_audit_20260409083202.json

## route failures

## click failures (top 120)
- /guanli/admin-home text="中原火神扶阳管理平台" href="/guanli/index" | TimeoutError: locator.click: Timeout 5000ms exceeded.
Call log:
[2m  - waiting for locator('a[href], button:not([disabled]), [role="button"]:not([disabled])').first()[22m
[2m    - locator resolved to <a href="/guanli/