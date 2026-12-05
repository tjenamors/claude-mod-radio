import { test } from 'node:test'
import assert from 'node:assert/strict'

import { readOptions } from '../../../lib/config/read-options'

const OFF = { isAutostart: false, isNowPlaying: false, favorites: [] }

test('a switch is on only when set to true', () => {
  assert.deepEqual(readOptions({ autostart: true }), { ...OFF, isAutostart: true })
  assert.deepEqual(readOptions({ nowPlaying: true }), { ...OFF, isNowPlaying: true })
  assert.deepEqual(readOptions({ autostart: 'true', nowPlaying: 1 }), OFF)
  assert.deepEqual(readOptions({}), OFF)
})

test('favorites are the three favorite fields, trimmed, the empty ones left out', () => {
  assert.deepEqual(readOptions({ favorite1: ' Ace of Spades ', favorite2: '', favorite3: 'Motörhead - Overkill' }), {
    ...OFF,
    favorites: ['Ace of Spades', 'Motörhead - Overkill'],
  })
  assert.deepEqual(readOptions({ favorite1: 42, favorite2: '   ', favorite4: 'ignored' }), OFF)
})
