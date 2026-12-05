import { test } from 'node:test'
import assert from 'node:assert/strict'

import { shouldAutostart } from '../../../lib/session/should-autostart'

test('opens on start when turned on, in an interactive session', () => {
  assert.equal(shouldAutostart({ isAutostart: true, isNowPlaying: false, favorites: [] }, { isInteractive: true }), true)
})

test('never when turned off or headless', () => {
  assert.equal(shouldAutostart({ isAutostart: false, isNowPlaying: false, favorites: [] }, { isInteractive: true }), false)
  assert.equal(shouldAutostart({ isAutostart: true, isNowPlaying: false, favorites: [] }, { isInteractive: false }), false)
})
