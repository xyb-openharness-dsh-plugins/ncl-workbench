/**
 * 小脂宝 NclPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与 A/B 演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'ncl_evaluations', 'ommaya_icv_records', 'treatment_courses',
  'myoclonus_logs', 'rescue_plans', 'oct_retina_logs',
  'dev_functional_logs', 'feelings_logs', 'visit_prep_items', 'saved_trials',
  'reports', 'hospitals', 'external_docs', 'section_titles', 'metric_group_titles',
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 0,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#7c4d25', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insEval = db.prepare(`INSERT INTO ncl_evaluations
      (profile_key, assessed_on, onset_age_months, subtype_text, genetic_mutation_text,
       enzyme_tpp1_activity_text, mri_brain_text, clinical_features_text, evaluation_org,
       report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insOmmaya = db.prepare(`INSERT INTO ommaya_icv_records
      (profile_key, infusion_date, timepoint_label, drug_name, dose_mg, route_text,
       csf_wbc_val, csf_protein_val, csf_appearance_text, reservoir_site_text,
       vital_signs_text, hospital_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insTreat = db.prepare(`INSERT INTO treatment_courses
      (profile_key, course_kind, title, regimen_text, start_date, end_date, dose_text,
       titrate_speed_text, tolerance_notes, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insMyo = db.prepare(`INSERT INTO myoclonus_logs
      (profile_key, logged_on, myoclonic_count, generalized_seizure_count, seizure_types_observed,
       longest_duration_sec, ataxia_level, sodium_channel_blocker_flag, rescue_med_administered,
       rescue_med_detail, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insRescue = db.prepare(`INSERT INTO rescue_plans
      (profile_key, plan_name, cluster_rule_text, duration_rule_text, ommaya_infection_rule,
       contraindicated_drugs_text, primary_rescue_drug, dose_and_route, second_dose_rule,
       call_emergency_rule, emergency_phone, preferred_hospital, neurologist_contact, update_date, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,1)`)
    const insOct = db.prepare(`INSERT INTO oct_retina_logs
      (profile_key, logged_on, foveal_thickness_um, macular_findings_text, erg_wave_text,
       visual_acuity_text, fundus_photo_ref, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insDev = db.prepare(`INSERT INTO dev_functional_logs
      (profile_key, assessed_on, cln2_ml_total_score, cln2_motor_score, cln2_language_score,
       plasma_nfl_val, resting_hr_temp_idx, swallowing_status_text, mobility_status_text,
       assessed_org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_date, report_type, org, summary_text, full_text, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?,?)`)
    const insDoc = db.prepare(`INSERT INTO external_docs
      (profile_key, doc_title, doc_type, file_path, file_size_bytes, sha256_hex, parsed_content, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, hospital_name, department, primary_physician, address_text, emergency_dept_phone, last_visit_date, is_private)
      VALUES (?,?,?,?,?,?,?,0)`)
    const insClinicalTrial = db.prepare(`INSERT OR REPLACE INTO clinical_trials
      (nct_id, brief_title, condition_text, phase_text, overall_status, eligibility_criteria, interventions_text, lead_sponsor, matched_count, checked_count, unknown_count, raw_json)
      VALUES (?,?,?,?,?,?,?,?,0,0,0,?)`)
    for (const ts of seed.TRIAL_SAMPLES || []) {
      const nct = ts.nctId || ts.recordId
      insClinicalTrial.run(
        nct,
        ts.title || ts.briefTitle || '',
        Array.isArray(ts.conditions) ? ts.conditions.join(', ') : (ts.conditions || ''),
        Array.isArray(ts.phases) ? ts.phases.join(', ') : (ts.phases || ''),
        ts.overallStatus || '',
        ts.purposeSummary || '',
        Array.isArray(ts.interventions) ? ts.interventions.join(', ') : (ts.interventions || ''),
        ts.sponsor || '',
        JSON.stringify(ts)
      )
    }
    const insTrial = db.prepare(`INSERT OR REPLACE INTO saved_trials
      (profile_key, nct_id, saved_on, note)
      VALUES (?,?,?,NULL)`)

    for (const p of seed.profiles || []) {
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(['TPP1_ENZYME_ACTIVITY', 'CLN2_ML_SCORE', 'MYOCLONIC_SEIZURE_WEEK', 'PLASMA_NFL_PG']),
        seed.TODAY, p.isDemo ? 1 : 0,
      )
      if (p.nclEvaluation) {
        const ev = p.nclEvaluation
        insEval.run(
          p.id, ev.assessedOn ?? null, ev.onsetAgeMonths ?? null, ev.subtypeText || '',
          ev.geneticMutationText ?? null, ev.enzymeTpp1ActivityText ?? null, ev.mriBrainText ?? null,
          ev.clinicalFeaturesText ?? null, ev.evaluationOrg ?? null, ev.reportRef ?? null, seed.TODAY,
        )
      }
      for (const om of p.ommayaRecords || []) {
        insOmmaya.run(
          p.id, om.infusionDate, om.timepointLabel || 'followup', om.drugName || '塞利培酶 α',
          om.doseMg ?? 300, om.routeText || 'ICV 脑室囊输注', om.csfWbcVal ?? null, om.csfProteinVal ?? null,
          om.csfAppearanceText ?? null, om.reservoirSiteText ?? null, om.vitalSignsText ?? null,
          om.hospitalOrg ?? null, om.note ?? null, seed.TODAY,
        )
      }
      for (const t of p.treatments || []) {
        insTreat.run(
          p.id, t.courseKind, t.title, t.regimenText ?? null, t.startDate, t.endDate ?? null,
          t.doseText ?? null, t.titrateSpeedText ?? null, t.toleranceNotes ?? null,
          t.statusText ?? null, t.org ?? null, t.note ?? null, seed.TODAY,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const my of p.myoclonusLogs || []) {
        insMyo.run(
          p.id, my.loggedOn, my.myoclonicCount ?? 0, my.generalizedSeizureCount ?? 0,
          my.seizureTypesObserved ?? null, my.longestDurationSec ?? null, my.ataxiaLevel ?? null,
          my.sodiumChannelBlockerFlag ? 1 : 0, my.rescueMedAdministered ? 1 : 0,
          my.rescueMedDetail ?? null, my.note ?? null, my.private ? 1 : 0,
        )
      }
      for (const rp of p.rescuePlans || []) {
        insRescue.run(
          p.id, rp.planName, rp.clusterRuleText, rp.durationRuleText, rp.ommayaInfectionRule,
          rp.contraindicatedDrugsText, rp.primaryRescueDrug, rp.doseAndRoute, rp.secondDoseRule ?? null,
          rp.callEmergencyRule, rp.emergencyPhone ?? null, rp.preferredHospital ?? null,
          rp.neurologistContact ?? null, rp.updateDate ?? seed.TODAY,
        )
      }
      for (const oc of p.octRetinaLogs || []) {
        insOct.run(
          p.id, oc.loggedOn, oc.fovealThicknessUm ?? null, oc.macularFindingsText ?? null,
          oc.ergWaveText ?? null, oc.visualAcuityText ?? null, oc.fundusPhotoRef ?? null,
          oc.org ?? null, oc.note ?? null, oc.private ? 1 : 0,
        )
      }
      for (const df of p.devFunctionalLogs || []) {
        insDev.run(
          p.id, df.assessedOn, df.cln2MlTotalScore ?? null, df.cln2MotorScore ?? null,
          df.cln2LanguageScore ?? null, df.plasmaNflVal ?? null, df.restingHrTempIdx ?? null,
          df.swallowingStatusText ?? null, df.mobilityStatusText ?? null, df.assessedOrg ?? null,
          df.note ?? null, df.private ? 1 : 0,
        )
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.itemKind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport ? 1 : 0, v.addedOn ?? seed.TODAY, v.answered ? seed.TODAY : null,
          v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '家长', (f.isPrivate || f.private) ? 1 : 0)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportDate ?? null, r.reportType, r.org ?? null, r.summaryText ?? null, r.fullText ?? null, r.filePath ?? null, r.private ? 1 : 0, seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.title, d.docType ?? null, d.filePath ?? null, d.fileSizeBytes ?? null, null, null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.hospitalName, h.department ?? null, h.primaryPhysician ?? null, h.addressText ?? null, h.emergencyDeptPhone ?? null, h.lastVisitDate ?? null)
      }
      for (const nct of p.savedTrials || []) {
        insTrial.run(p.id, nct, seed.TODAY)
      }
    }

    db.exec('COMMIT')
    return { seeded: true, profiles: seed.profiles?.length || 0 }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term || undefined,
    note: r.note || undefined,
  }))
}

export function readSubject(db, pr) {
  const key = pr.profile_key
  const evalRow = db.prepare('SELECT * FROM ncl_evaluations WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid DESC LIMIT 1').get(key)
  const nclEvaluation = evalRow ? {
    assessedOn: evalRow.assessed_on ?? null,
    onsetAgeMonths: evalRow.onset_age_months ?? null,
    subtypeText: evalRow.subtype_text,
    geneticMutationText: evalRow.genetic_mutation_text ?? null,
    enzymeTpp1ActivityText: evalRow.enzyme_tpp1_activity_text ?? null,
    mriBrainText: evalRow.mri_brain_text ?? null,
    clinicalFeaturesText: evalRow.clinical_features_text ?? null,
    evaluationOrg: evalRow.evaluation_org ?? null,
    reportRef: evalRow.report_ref ?? null,
  } : {}

  const ommayaRecords = db.prepare('SELECT * FROM ommaya_icv_records WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((o) => ({
    id: `om-${o.id}`,
    infusionDate: o.infusion_date,
    timepointLabel: o.timepoint_label,
    drugName: o.drug_name,
    doseMg: o.dose_mg ?? 300,
    routeText: o.route_text ?? '',
    csfWbcVal: o.csf_wbc_val ?? null,
    csfProteinVal: o.csf_protein_val ?? null,
    csfAppearanceText: o.csf_appearance_text ?? '',
    reservoirSiteText: o.reservoir_site_text ?? '',
    vitalSignsText: o.vital_signs_text ?? '',
    hospitalOrg: o.hospital_org ?? '',
    note: o.note ?? '',
  }))

  const treatments = db.prepare('SELECT * FROM treatment_courses WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((t) => ({
    id: `tr-${t.id}`,
    courseKind: t.course_kind,
    title: t.title,
    regimenText: t.regimen_text ?? '',
    startDate: t.start_date,
    endDate: t.end_date ?? null,
    doseText: t.dose_text ?? '',
    titrateSpeedText: t.titrate_speed_text ?? '',
    toleranceNotes: t.tolerance_notes ?? '',
    statusText: t.status_text ?? '',
    org: t.org ?? '',
    note: t.note ?? '',
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((l) => ({
    id: `lab-${l.id}`,
    metricKey: l.metric_key,
    date: l.measured_on ?? null,
    carePhase: l.care_phase ?? '',
    value: l.value,
    unit: l.unit ?? '',
    refLow: l.ref_low ?? null,
    refHigh: l.ref_high ?? null,
    method: l.method ?? '',
    org: l.org ?? '',
    reportId: l.report_id ?? '',
    private: !!l.is_private,
    note: l.note ?? '',
  }))

  const myoclonusLogs = db.prepare('SELECT * FROM myoclonus_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((s) => ({
    id: `my-${s.id}`,
    loggedOn: s.logged_on,
    myoclonicCount: s.myoclonic_count ?? 0,
    generalizedSeizureCount: s.generalized_seizure_count ?? 0,
    seizureTypesObserved: s.seizure_types_observed ?? '',
    longestDurationSec: s.longest_duration_sec ?? null,
    ataxiaLevel: s.ataxia_level ?? null,
    sodiumChannelBlockerFlag: !!s.sodium_channel_blocker_flag,
    rescueMedAdministered: !!s.rescue_med_administered,
    rescueMedDetail: s.rescue_med_detail ?? '',
    note: s.note ?? '',
    private: !!s.is_private,
  }))

  const rescuePlans = db.prepare('SELECT * FROM rescue_plans WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((rp) => ({
    id: `rp-${rp.id}`,
    planName: rp.plan_name,
    clusterRuleText: rp.cluster_rule_text,
    durationRuleText: rp.duration_rule_text,
    ommayaInfectionRule: rp.ommaya_infection_rule,
    contraindicatedDrugsText: rp.contraindicated_drugs_text,
    primaryRescueDrug: rp.primary_rescue_drug,
    doseAndRoute: rp.dose_and_route,
    secondDoseRule: rp.second_dose_rule ?? '',
    callEmergencyRule: rp.call_emergency_rule,
    emergencyPhone: rp.emergency_phone ?? '',
    preferredHospital: rp.preferred_hospital ?? '',
    neurologistContact: rp.neurologist_contact ?? '',
    updateDate: rp.update_date ?? '',
  }))

  const octRetinaLogs = db.prepare('SELECT * FROM oct_retina_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((oc) => ({
    id: `oc-${oc.id}`,
    loggedOn: oc.logged_on,
    fovealThicknessUm: oc.foveal_thickness_um ?? null,
    macularFindingsText: oc.macular_findings_text ?? '',
    ergWaveText: oc.erg_wave_text ?? '',
    visualAcuityText: oc.visual_acuity_text ?? '',
    fundusPhotoRef: oc.fundus_photo_ref ?? '',
    org: oc.org ?? '',
    note: oc.note ?? '',
    private: !!oc.is_private,
  }))

  const devFunctionalLogs = db.prepare('SELECT * FROM dev_functional_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((df) => ({
    id: `df-${df.id}`,
    assessedOn: df.assessed_on,
    cln2MlTotalScore: df.cln2_ml_total_score ?? null,
    cln2MotorScore: df.cln2_motor_score ?? null,
    cln2LanguageScore: df.cln2_language_score ?? null,
    plasmaNflVal: df.plasma_nfl_val ?? null,
    restingHrTempIdx: df.resting_hr_temp_idx ?? null,
    swallowingStatusText: df.swallowing_status_text ?? '',
    mobilityStatusText: df.mobility_status_text ?? '',
    assessedOrg: df.assessed_org ?? '',
    note: df.note ?? '',
    private: !!df.is_private,
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((v) => ({
    id: `vp-${v.id}`,
    itemKind: v.item_kind,
    content: v.content,
    sourceRef: v.source_ref ?? '',
    selectedForExport: !!v.selected_for_export,
    addedOn: v.added_on ?? null,
    answered: v.answered_on != null,
    private: !!v.is_private,
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((f) => ({
    id: `feel-${f.id}`,
    kind: f.kind,
    notedOn: f.noted_on,
    topic: f.topic ?? '',
    body: f.body,
    author: f.author ?? '',
    private: !!f.is_private,
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY rowid').all(key).map((r) => ({
    id: `rep-${r.id}`,
    reportDate: r.report_date ?? null,
    reportType: r.report_type,
    org: r.org ?? '',
    summaryText: r.summary_text ?? '',
    fullText: r.full_text ?? '',
    filePath: r.file_path ?? '',
    private: !!r.is_private,
  }))

  const docs = db.prepare('SELECT * FROM external_docs WHERE profile_key = ? ORDER BY rowid').all(key).map((d) => ({
    id: `doc-${d.id}`,
    title: d.doc_title,
    docType: d.doc_type ?? '',
    filePath: d.file_path ?? '',
    private: !!d.is_private,
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(key).map((h) => ({
    id: `h-${h.id}`,
    hospitalName: h.hospital_name,
    department: h.department ?? '',
    primaryPhysician: h.primary_physician ?? '',
    addressText: h.address_text ?? '',
    emergencyDeptPhone: h.emergency_dept_phone ?? '',
    lastVisitDate: h.last_visit_date ?? null,
  }))

  const savedTrials = db.prepare('SELECT nct_id FROM saved_trials WHERE profile_key = ? ORDER BY rowid').all(key).map((r) => r.nct_id)

  return {
    id: key,
    name: pr.name || '',
    ageYears: pr.age_years ?? null,
    tag: pr.meta || '',
    headline: pr.headline || '',
    anchorDate: pr.anchor_date ?? null,
    anchorLabel: pr.anchor_label ?? null,
    actionPlan: pr.action_plan ?? null,
    isDemo: !!pr.is_demo,
    nclEvaluation,
    ommayaRecords,
    treatments,
    labs,
    myoclonusLogs,
    rescuePlans,
    octRetinaLogs,
    devFunctionalLogs,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
}

export function readBootstrap(db) {
  const seed = loadDemoSeed()
  const rows = db.prepare('SELECT * FROM subjects ORDER BY rowid').all()
  const today = new Date()
  const todayText = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  return {
    TODAY: todayText,
    METRIC_GROUPS: seed.METRIC_GROUPS,
    METRIC_DEFS: readMetricDefs(db),
    TRIAL_SNAPSHOT_META: seed.TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: seed.TRIAL_SAMPLES,
    profiles: rows.map((pr) => readSubject(db, pr)),
  }
}

export function bootstrapForExit(db, exit = 'full') {
  const full = readBootstrap(db)
  if (exit === 'dashboard' || exit === 'export' || exit === 'ai') {
    return stripPrivateFromBootstrap(full)
  }
  return full
}

export function readDerivedStatus(db, profileKey, today = '2026-11-25') {
  const pr = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!pr) return null
  const subj = readSubject(db, pr)
  const dayGap = (a, b) => (a && b ? Math.round((Date.parse(`${b}T00:00:00`) - Date.parse(`${a}T00:00:00`)) / 86400000) : null)
  const publicLabs = filterPublicRecords(subj.labs)
  const latestTpp1 = publicLabs.filter((l) => l.metricKey === 'TPP1_ENZYME_ACTIVITY').sort((a, b) => String(a.date).localeCompare(String(b.date))).pop()
  const latestCln2Ml = publicLabs.filter((l) => l.metricKey === 'CLN2_ML_SCORE').sort((a, b) => String(a.date).localeCompare(String(b.date))).pop()
  const latestMyo = publicLabs.filter((l) => l.metricKey === 'MYOCLONIC_SEIZURE_WEEK').sort((a, b) => String(a.date).localeCompare(String(b.date))).pop()
  const latestNfl = publicLabs.filter((l) => l.metricKey === 'PLASMA_NFL_PG').sort((a, b) => String(a.date).localeCompare(String(b.date))).pop()
  return {
    profileKey,
    anchorDays: dayGap(subj.anchorDate, today),
    anchorLabel: subj.anchorLabel || null,
    latestTpp1: latestTpp1?.value ?? null,
    latestCln2Ml: latestCln2Ml?.value ?? null,
    latestMyo: latestMyo?.value ?? null,
    latestNfl: latestNfl?.value ?? null,
    privateCount: countPrivateRecords(subj),
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY rowid DESC').all()
    .map((r) => ({
      profileKey: r.profile_key,
      name: r.name,
      ageYears: r.age_years ?? null,
      meta: r.meta ?? null,
      isDemo: !!r.is_demo,
      createdOn: r.created_on ?? null,
    }))
}

export function createSubject(db, { name, meta, ageYears } = {}) {
  const clean = String(name || '').trim()
  if (!clean) throw new Error('请填写档案名（可以是患儿昵称）')
  if (clean.length > 40) throw new Error('档案名太长（≤40 字）')
  const key = 'local-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5)
  const today = new Date().toISOString().slice(0, 10)
  db.prepare('INSERT INTO subjects (profile_key, name, age_years, meta, headline, created_on, is_demo) VALUES (?,?,?,?,?,?,0)')
    .run(key, clean, ageYears != null ? Number(ageYears) : null, String(meta || '').trim() || null, '个人随访档案', today)
  return { profileKey: key, name: clean, isDemo: false, records: listSubjects(db) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '')
  const sub = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!sub || sub.is_demo) {
    return { deleted: null, reason: '不存在或演示档案不可删除', records: listSubjects(db) }
  }
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ? AND is_demo = 0').run(key)
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
  return { deleted: key, records: listSubjects(db) }
}

export function saveHospital(db, { profileKey, hospitalName, name, department, dept, primaryPhysician, contact, addressText } = {}) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const hName = String(hospitalName || name || '').trim()
  if (!hName) throw new Error('医院名称为必填')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, hospital_name, department, primary_physician, address_text, last_visit_date, is_private) VALUES (?,?,?,?,?,?,0)')
    .run(key, hName, String(department || dept || ''), String(primaryPhysician || contact || ''), String(addressText || ''), today)
  return { ok: true, id: Number(info.lastInsertRowid), records: listSubjects(db) }
}

export function addRecord(db, { kind, profileKey, payload = {}, private: isPrivate } = {}) {
  const cleanKey = String(profileKey || '').trim()
  if (!cleanKey) throw new Error('缺少 profileKey')
  const sub = db.prepare('SELECT profile_key FROM subjects WHERE profile_key = ?').get(cleanKey)
  if (!sub) throw new Error('档案不存在：' + cleanKey)
  const P = payload || {}
  const priv = isPrivate ? 1 : 0
  const today = new Date().toISOString().slice(0, 10)
  let info

  if (kind === 'lab') {
    if (!P.date || P.value == null) throw new Error('评估/化验日期与数值为必填项')
    let mKey = P.metricKey
    if (!mKey && P.metric) {
      const mdef = db.prepare('SELECT key FROM metric_defs WHERE key = ? OR title = ?').get(String(P.metric), String(P.metric))
      if (!mdef) throw new Error('未知指标：' + P.metric)
      mKey = mdef.key
    }
    if (!mKey) throw new Error('缺少 metricKey 或 metric')
    info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, unit, ref_low, ref_high, method, org, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, mKey, P.date, P.carePhase ?? null, Number(P.value), P.unit ?? null, P.refLow ?? null, P.refHigh ?? null, P.method ?? null, P.org ?? null, priv, P.note ?? null)
  } else if (kind === 'myoclonus' || kind === 'seizure') {
    if (!P.loggedOn) throw new Error('肌阵挛发作记录日期为必填项')
    info = db.prepare(`INSERT INTO myoclonus_logs
      (profile_key, logged_on, myoclonic_count, generalized_seizure_count, seizure_types_observed, longest_duration_sec, ataxia_level, sodium_channel_blocker_flag, rescue_med_administered, rescue_med_detail, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, Number(P.myoclonicCount || 0), Number(P.generalizedSeizureCount || 0), P.seizureTypesObserved ?? null, P.longestDurationSec ?? null, P.ataxiaLevel ?? null, P.sodiumChannelBlockerFlag ? 1 : 0, P.rescueMedAdministered ? 1 : 0, P.rescueMedDetail ?? null, P.note ?? null, priv)
  } else if (kind === 'ommaya' || kind === 'icv') {
    if (!P.infusionDate) throw new Error('Ommaya 输注记录日期为必填项')
    info = db.prepare(`INSERT INTO ommaya_icv_records
      (profile_key, infusion_date, timepoint_label, drug_name, dose_mg, route_text, csf_wbc_val, csf_protein_val, csf_appearance_text, reservoir_site_text, vital_signs_text, hospital_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
      .run(cleanKey, P.infusionDate, P.timepointLabel || '随访输注', P.drugName || '塞利培酶 α', Number(P.doseMg || 300), P.routeText || 'ICV 脑室囊输注', P.csfWbcVal ?? null, P.csfProteinVal ?? null, P.csfAppearanceText ?? null, P.reservoirSiteText ?? null, P.vitalSignsText ?? null, P.hospitalOrg ?? null, P.note ?? null, today)
  } else if (kind === 'treatment' || kind === 'treat') {
    if (!P.startDate || !P.title) throw new Error('治疗开始日期与名称为必填项')
    info = db.prepare(`INSERT INTO treatment_courses
      (profile_key, course_kind, title, regimen_text, start_date, end_date, dose_text, titrate_speed_text, tolerance_notes, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(cleanKey, P.courseKind || 'icv_ert', P.title, P.regimenText ?? null, P.startDate, P.endDate ?? null, P.doseText ?? null, P.titrateSpeedText ?? null, P.toleranceNotes ?? null, P.statusText ?? '进行中', P.org ?? null, P.note ?? null, priv, today)
  } else if (kind === 'rescue') {
    if (!P.planName || !P.primaryRescueDrug) throw new Error('预案名称与急救药为必填项')
    info = db.prepare(`INSERT INTO rescue_plans
      (profile_key, plan_name, cluster_rule_text, duration_rule_text, ommaya_infection_rule, contraindicated_drugs_text, primary_rescue_drug, dose_and_route, second_dose_rule, call_emergency_rule, emergency_phone, preferred_hospital, neurologist_contact, update_date, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,1)`)
      .run(cleanKey, P.planName, P.clusterRuleText || '', P.durationRuleText || '', P.ommayaInfectionRule || '', P.contraindicatedDrugsText || '', P.primaryRescueDrug, P.doseAndRoute || '', P.secondDoseRule ?? null, P.callEmergencyRule || '', P.emergencyPhone ?? null, P.preferredHospital ?? null, P.neurologistContact ?? null, today)
  } else if (kind === 'oct_retina' || kind === 'oct') {
    if (!P.loggedOn) throw new Error('OCT 检查日期为必填项')
    info = db.prepare(`INSERT INTO oct_retina_logs
      (profile_key, logged_on, foveal_thickness_um, macular_findings_text, erg_wave_text, visual_acuity_text, fundus_photo_ref, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.fovealThicknessUm ?? null, P.macularFindingsText ?? null, P.ergWaveText ?? null, P.visualAcuityText ?? null, P.fundusPhotoRef ?? null, P.org ?? null, P.note ?? null, priv)
  } else if (kind === 'dev_functional' || kind === 'cln2_ml') {
    if (!P.assessedOn) throw new Error('功能评分日期为必填项')
    info = db.prepare(`INSERT INTO dev_functional_logs
      (profile_key, assessed_on, cln2_ml_total_score, cln2_motor_score, cln2_language_score, plasma_nfl_val, resting_hr_temp_idx, swallowing_status_text, mobility_status_text, assessed_org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.assessedOn, P.cln2MlTotalScore ?? null, P.cln2MotorScore ?? null, P.cln2LanguageScore ?? null, P.plasmaNflVal ?? null, P.restingHrTempIdx ?? null, P.swallowingStatusText ?? null, P.mobilityStatusText ?? null, P.assessedOrg ?? null, P.note ?? null, priv)
  } else if (kind === 'visit_prep' || kind === 'q') {
    if (!P.content && !P.question) throw new Error('问题内容为必填项')
    info = db.prepare('INSERT INTO visit_prep_items (profile_key, item_kind, content, source_ref, selected_for_export, added_on, is_private, ver) VALUES (?,?,?,?,1,?,?,1)')
      .run(cleanKey, P.itemKind || 'question', P.content || P.question, P.sourceRef ?? null, P.addedOn ?? today, priv)
  } else if (kind === 'report') {
    if (!P.summaryText && !P.title) throw new Error('报告内容为必填项')
    info = db.prepare('INSERT INTO reports (profile_key, report_date, report_type, org, summary_text, full_text, file_path, is_private, created_on) VALUES (?,?,?,?,?,?,?,?,?)')
      .run(cleanKey, P.reportDate ?? today, P.reportType || 'ommaya_csf', P.org ?? null, P.summaryText || P.title, P.fullText ?? null, P.filePath ?? null, priv, today)
  } else if (kind === 'feelings' || kind === 'feel' || kind === 'family') {
    if (!P.body) throw new Error('感受内容为必填项')
    const feelPriv = isPrivate === false ? 0 : 1
    info = db.prepare('INSERT INTO feelings_logs (profile_key, kind, noted_on, topic, body, author, is_private, ver) VALUES (?,?,?,?,?,?,?,1)')
      .run(cleanKey, P.kind || (kind === 'family' ? 'family' : 'feel'), P.notedOn ?? today, P.topic ?? null, P.body, P.author ?? '家长', feelPriv)
  } else {
    throw new Error('不支持的记录类型：' + kind)
  }
  return { ok: true, id: Number(info.lastInsertRowid), kind }
}

export { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords }
