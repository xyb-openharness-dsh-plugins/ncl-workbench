import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeApiBase, validateApiBase, buildApiUrl, guardStartupApiBase, detectForm } from '../lib/api-base.js'

test('apiBase 契约：双形态路径拼接与非法前缀拦截', () => {
  assert.equal(normalizeApiBase(''), '')
  assert.equal(normalizeApiBase('/api/ncl/'), '/api/ncl')
  assert.equal(validateApiBase('/api/ncl').ok, true)
  assert.equal(validateApiBase('/api/ncl/api').ok, false)
  assert.equal(validateApiBase('https://example.com').ok, false)
  assert.equal(buildApiUrl('/api/ncl', '/api/bootstrap'), '/api/ncl/api/bootstrap')
  assert.equal(detectForm(''), 'standalone')
  assert.equal(detectForm('/api/ncl'), 'hosted')
  assert.equal(guardStartupApiBase('/api/ncl').ok, true)
  assert.equal(guardStartupApiBase('/api').ok, false)
})
