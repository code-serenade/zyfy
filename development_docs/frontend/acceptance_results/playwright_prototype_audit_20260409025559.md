# Playwright 原型全路由审计（登录后真实点击）

- time: 2026-04-09T02:54:09.023Z
- checked routes: 191
- route pass/fail: 195/1
- redirect failures: 0
- expected redirects(after login): 4
- click pass/fail: 0/0
- raw: development_docs/frontend/acceptance_results/playwright_prototype_audit_20260409025559.json

## route failures
- /chuancheng/pages/auth/register | redirected=false | TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
Call log:
[2m  - waiting for locator('input[placeholder="请输入账号"]') to be visible[22m


## click failures (top 120)