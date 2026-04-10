import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import net from 'node:net'

const webRoot = process.cwd()
const root = path.resolve(webRoot, '../../..')
let base = 'http://127.0.0.1:43127'
const maxClicksPerRoute = Number(process.env.AUDIT_MAX_CLICKS || '1')
const routeLimit = Number(process.env.AUDIT_ROUTE_LIMIT || '0')

const allowedPrefixes = [
  'huanzhe/',
  'yisheng/',
  'guanli/',
  'chuancheng/',
  'learning/',
  'engagement/',
  'medical/',
  'patient/',
  'doctor/',
  'admin/',
  'guide',
  'about',
]

function wait(ms) { return new Promise(r => setTimeout(r, ms)) }

async function gotoWithRetry(page, url, options, retries = 3) {
  let lastErr
  for (let i = 0; i < retries; i += 1) {
    try {
      return await page.goto(url, options)
    } catch (err) {
      lastErr = err
      await wait(800 * (i + 1))
    }
  }
  throw lastErr
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.unref()
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      const port = typeof addr === 'object' && addr ? addr.port : 43127
      server.close(() => resolve(port))
    })
  })
}

function extractRoutes(filePath) {
  const content = fs.readFileSync(filePath, 'utf8')
  const reg = /path:\s*"([^"]+)"/g
  const routes = []
  let m
  while ((m = reg.exec(content)) !== null) {
    routes.push(m[1])
  }
  return routes
}

function buildRoutes() {
  const protectedFile = path.join(webRoot, 'src', 'routes', 'protectedRoutes.tsx')
  const publicFile = path.join(webRoot, 'src', 'routes', 'publicRoutes.tsx')
  const raw = [
    ...extractRoutes(protectedFile),
    ...extractRoutes(publicFile),
  ]

  const keep = []
  const seen = new Set()
  for (const route of raw) {
    if (!route) continue
    if (route.includes(':') || route.includes('*')) continue
    if (route === 'logout') continue
    if (route === '/') continue

    const ok = allowedPrefixes.some(prefix => route.startsWith(prefix))
    if (!ok) continue
    if (!seen.has(route)) {
      seen.add(route)
      keep.push('/' + route)
    }
  }

  const mustInclude = ['/login', '/huanzhe/login', '/yisheng/login', '/guanli/admin-login', '/chuancheng/pages/auth/login']
  for (const route of mustInclude) {
    if (!seen.has(route.replace(/^\//, ''))) keep.unshift(route)
  }

  return keep
}

function skipClickable(text, href) {
  const t = (text || '').trim()
  const h = (href || '').trim()
  if (!t && !h) return true
  if (['简体中文', '跟随系统', '登录中...', 'English'].includes(t)) return true
  if (h && (h.startsWith('javascript:') || h.startsWith('mailto:') || h.startsWith('tel:') || h === '#')) return true

  const riskyAction = /(保存|提交|确认|删除|退出|注销|支付|下单|创建|导入|上传|发送|接诊|开方|登录|注册|取消预约|确认处方|模拟支付成功)/
  if (!h && riskyAction.test(t)) return true

  const safeNavText = /(上一步|下一步|返回|查看|进入|去|详情|课程|列表|中心|首页|管理|病程|问诊|预约|处方|配送|消息|活动|患者|医生|学习|我的)/
  if (!h && !safeNavText.test(t)) return true

  return false
}

async function setupApiMocks(page) {
  await page.route('**/auth/**', async route => {
    const url = route.request().url()
    if (url.includes('/auth/session/login') || url.includes('/auth/user/me')) {
      await route.fallback()
      return
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        code: 0,
        message: 'ok',
        data: {},
      }),
    })
  })

  await page.route('**/auth/session/login', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        code: 0,
        message: 'ok',
        data: { accessToken: 'e2e-token', refreshToken: 'e2e-refresh' },
      }),
    })
  })

  await page.route('**/auth/user/me', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        code: 0,
        message: 'ok',
        data: {
          display_user_id: 'e2e-user',
          username: 'e2e-user',
          display_name: 'E2E User',
          avatar: '',
          email: 'e2e@example.com',
          email_verified: true,
          disabled: false,
        },
      }),
    })
  })
}

async function assertCorrectApp(page) {
  await gotoWithRetry(page, base + '/login', { waitUntil: 'domcontentloaded', timeout: 20000 })
  await wait(1000)
  const bodyText = await page.locator('body').innerText()
  const markers = ['中原火神', '患者登录', '医生登录', '管理后台登录', '登录账号']
  const matched = markers.some(m => bodyText.includes(m))
  if (!matched) {
    throw new Error('login page marker mismatch, likely wrong app on port 43127')
  }
}

async function login(page) {
  await gotoWithRetry(page, base + '/huanzhe/login', { waitUntil: 'domcontentloaded', timeout: 20000 })

  const currentPathBeforeFill = new URL(page.url()).pathname
  if (currentPathBeforeFill !== '/huanzhe/login' && !currentPathBeforeFill.endsWith('/login') && !currentPathBeforeFill.endsWith('/admin-login')) {
    return
  }

  await page.waitForSelector('input[placeholder="请输入账号"]', { timeout: 10000 })
  await page.fill('input[placeholder="请输入账号"]', 'demo')
  await page.fill('input[placeholder="请输入密码"]', 'demo123')
  await page.click('button:has-text("登录")', { timeout: 8000 })
  await page.waitForTimeout(1000)
  const currentPath = new URL(page.url()).pathname
  if (currentPath === '/login' || currentPath.endsWith('/login') || currentPath.endsWith('/admin-login')) {
    throw new Error(`still at login-like page after submit: ${currentPath}`)
  }
}

function isPublicLoginPath(pathname) {
  return (
    pathname === '/login' ||
    pathname === '/huanzhe/login' ||
    pathname === '/yisheng/login' ||
    pathname === '/guanli/admin-login' ||
    pathname === '/chuancheng/pages/auth/login'
  )
}

async function ensureAuthed(page) {
  const currentPath = new URL(page.url()).pathname
  if (!isPublicLoginPath(currentPath)) return
  await login(page)
}

async function main() {
  const previewPort = await getFreePort()
  base = `http://127.0.0.1:${previewPort}`
  const allRoutes = buildRoutes()
  const routes = routeLimit > 0 ? allRoutes.slice(0, routeLimit) : allRoutes

  const preview = spawn('cmd.exe', ['/c', `pnpm -C frontend/apps/web preview --host 127.0.0.1 --port ${previewPort} --strictPort`], {
    cwd: root,
    stdio: 'ignore',
    windowsHide: true,
  })

  await wait(8000)

  const browser = await chromium.launch({ headless: true, channel: 'msedge' })
  const page = await browser.newPage()

  const report = {
    time: new Date().toISOString(),
    base,
    checkedRoutes: routes.length,
    routePass: 0,
    routeFail: 0,
    redirectFail: 0,
    expectedRedirects: 0,
    clickPass: 0,
    clickFail: 0,
    routeDetails: [],
    clickDetails: [],
  }

  try {
    await setupApiMocks(page)
    await assertCorrectApp(page)

    const publicLoginRoutes = ['/login', '/huanzhe/login', '/yisheng/login', '/guanli/admin-login', '/chuancheng/pages/auth/login']
    for (const route of publicLoginRoutes) {
      const resp = await gotoWithRetry(page, base + route, { waitUntil: 'domcontentloaded', timeout: 20000 })
      const status = resp?.status() ?? 0
      const currentPath = new URL(page.url()).pathname
      const ok = status >= 200 && status < 400 && currentPath === route
      if (ok) report.routePass += 1
      else report.routeFail += 1
      report.routeDetails.push({ route: `${route} (pre-login)`, pass: ok, redirected: currentPath !== route, note: `status=${status}, current=${currentPath}` })
    }

    await login(page)

    for (const route of routes) {
      const url = base + route
      let routeOk = false
      let note = ''
      let redirected = false
      try {
        const isPublicAuthRoute = route === '/login' || route.endsWith('/login') || route.endsWith('/admin-login') || route.includes('/auth/login') || route.includes('/auth/register')
        if (!isPublicAuthRoute) {
          await ensureAuthed(page)
        }
        const resp = await gotoWithRetry(page, url, { waitUntil: 'domcontentloaded', timeout: 20000 })
        await wait(250)
        const status = resp?.status() ?? 0
        const currentPath = new URL(page.url()).pathname
        redirected = currentPath !== route
        const isLoginRoute = route === '/login' || route.endsWith('/login') || route.endsWith('/admin-login') || route.includes('/auth/login') || route.includes('/auth/register')
        const expectedAuthedRedirect = isLoginRoute && redirected
        routeOk = status >= 200 && status < 400 && (!redirected || expectedAuthedRedirect)
        if (expectedAuthedRedirect) report.expectedRedirects += 1
        note = `status=${status}, current=${currentPath}, expectedAuthedRedirect=${expectedAuthedRedirect}`

        const clickable = page.locator('a[href], button:not([disabled]), [role="button"]:not([disabled])')
        const count = await clickable.count()
        let tried = 0
        const seenTargets = new Set()
        for (let i = 0; i < count && tried < maxClicksPerRoute; i++) {
          const el = clickable.nth(i)
          const text = ((await el.innerText().catch(() => '')) || '').trim().replace(/\s+/g, ' ').slice(0, 60)
          const href = (await el.getAttribute('href').catch(() => null)) || ''
          if (skipClickable(text, href)) continue

          const key = `${text}|${href}`
          if (seenTargets.has(key)) continue
          seenTargets.add(key)
          tried += 1

          const before = page.url()
          try {
            await el.scrollIntoViewIfNeeded().catch(() => {})
            await el.click({ timeout: 5000 })
            await wait(350)
            const after = page.url()
            report.clickPass += 1
            report.clickDetails.push({ route, text, href, before, after, pass: true })
            if (after !== before) {
              await ensureAuthed(page)
              await gotoWithRetry(page, url, { waitUntil: 'domcontentloaded', timeout: 15000 }, 2).catch(() => {})
              await wait(200)
            }
          } catch (err) {
            report.clickFail += 1
            report.clickDetails.push({ route, text, href, before, after: page.url(), pass: false, note: String(err).slice(0, 220) })
            await gotoWithRetry(page, url, { waitUntil: 'domcontentloaded', timeout: 15000 }, 2).catch(() => {})
            await wait(200)
          }
        }
      } catch (err) {
        routeOk = false
        note = String(err).slice(0, 220)
      }

      if (routeOk) report.routePass += 1
      else report.routeFail += 1
      if (redirected && !routeOk) report.redirectFail += 1
      report.routeDetails.push({ route, pass: routeOk, redirected, note })
    }
  } finally {
    await browser.close()
    if (!preview.killed) preview.kill('SIGTERM')
  }

  const ts = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14)
  const outDir = path.join(root, 'development_docs', 'frontend', 'acceptance_results')
  fs.mkdirSync(outDir, { recursive: true })
  const jsonOut = path.join(outDir, `playwright_prototype_audit_${ts}.json`)
  fs.writeFileSync(jsonOut, JSON.stringify(report, null, 2), 'utf8')

  const md = []
  md.push('# Playwright 原型全路由审计（登录后真实点击）')
  md.push('')
  md.push(`- time: ${report.time}`)
  md.push(`- checked routes: ${report.checkedRoutes}`)
  md.push(`- route pass/fail: ${report.routePass}/${report.routeFail}`)
  md.push(`- redirect failures: ${report.redirectFail}`)
  md.push(`- expected redirects(after login): ${report.expectedRedirects}`)
  md.push(`- click pass/fail: ${report.clickPass}/${report.clickFail}`)
  md.push(`- raw: development_docs/frontend/acceptance_results/${path.basename(jsonOut)}`)
  md.push('')
  md.push('## route failures')
  for (const r of report.routeDetails.filter(x => !x.pass).slice(0, 200)) {
    md.push(`- ${r.route} | redirected=${r.redirected} | ${r.note}`)
  }
  md.push('')
  md.push('## click failures (top 120)')
  for (const c of report.clickDetails.filter(x => !x.pass).slice(0, 120)) {
    md.push(`- ${c.route} text="${c.text}" href="${c.href}" | ${c.note || ''}`)
  }

  const mdOut = path.join(outDir, `playwright_prototype_audit_${ts}.md`)
  fs.writeFileSync(mdOut, md.join('\n'), 'utf8')
  console.log(`md=${mdOut}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})



