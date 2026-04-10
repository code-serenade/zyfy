# Playwright 原型全路由审计（登录后真实点击）

- time: 2026-04-09T07:02:23.935Z
- checked routes: 191
- route pass/fail: 187/9
- redirect failures: 0
- expected redirects(after login): 4
- click pass/fail: 0/0
- raw: development_docs/frontend/acceptance_results/playwright_prototype_audit_20260409070542.json

## route failures
- /chuancheng/index | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/index
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/index", waiting until "domcontentloaded"[22m

- /chuancheng/pages/course/list | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/list
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/list", waiting until "domcontentloaded"
- /chuancheng/pages/course/detail | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/detail
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/detail", waiting until "domcontentloa
- /chuancheng/pages/course/open | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/open
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/open", waiting until "domcontentloaded"
- /chuancheng/pages/course/premium | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/premium
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/premium", waiting until "domcontentl
- /chuancheng/pages/course/resource | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/resource
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/resource", waiting until "domconten
- /chuancheng/pages/course/mooc | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc", waiting until "domcontentloaded"
- /chuancheng/pages/course/mooc-detail | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-detail
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-detail", waiting until "dom
- /chuancheng/pages/course/video-study | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/video-study
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/video-study", waiting until "dom

## click failures (top 120)