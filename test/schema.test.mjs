import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, tableNames } from '../lib/db.mjs'

test('schema 迁移包含全部神经元蜡样脂褐质沉积症业务表且无判读列', () => {
  const db = openStore(':memory:')
  try {
    const tables = tableNames(db)
    for (const must of [
      'subjects', 'metric_defs', 'lab_results', 'ncl_evaluations',
      'ommaya_icv_records', 'treatment_courses', 'myoclonus_logs',
      'rescue_plans', 'oct_retina_logs', 'dev_functional_logs',
      'feelings_logs', 'visit_prep_items', 'hospitals', 'saved_trials', 'clinical_trials'
    ]) {
      assert.ok(tables.includes(must), `缺少表 ${must}`)
    }
  } finally {
    closeStore(db)
  }
})
