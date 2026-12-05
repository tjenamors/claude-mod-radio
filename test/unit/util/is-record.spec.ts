import { test } from 'node:test'
import assert from 'node:assert/strict'

import { isRecord } from '../../../lib/util/is-record'

test('only a plain object is a record', () => {
  assert.equal(isRecord({}), true)
  assert.equal(isRecord({ a: 1 }), true)
  assert.equal(isRecord(null), false)
  assert.equal(isRecord([]), false)
  assert.equal(isRecord('x'), false)
  assert.equal(isRecord(undefined), false)
})
