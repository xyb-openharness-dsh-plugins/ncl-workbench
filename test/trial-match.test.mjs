import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const code = readFileSync(join(ROOT, 'prototypes/v0.1/trial-match.js'), 'utf8')
const box = { window: {} }
box.globalThis = box.window
runInNewContext(code, box)
const TM = box.window.NclTrialMatch

test('临床试验粗筛纯函数：NCL 正常匹配 + 健康人群/预防性疫苗硬性排除（pct: 0）', () => {
  const nclTrial = {
    title: 'A Study to Evaluate Cerliponase Alfa Intracerebroventricular Infusion in Patients With CLN2 Batten Disease',
    conditions: ['Neuronal Ceroid Lipofuscinoses', 'CLN2 Disease'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    healthyVolunteers: false,
    isNclSpecific: true,
  }
  const sc1 = TM.score(TM.items(nclTrial, { type: 'interventional', region: 'china', subtype: 'cln2_ert_icv' }))
  assert.ok(sc1.pct >= 75)
  assert.equal(sc1.tier, '字段都对得上')

  const healthyTrial = {
    title: 'Phase 1 Safety and Pharmacokinetics Study in Healthy Adult Volunteers',
    conditions: ['Healthy Volunteers', 'Neuronal Ceroid Lipofuscinosis'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    healthyVolunteers: true,
  }
  const sc2 = TM.score(TM.items(healthyTrial, { type: 'interventional', region: 'china', subtype: 'all' }))
  assert.equal(sc2.pct, 0)
  assert.equal(sc2.tier, '硬性条件不满足')

  const nonNcl = {
    title: 'Study of Drug X in Gastric Adenocarcinoma Patients',
    conditions: ['Gastric Cancer'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
  }
  const sc3 = TM.score(TM.items(nonNcl, { type: 'all', region: 'all', subtype: 'all' }))
  assert.equal(sc3.pct, 0)
  assert.equal(sc3.tier, '硬性条件不满足')
})
