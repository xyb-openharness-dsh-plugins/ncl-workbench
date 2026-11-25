import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 真实持久化 CRUD：新建档案、写入治疗事件与指标/化验、删除真实档案保护演示档案', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.profiles, 2)

    const created = createSubject(db, { name: '测试随访档案', ageYears: 4, meta: 'NCL 晚期婴儿型 TPP1 复合突变随访' })
    assert.ok(created.profileKey.startsWith('local-'))
    assert.equal(created.isDemo, false)

    const labRes = addRecord(db, {
      kind: 'lab',
      profileKey: created.profileKey,
      payload: { metricKey: 'TPP1_ENZYME_ACTIVITY', date: '2026-11-22', value: 0.12, unit: 'nmol/h/mg', carePhase: 'ICV治疗期', org: '国家儿童医学中心' },
    })
    assert.equal(labRes.ok, true)

    const trRes = addRecord(db, {
      kind: 'treatment',
      profileKey: created.profileKey,
      payload: { courseKind: 'icv_enzyme', title: '塞利培酶 α 300mg ICV 脑室输注', startDate: '2026-11-23', regimenText: '300mg Q2W 脑室储液囊持续泵入', statusText: '进行中' },
    })
    assert.equal(trRes.ok, true)

    const hospRes = saveHospital(db, { profileKey: created.profileKey, name: '国家儿童医学中心罕见病科', dept: '小儿神经科', contact: '5楼' })
    assert.equal(hospRes.ok, true)

    const boot = readBootstrap(db)
    const subj = boot.profiles.find((p) => p.id === created.profileKey)
    assert.ok(subj)
    assert.equal(subj.labs.length, 1)
    assert.equal(subj.labs[0].value, 0.12)
    assert.equal(subj.treatments.length, 1)
    assert.equal(subj.treatments[0].title, '塞利培酶 α 300mg ICV 脑室输注')
    assert.equal(subj.hospitals.length, 1)

    // 演示档案不可删除
    const denyDemo = deleteSubject(db, 'profile-a')
    assert.equal(denyDemo.deleted, null)

    // 真实档案可删除
    const delReal = deleteSubject(db, created.profileKey)
    assert.equal(delReal.deleted, created.profileKey)
  } finally {
    closeStore(db)
  }
})
