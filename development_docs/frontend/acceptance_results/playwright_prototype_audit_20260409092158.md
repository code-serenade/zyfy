# Playwright 原型全路由审计（登录后真实点击）

- time: 2026-04-09T09:00:15.794Z
- checked routes: 191
- route pass/fail: 89/107
- redirect failures: 0
- expected redirects(after login): 4
- click pass/fail: 82/0
- raw: development_docs/frontend/acceptance_results/playwright_prototype_audit_20260409092158.json

## route failures
- /guanli/admin-doctor-detail | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/guanli/admin-doctor-detail
Call log:
[2m  - navigating to "http://127.0.0.1:43127/guanli/admin-doctor-detail", waiting until "domcontentloaded"[22
- /guanli/admin-patients | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/guanli/admin-patients
Call log:
[2m  - navigating to "http://127.0.0.1:43127/guanli/admin-patients", waiting until "domcontentloaded"[22m

- /guanli/admin-patient-detail | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/guanli/admin-patient-detail
Call log:
[2m  - navigating to "http://127.0.0.1:43127/guanli/admin-patient-detail", waiting until "domcontentloaded"[
- /guanli/admin-records | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/guanli/admin-records
Call log:
[2m  - navigating to "http://127.0.0.1:43127/guanli/admin-records", waiting until "domcontentloaded"[22m

- /guanli/admin-record-detail | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/guanli/admin-record-detail
Call log:
[2m  - navigating to "http://127.0.0.1:43127/guanli/admin-record-detail", waiting until "domcontentloaded"[22
- /guanli/admin-clinics | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/guanli/admin-clinics
Call log:
[2m  - navigating to "http://127.0.0.1:43127/guanli/admin-clinics", waiting until "domcontentloaded"[22m

- /guanli/admin-subscriptions | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/guanli/admin-subscriptions
Call log:
[2m  - navigating to "http://127.0.0.1:43127/guanli/admin-subscriptions", waiting until "domcontentloaded"[22
- /guanli/admin-batch-import | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/guanli/admin-batch-import
Call log:
[2m  - navigating to "http://127.0.0.1:43127/guanli/admin-batch-import", waiting until "domcontentloaded"[22m

- /guanli/admin-pharmacy-orders | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/guanli/admin-pharmacy-orders
Call log:
[2m  - navigating to "http://127.0.0.1:43127/guanli/admin-pharmacy-orders", waiting until "domcontentloaded"
- /guanli/admin-drugstore-orders | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/guanli/admin-drugstore-orders
Call log:
[2m  - navigating to "http://127.0.0.1:43127/guanli/admin-drugstore-orders", waiting until "domcontentloade
- /learning/hub | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/learning/hub
Call log:
[2m  - navigating to "http://127.0.0.1:43127/learning/hub", waiting until "domcontentloaded"[22m

- /learning/courses | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/learning/courses
Call log:
[2m  - navigating to "http://127.0.0.1:43127/learning/courses", waiting until "domcontentloaded"[22m

- /learning/activities | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/learning/activities
Call log:
[2m  - navigating to "http://127.0.0.1:43127/learning/activities", waiting until "domcontentloaded"[22m

- /learning/favorites | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/learning/favorites
Call log:
[2m  - navigating to "http://127.0.0.1:43127/learning/favorites", waiting until "domcontentloaded"[22m

- /engagement/hub | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/engagement/hub
Call log:
[2m  - navigating to "http://127.0.0.1:43127/engagement/hub", waiting until "domcontentloaded"[22m

- /engagement/mall | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/engagement/mall
Call log:
[2m  - navigating to "http://127.0.0.1:43127/engagement/mall", waiting until "domcontentloaded"[22m

- /engagement/messages-feedback | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/engagement/messages-feedback
Call log:
[2m  - navigating to "http://127.0.0.1:43127/engagement/messages-feedback", waiting until "domcontentloaded"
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
- /chuancheng/pages/course/video-yixue | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/video-yixue
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/video-yixue", waiting until "dom
- /chuancheng/pages/course/video-zhibing | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/video-zhibing
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/video-zhibing", waiting until 
- /chuancheng/pages/course/article-linzheng | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/article-linzheng
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/article-linzheng", waiting 
- /chuancheng/pages/activity/list | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/activity/list
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/activity/list", waiting until "domcontentloa
- /chuancheng/pages/activity/skills | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/activity/skills
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/activity/skills", waiting until "domconten
- /chuancheng/pages/activity/skill-fuyang | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/activity/skill-fuyang
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/activity/skill-fuyang", waiting unti
- /chuancheng/pages/activity/skill-jingluo | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/activity/skill-jingluo
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/activity/skill-jingluo", waiting un
- /chuancheng/pages/activity/skill-maizhen | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/activity/skill-maizhen
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/activity/skill-maizhen", waiting un
- /chuancheng/pages/activity/skill-fangji | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/activity/skill-fangji
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/activity/skill-fangji", waiting unti
- /chuancheng/pages/activity/aigc | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/activity/aigc
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/activity/aigc", waiting until "domcontentloa
- /chuancheng/pages/user/favorites | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/user/favorites
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/user/favorites", waiting until "domcontentl
- /chuancheng/pages/message/list | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/message/list
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/message/list", waiting until "domcontentloade
- /chuancheng/pages/mall/index | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/mall/index
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/mall/index", waiting until "domcontentloaded"[
- /chuancheng/pages/order/index | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/order/index
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/order/index", waiting until "domcontentloaded"
- /chuancheng/pages/user/my-courses | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/user/my-courses
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/user/my-courses", waiting until "domconten
- /chuancheng/pages/user/center | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/user/center
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/user/center", waiting until "domcontentloaded"
- /chuancheng/pages/user/settings | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/user/settings
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/user/settings", waiting until "domcontentloa
- /chuancheng/pages/user/subscription | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/user/subscription
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/user/subscription", waiting until "domco
- /chuancheng/pages/ai/botrix | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/ai/botrix
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/ai/botrix", waiting until "domcontentloaded"[22
- /chuancheng/pages/course/article-guizhi | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/article-guizhi
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/article-guizhi", waiting unti
- /chuancheng/pages/course/article-shezhen | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/article-shezhen
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/article-shezhen", waiting un
- /chuancheng/pages/course/article-yangzhuyin | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/article-yangzhuyin
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/article-yangzhuyin", wait
- /chuancheng/pages/course/detail-guizhi | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/detail-guizhi
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/detail-guizhi", waiting until 
- /chuancheng/pages/course/detail-linzheng | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/detail-linzheng
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/detail-linzheng", waiting un
- /chuancheng/pages/course/detail-shezhen | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/detail-shezhen
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/detail-shezhen", waiting unti
- /chuancheng/pages/course/detail-yangzhuyin | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/detail-yangzhuyin
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/detail-yangzhuyin", waitin
- /chuancheng/pages/course/mooc-fangji-cdutcm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-fangji-cdutcm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-fangji-cdutcm", wait
- /chuancheng/pages/course/mooc-fangjixue | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-fangjixue
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-fangjixue", waiting unti
- /chuancheng/pages/course/mooc-jichulilun-bucm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-jichulilun-bucm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-jichulilun-bucm", 
- /chuancheng/pages/course/mooc-jichulilun-gzzy | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-jichulilun-gzzy
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-jichulilun-gzzy", 
- /chuancheng/pages/course/mooc-jichulilun-hactcm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-jichulilun-hactcm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-jichulilun-hactc
- /chuancheng/pages/course/mooc-jichulilun-jnu | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-jichulilun-jnu
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-jichulilun-jnu", wa
- /chuancheng/pages/course/mooc-jichulilun-sdutcm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-jichulilun-sdutcm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-jichulilun-sdutc
- /chuancheng/pages/course/mooc-jichuliun-bucm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-jichuliun-bucm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-jichuliun-bucm", wa
- /chuancheng/pages/course/mooc-neijing-hactcm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-neijing-hactcm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-neijing-hactcm", wa
- /chuancheng/pages/course/mooc-neike-ccucm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-neike-ccucm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-neike-ccucm", waiting 
- /chuancheng/pages/course/mooc-neike-njutcm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-neike-njutcm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-neike-njutcm", waitin
- /chuancheng/pages/course/mooc-rumen-bucm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-rumen-bucm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-rumen-bucm", waiting un
- /chuancheng/pages/course/mooc-zhenduan-bucm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhenduan-bucm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhenduan-bucm", wait
- /chuancheng/pages/course/mooc-zhenduan-jnu | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhenduan-jnu
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhenduan-jnu", waitin
- /chuancheng/pages/course/mooc-zhenduan-njutcm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhenduan-njutcm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhenduan-njutcm", 
- /chuancheng/pages/course/mooc-zhongyao-cdutcm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhongyao-cdutcm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhongyao-cdutcm", 
- /chuancheng/pages/course/mooc-zhongyao-hactcm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhongyao-hactcm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhongyao-hactcm", 
- /chuancheng/pages/course/mooc-zhongyao-njutcm | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhongyao-njutcm
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhongyao-njutcm", 
- /chuancheng/pages/course/mooc-zhongyaoxue | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhongyaoxue
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/mooc-zhongyaoxue", waiting 
- /chuancheng/pages/course/video-guizhi | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/video-guizhi
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/video-guizhi", waiting until "d
- /chuancheng/pages/course/video-linzheng | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/video-linzheng
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/video-linzheng", waiting unti
- /chuancheng/pages/course/video-maifa | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/video-maifa
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/video-maifa", waiting until "dom
- /chuancheng/pages/course/video-shezhen | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/video-shezhen
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/video-shezhen", waiting until 
- /chuancheng/pages/course/video-yangzhuyin | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/course/video-yangzhuyin
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/course/video-yangzhuyin", waiting 
- /chuancheng/pages/user/certificates | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/user/certificates
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/user/certificates", waiting until "domco
- /chuancheng/pages/user/class | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/user/class
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/user/class", waiting until "domcontentloaded"[
- /chuancheng/pages/user/earnings | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/user/earnings
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/user/earnings", waiting until "domcontentloa
- /chuancheng/pages/user/errors | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/user/errors
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/user/errors", waiting until "domcontentloaded"
- /chuancheng/pages/user/practice | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/user/practice
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/user/practice", waiting until "domcontentloa
- /chuancheng/pages/user/role-select | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/user/role-select
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/user/role-select", waiting until "domcont
- /chuancheng/pages/user/todo | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/chuancheng/pages/user/todo
Call log:
[2m  - navigating to "http://127.0.0.1:43127/chuancheng/pages/user/todo", waiting until "domcontentloaded"[22
- /medical/hub | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/medical/hub
Call log:
[2m  - navigating to "http://127.0.0.1:43127/medical/hub", waiting until "domcontentloaded"[22m

- /medical/assets-reports | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/medical/assets-reports
Call log:
[2m  - navigating to "http://127.0.0.1:43127/medical/assets-reports", waiting until "domcontentloaded"[22m

- /medical/appointments | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/medical/appointments
Call log:
[2m  - navigating to "http://127.0.0.1:43127/medical/appointments", waiting until "domcontentloaded"[22m

- /medical/courses-consultations | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/medical/courses-consultations
Call log:
[2m  - navigating to "http://127.0.0.1:43127/medical/courses-consultations", waiting until "domcontentloade
- /medical/prescription-delivery | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/medical/prescription-delivery
Call log:
[2m  - navigating to "http://127.0.0.1:43127/medical/prescription-delivery", waiting until "domcontentloade
- /medical/chat | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/medical/chat
Call log:
[2m  - navigating to "http://127.0.0.1:43127/medical/chat", waiting until "domcontentloaded"[22m

- /patient/hub | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/hub
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/hub", waiting until "domcontentloaded"[22m

- /doctor/hub | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/doctor/hub
Call log:
[2m  - navigating to "http://127.0.0.1:43127/doctor/hub", waiting until "domcontentloaded"[22m

- /patient/appointments | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/appointments
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/appointments", waiting until "domcontentloaded"[22m

- /patient/prescriptions | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/prescriptions
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/prescriptions", waiting until "domcontentloaded"[22m

- /patient/chat | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/chat
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/chat", waiting until "domcontentloaded"[22m

- /patient/courses-reports | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/courses-reports
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/courses-reports", waiting until "domcontentloaded"[22m

- /patient/my-profile | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/my-profile
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/my-profile", waiting until "domcontentloaded"[22m

- /patient/my-appointments | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/my-appointments
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/my-appointments", waiting until "domcontentloaded"[22m

- /patient/my-consultation-status | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/my-consultation-status
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/my-consultation-status", waiting until "domcontentloa
- /patient/my-checkin-status | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/my-checkin-status
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/my-checkin-status", waiting until "domcontentloaded"[22m

- /patient/my-courses | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/my-courses
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/my-courses", waiting until "domcontentloaded"[22m

- /patient/medication-reminders | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/medication-reminders
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/medication-reminders", waiting until "domcontentloaded"
- /patient/tongue-upload | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/tongue-upload
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/tongue-upload", waiting until "domcontentloaded"[22m

- /patient/well-points-self-test | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/patient/well-points-self-test
Call log:
[2m  - navigating to "http://127.0.0.1:43127/patient/well-points-self-test", waiting until "domcontentloade
- /huanzhe/doctors-list | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/huanzhe/doctors-list
Call log:
[2m  - navigating to "http://127.0.0.1:43127/huanzhe/doctors-list", waiting until "domcontentloaded"[22m

- /huanzhe/appointment-offline | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/huanzhe/appointment-offline
Call log:
[2m  - navigating to "http://127.0.0.1:43127/huanzhe/appointment-offline", waiting until "domcontentloaded"[
- /huanzhe/consultation-apply | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/huanzhe/consultation-apply
Call log:
[2m  - navigating to "http://127.0.0.1:43127/huanzhe/consultation-apply", waiting until "domcontentloaded"[22
- /huanzhe/waiting-queue | redirected=false | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:43127/huanzhe/waiting-queue
Call log:
[2m  - navigating to "http://127.0.0.1:43127/huanzhe/waiting-queue", waiting until "domcontentloaded"[22m


## click failures (top 120)