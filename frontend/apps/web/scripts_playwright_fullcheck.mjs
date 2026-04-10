import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'

const root = path.resolve(process.cwd(), '../../..')
const base = 'http://127.0.0.1:43127'
const routes = [
  '/huanzhe/index', '/huanzhe/doctors-list', '/huanzhe/consultation-apply', '/huanzhe/patient-chat', '/huanzhe/view-prescription', '/huanzhe/medication-delivery',
  '/yisheng/index', '/yisheng/patient-requests', '/yisheng/patient-info', '/yisheng/video-consultation', '/yisheng/tongue-diagnosis', '/yisheng/pulse-diagnosis', '/yisheng/diagnosis', '/yisheng/prescription', '/yisheng/follow-up',
  '/guanli/index', '/guanli/admin-doctors', '/guanli/admin-patients', '/guanli/admin-records', '/guanli/admin-batch-import', '/guanli/admin-pharmacy-orders',
  '/chuancheng/index', '/chuancheng/pages/course/premium', '/chuancheng/pages/course/resource', '/chuancheng/pages/course/mooc', '/chuancheng/pages/course/article-guizhi', '/chuancheng/pages/course/video-linzheng', '/chuancheng/pages/course/detail-shezhen', '/chuancheng/pages/user/center', '/chuancheng/pages/user/certificates', '/chuancheng/pages/user/practice', '/chuancheng/pages/user/todo'
]

function wait(ms){ return new Promise(r=>setTimeout(r,ms)) }

function skipClickable(text, href){
  const t = (text || '').trim()
  if (!t && !href) return true
  if (['简体中文','跟随系统','登录中...','登录'].includes(t)) return true
  return false
}

async function setupApiMocks(page){
  await page.route('**/auth/session/login', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        code: 0,
        message: 'ok',
        data: {
          accessToken: 'e2e-token',
          refreshToken: 'e2e-refresh',
        },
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

async function login(page){
  await page.goto(base + '/login', { waitUntil: 'domcontentloaded', timeout: 15000 })
  await page.fill('input[placeholder="请输入账号"]', 'demo')
  await page.fill('input[placeholder="请输入密码"]', 'demo123')
  await page.click('button:has-text("登录")', { timeout: 5000 })
  await page.waitForTimeout(1200)
  const currentPath = new URL(page.url()).pathname
  if (currentPath === '/login') {
    throw new Error('login still at /login after submit')
  }
}

async function main(){
  const preview = spawn('cmd.exe', ['/c', 'pnpm -C frontend/apps/web preview --host 127.0.0.1 --port 43127 --strictPort'], {
    cwd: root,
    stdio: 'ignore',
    windowsHide: true,
  })
  await wait(6000)

  const browser = await chromium.launch({ headless: true, channel: 'msedge' })
  const page = await browser.newPage()

  await setupApiMocks(page)
  await login(page)

  const report = {
    time: new Date().toISOString(),
    base,
    checkedRoutes: routes.length,
    routePass: 0,
    routeFail: 0,
    redirectFail: 0,
    clickPass: 0,
    clickFail: 0,
    routeDetails: [],
    clickDetails: [],
  }

  for (const route of routes) {
    const url = base + route
    let routeOk = false
    let routeNote = ''
    let redirected = false

    try {
      const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 })
      await wait(800)
      const status = resp?.status() ?? 0
      const currentPath = new URL(page.url()).pathname
      redirected = currentPath !== route
      routeOk = status >= 200 && status < 400 && !redirected
      routeNote = `status=${status}, current=${currentPath}`

      const clickable = page.locator('main a[href], main button:not([disabled])')
      const count = await clickable.count()
      let tried = 0
      for (let i = 0; i < count && tried < 8; i++) {
        const el = clickable.nth(i)
        const text = ((await el.innerText().catch(() => '')) || '').trim().replace(/\s+/g, ' ').slice(0, 60)
        const href = (await el.getAttribute('href').catch(() => null)) || ''
        if (skipClickable(text, href)) continue
        tried++

        const before = page.url()
        try {
          await el.click({ timeout: 3500 })
          await wait(800)
          const after = page.url()
          report.clickPass++
          report.clickDetails.push({ route, text, href, before, after, pass: true })
          if (after !== before) {
            await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 12000 }).catch(() => {})
            await wait(400)
          }
        } catch (e) {
          report.clickFail++
          report.clickDetails.push({ route, text, href, before, after: page.url(), pass: false, note: String(e).slice(0, 220) })
        }
      }
    } catch (e) {
      routeOk = false
      routeNote = String(e).slice(0, 220)
    }

    if (routeOk) report.routePass++
    else report.routeFail++
    if (redirected) report.redirectFail++
    report.routeDetails.push({ route, pass: routeOk, redirected, note: routeNote })
  }

  await browser.close()
  if (!preview.killed) preview.kill('SIGTERM')

  const ts = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14)
  const jsonOut = path.join(root, 'development_docs', 'frontend', 'acceptance_results', `playwright_full_interaction_${ts}.json`)
  fs.writeFileSync(jsonOut, JSON.stringify(report, null, 2), 'utf8')

  const md = []
  md.push('# Playwright 全页面交互回归（真实登录流程）')
  md.push('')
  md.push(`- time: ${report.time}`)
  md.push(`- route pass/fail: ${report.routePass}/${report.routeFail}`)
  md.push(`- redirect failures: ${report.redirectFail}`)
  md.push(`- click pass/fail: ${report.clickPass}/${report.clickFail}`)
  md.push(`- raw: development_docs/frontend/acceptance_results/${path.basename(jsonOut)}`)
  md.push('')
  md.push('## route failures')
  for (const r of report.routeDetails.filter(x => !x.pass)) md.push(`- ${r.route} | redirected=${r.redirected} | ${r.note}`)
  md.push('')
  md.push('## click failures (top 80)')
  for (const c of report.clickDetails.filter(x => !x.pass).slice(0, 80)) {
    md.push(`- ${c.route} text="${c.text}" href="${c.href}" | ${c.note || ''}`)
  }

  const mdOut = path.join(root, 'development_docs', 'frontend', 'acceptance_results', `playwright_full_interaction_${ts}.md`)
  fs.writeFileSync(mdOut, md.join('\n'), 'utf8')
  console.log(`md=${mdOut}`)
}

main().catch((e)=>{ console.error(e); process.exit(1) })
