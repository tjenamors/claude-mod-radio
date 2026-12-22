import { test } from 'node:test'
import assert from 'node:assert/strict'

import { readOptions } from '../../../lib/config/read-options'

const OFF = { isAutostart: false, isNowPlaying: false, favorites: [] }

test('a switch is on only when set to true', () => {
  assert.deepEqual(readOptions({ radioAutostart: true }), { ...OFF, isAutostart: true })
  assert.deepEqual(readOptions({ radioNowPlaying: true }), { ...OFF, isNowPlaying: true })
  assert.deepEqual(readOptions({ radioAutostart: 'true', radioNowPlaying: 1 }), OFF)
  assert.deepEqual(readOptions({}), OFF)
})

test('favorites are the three favorite fields, trimmed, the empty ones left out', () => {
  const raw = { radioFavorite1: ' Ace of Spades ', radioFavorite2: '', radioFavorite3: 'Motörhead - Overkill' }
  assert.deepEqual(readOptions(raw), { ...OFF, favorites: ['Ace of Spades', 'Motörhead - Overkill'] })
  assert.deepEqual(readOptions({ radioFavorite1: 42, radioFavorite2: '   ', radioFavorite4: 'ignored' }), OFF)
})
