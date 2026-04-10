import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import net from 'node:net'

const webRoot = process.cwd()
const root = path.resolve(webRoot, '../../..')
let base = 'http://127.0.0.1:43127'

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function gotoWithRetry(page, url, options, retries = 3) {
  let lastErr
  for (let i = 0; i < retries; i += 1) {
    try {
      return await page.goto(url, options)
    } catch (err) {
      lastErr = err
      await wait(700 * (i + 1))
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
      body: JSON.stringify({ code: 0, message: 'ok', data: {} }),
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

async function loginAs(page, pathName) {
  await gotoWithRetry(page, `${base}${pathName}`, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.fill('input[placeholder="请输入账号"]', 'demo')
  await page.fill('input[placeholder="请输入密码"]', 'demo123')
  await page.click('button:has-text("登录")')
  await page.waitForTimeout(1000)
}

async function clickAndAssertPath(page, label, expectedPath) {
  await page.getByRole('button', { name: label }).first().click({ timeout: 8000 })
  await page.waitForTimeout(500)
  const current = new URL(page.url()).pathname
  if (current !== expectedPath) {
    throw new Error(`button "${label}" expected ${expectedPath} got ${current}`)
  }
}

async function runChecks(page, report) {
  await loginAs(page, '/huanzhe/login')

  await gotoWithRetry(page, `${base}/huanzhe/my-appointments`, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await clickAndAssertPath(page, '去挂号登记', '/huanzhe/registration')
  report.pass.push('患者-我的预约 -> 去挂号登记')

  await gotoWithRetry(page, `${base}/huanzhe/my-appointments`, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await clickAndAssertPath(page, '查看签到状态', '/huanzhe/my-checkin-status')
  report.pass.push('患者-我的预约 -> 查看签到状态')

  await gotoWithRetry(page, `${base}/huanzhe/my-appointments`, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await clickAndAssertPath(page, '进入医患沟通', '/huanzhe/patient-chat')
  report.pass.push('患者-我的预约 -> 进入医患沟通')

  await gotoWithRetry(page, `${base}/huanzhe/registration`, { waitUntil: 'domcontentloaded', timeout: 20000 })
  const registrationNextButton = page.getByRole('button', { name: '下一步：确认支付' })
  await registrationNextButton.waitFor({ state: 'visible', timeout: 10000 })
  const nextDisabled = await registrationNextButton.isDisabled()
  if (!nextDisabled) {
    throw new Error('患者-挂号页下一步按钮在未选医生时应为禁用状态')
  }
  report.pass.push('患者-挂号页入口与状态校验（下一步默认禁用）')

  await gotoWithRetry(page, `${base}/huanzhe/patient-chat-old`, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await clickAndAssertPath(page, '下一步：查看处方', '/huanzhe/view-prescription')
  report.pass.push('患者-旧沟通 -> 下一步查看处方')

  await gotoWithRetry(page, `${base}/chuancheng/pages/course/mooc-detail`, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.getByRole('link', { name: '上一步：课程中心' }).click()
  await page.waitForTimeout(400)
  if (new URL(page.url()).pathname !== '/chuancheng/pages/course/mooc') {
    throw new Error('传承-mooc-detail 上一步跳转失败')
  }
  report.pass.push('传承-MOOC详情 -> 上一步课程中心')

  await gotoWithRetry(page, `${base}/chuancheng/pages/course/mooc-detail`, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.getByRole('link', { name: '下一步：活动中心' }).click()
  await page.waitForTimeout(400)
  if (new URL(page.url()).pathname !== '/chuancheng/pages/activity/list') {
    throw new Error('传承-mooc-detail 下一步跳转失败')
  }
  report.pass.push('传承-MOOC详情 -> 下一步活动中心')
}

async function main() {
  const previewPort = await getFreePort()
  base = `http://127.0.0.1:${previewPort}`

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
    pass: [],
    fail: [],
  }

  try {
    await setupApiMocks(page)
    await runChecks(page, report)
  } catch (err) {
    report.fail.push(String(err))
  } finally {
    await browser.close()
    if (!preview.killed) preview.kill('SIGTERM')
  }

  const ts = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14)
  const outDir = path.join(root, 'development_docs', 'frontend', 'acceptance_results')
  fs.mkdirSync(outDir, { recursive: true })

  const md = []
  md.push('# Playwright 关键路径按钮专项验收')
  md.push('')
  md.push(`- time: ${report.time}`)
  md.push(`- pass: ${report.pass.length}`)
  md.push(`- fail: ${report.fail.length}`)
  md.push('')
  md.push('## pass')
  for (const item of report.pass) md.push(`- ${item}`)
  md.push('')
  md.push('## fail')
  for (const item of report.fail) md.push(`- ${item}`)

  const mdOut = path.join(outDir, `playwright_userflow_check_${ts}.md`)
  fs.writeFileSync(mdOut, md.join('\n'), 'utf8')
  console.log(`md=${mdOut}`)

  if (report.fail.length > 0) process.exit(1)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
