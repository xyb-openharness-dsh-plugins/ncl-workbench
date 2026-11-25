import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Workbench } from '../dsh/workbench.js'
import { parseLocalText, resolveMineruToken } from '../dsh/mineru.js'

test('MinerU 本机抽取（8 项 NCL 核心指标）、候选队列核对与重复冲突分流', () => {
  const parsed = parseLocalText('2026-11-20\nTPP1酶活性: 0.12 nmol/h/mg\nHamburg评分: 3 分\n每周肌阵挛频次: 8 次/周\n脑脊液白细胞计数: 2 ×10⁶/L')
  assert.equal(parsed.length, 4)
  assert.equal(parsed[0].code, 'TPP1_ENZYME_ACTIVITY')
  assert.equal(parsed[3].code, 'CSF_WBC_COUNT')

  const dir = mkdtempSync(join(tmpdir(), 'ncl-mineru-'))
  const tokenFile = join(dir, 'token')
  const wb = new Workbench({ root: dir, tokenFile })
  try {
    wb.open()
    const saved = wb.saveMineruToken({ token: 'sk-test-mineru-123456' })
    assert.equal(saved.saved, true)

    const resolved = resolveMineruToken({ tokenFile, env: { MINERU_TOKEN: 'env-fallback' } })
    assert.equal(resolved.source, 'file')

    const imp = wb.mineruImport({ files: [{ name: 'lab.txt', size: 120 }, { name: 'bad.exe', size: 10 }] })
    assert.equal(imp.accepted.length, 1)
    assert.equal(imp.rejected.length, 1)

    const ext = wb.mineruExtractLocal({ text: '2026-11-21\nTPP1酶活性: 0.15 nmol/h/mg\nHamburg评分: 3 分' })
    assert.equal(ext.candidates.length, 2)

    const ver = wb.mineruVerify({ profileKey: 'profile-a', acceptIds: ext.candidates.map((c) => c.sourceLocator) })
    assert.equal(ver.accepted.length, 2)
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
