#!/usr/bin/env node
/**
 * capture-shots.mjs — 生成小脂宝 NclPal 10 张 1280×860 2x 高清真实渲染截图墙
 * 输出目录：docs/shots/v0.1/*.png（供 README.md 截图墙与验收核查）
 */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PORT = Number(process.env.PORT || 0)
const OUT_DIR = join(ROOT, 'docs', 'shots', 'v0.1')
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
}

const server = createServer(async (req, rsp) => {
  const path = decodeURIComponent((req.url || '/').split('?')[0])
  if (path === '/favicon.ico') { rsp.writeHead(204).end(); return }
  const file = join(ROOT, normalize(path).replace(/^([/\\])+/, ''))
  try {
    const b = await readFile(file)
    rsp.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(b)
  } catch { rsp.writeHead(404).end() }
})

const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
].filter(Boolean).find(existsSync)

let puppeteer
try {
  puppeteer = createRequire('/Users/qinxiaoqiang/.workbuddy/binaries/node/workspace/')('puppeteer-core')
} catch {
  puppeteer = createRequire(import.meta.url)('puppeteer-core')
}

await new Promise((r) => server.listen(PORT, '127.0.0.1', r))
const actualPort = server.address().port
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 860, deviceScaleFactor: 2 })
const base = `http://127.0.0.1:${actualPort}/prototypes/v0.1/index.html`
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
mkdirSync(OUT_DIR, { recursive: true })
const shot = async (name) => {
  await page.screenshot({ path: join(OUT_DIR, name) })
  console.log('saved docs/shots/v0.1/' + name)
}

try {
  await page.goto(base, { waitUntil: 'networkidle0' })
  await page.waitForSelector('.brand-name')
  await sleep(300)

  // 01: 看板总览（档案 A 诺诺 · 4岁半 CLN2 晚期婴儿型 TPP1 突变 Ommaya 脑室囊塞利培酶 α 随访）
  await shot('01-dashboard-overview.png')

  // 02: 4 组 8 项 194px 3D 翻转指标卡（点击卡片翻转展示历史与临床意义）
  await page.evaluate(() => {
    window.NCL_APP.state.profileId = 'profile-a'
    window.NCL_APP.state.page = 'metrics'
    window.NCL_APP.state.sub.metrics = 'cards'
    window.NCL_APP.render()
    document.querySelector('.flip-card')?.click()
  })
  await sleep(600)
  await shot('02-metrics-cards-flip.png')

  // 03: 多指标一图秀（平滑曲线 + 离散节点 + 顶部治疗泳道 + 胶囊 + Pin）
  await page.evaluate(() => {
    window.NCL_APP.state.profileId = 'profile-a'
    window.NCL_APP.state.sel = ['TPP1_ENZYME_ACTIVITY', 'CLN2_ML_SCORE', 'MYOCLONIC_SEIZURE_WEEK', 'MYOCLONUS_ATAXIA_GRADE']
    window.NCL_APP.state.page = 'timeline'
    window.NCL_APP.state.sub.timeline = 'chart'
    window.NCL_APP.render()
    document.querySelector('[data-pin-metric="TPP1_ENZYME_ACTIVITY"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  await sleep(300)
  await shot('03-timeline-chart.png')

  // 04: Ommaya 脑室囊每两周输注塞利培酶 α 随访
  await page.evaluate(() => {
    window.NCL_APP.state.page = 'treatment'
    window.NCL_APP.state.sub.treatment = 'icv_ommaya'
    window.NCL_APP.render()
  })
  await sleep(250)
  await shot('04-treatment-icv-ommaya.png')

  // 05: 抗肌阵挛发作记录与钠通道阻滞剂用药禁忌警示
  await page.evaluate(() => {
    window.NCL_APP.state.page = 'care'
    window.NCL_APP.state.sub.care = 'med_contra'
    window.NCL_APP.render()
  })
  await sleep(250)
  await shot('05-care-myoclonus-contra.png')

  // 06: 吞咽营养与居家防摔/低视力生活照护
  await page.evaluate(() => {
    window.NCL_APP.state.page = 'care'
    window.NCL_APP.state.sub.care = 'swallow_nutrition'
    window.NCL_APP.render()
  })
  await sleep(250)
  await shot('06-care-swallow-safety.png')

  // 07: 35 号临床研究三要素粗筛匹配（分母行与硬性排除）
  await page.evaluate(() => {
    window.NCL_APP.state.page = 'trials'
    window.NCL_APP.state.sub.trials = 'match'
    window.NCL_APP.render()
  })
  await sleep(250)
  await shot('07-trials-match.png')

  // 08: 问医生复诊准备清单与病程速览
  await page.evaluate(() => {
    window.NCL_APP.state.page = 'visits'
    window.NCL_APP.state.sub.visits = 'prep'
    window.NCL_APP.render()
  })
  await sleep(250)
  await shot('08-visits-prep.png')

  // 09: 照护心路私密记录三出口代码级隔离
  await page.evaluate(() => {
    window.NCL_APP.state.page = 'visits'
    window.NCL_APP.state.sub.visits = 'feelings'
    window.NCL_APP.render()
  })
  await sleep(250)
  await shot('09-visits-feelings.png')

  // 10: 档案 B 切换（小航 11 岁 · CLN3 Batten 青少年型）
  await page.evaluate(() => {
    window.NCL_APP.state.profileId = 'profile-b'
    window.NCL_APP.state.page = 'dashboard'
    window.NCL_APP.state.sub.dashboard = 'overview'
    window.NCL_APP.render()
  })
  await sleep(300)
  await shot('10-profile-b-overview.png')
} finally {
  await browser.close()
  server.close()
}
