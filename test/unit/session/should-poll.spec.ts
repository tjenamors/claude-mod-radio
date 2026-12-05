import { test } from 'node:test'
import assert from 'node:assert/strict'

import { shouldPoll } from '../../../lib/session/should-poll'

const OFF = { isAutostart: false, isNowPlaying: false, favorites: [] }

test('asks the station only in a session someone sits in, and only when a feature needs it', () => {
  assert.equal(shouldPoll(OFF, { isInteractive: true }), false)
  assert.equal(shouldPoll({ ...OFF, isNowPlaying: true }, { isInteractive: true }), true)
  assert.equal(shouldPoll({ ...OFF, favorites: ['T'] }, { isInteractive: true }), true)
  assert.equal(shouldPoll({ ...OFF, isNowPlaying: true, favorites: ['T'] }, { isInteractive: false }), false)
})
