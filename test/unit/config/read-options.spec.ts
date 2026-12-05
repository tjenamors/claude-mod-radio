import { test } from 'node:test'
import assert from 'node:assert/strict'

import { readOptions } from '../../../lib/config/read-options'

test('autostart is on only when set to true', () => {
  assert.deepEqual(readOptions({ autostart: true }), { isAutostart: true })
  assert.deepEqual(readOptions({ autostart: false }), { isAutostart: false })
  assert.deepEqual(readOptions({ autostart: 'true' }), { isAutostart: false })
  assert.deepEqual(readOptions({}), { isAutostart: false })
})
