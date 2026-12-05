import { test } from 'node:test'
import assert from 'node:assert/strict'

import { shouldAutostart } from '../../../lib/session/should-autostart'

test('opens on start when turned on, in an interactive session', () => {
  assert.equal(shouldAutostart({ isAutostart: true }, { isInteractive: true }), true)
})

test('never when turned off or headless', () => {
  assert.equal(shouldAutostart({ isAutostart: false }, { isInteractive: true }), false)
  assert.equal(shouldAutostart({ isAutostart: true }, { isInteractive: false }), false)
})
