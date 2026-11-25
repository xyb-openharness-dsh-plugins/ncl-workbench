import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, bootstrapForExit, readDerivedStatus, addRecord } from '../lib/db.mjs'

test('私密记录三出口隔离（dashboard / export / ai 均零泄漏）', () => {
  const db = openStore(':memory:')
  try {
    seedDemoData(db)
    addRecord(db, {
      kind: 'feelings',
      profileKey: 'profile-a',
      payload: { topic: '家庭私密心路', body: '家庭私密心路历程，不随访导出', isPrivate: true },
    })

    for (const exit of ['dashboard', 'export', 'ai']) {
      const out = bootstrapForExit(db, exit)
      const h = out.profiles.find((p) => p.id === 'profile-a')
      assert.ok(h)
      assert.equal(h.feelings.some((f) => f.private || f.is_private || f.isPrivate), false, `${exit} 出口不得包含私密感受`)
      assert.equal(h.feelings.length, 0)
      assert.equal(h.privateCount, 3)
    }

    const derived = readDerivedStatus(db, 'profile-a', '2026-11-25')
    assert.ok(derived.latestTpp1 != null)
    assert.ok(derived.latestCln2Ml != null)
    assert.ok(derived.privateCount >= 1)
  } finally {
    closeStore(db)
  }
})
