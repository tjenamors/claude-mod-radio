import { test } from 'node:test'
import assert from 'node:assert/strict'

import { isFreshPlay } from '../../../lib/favorites/is-fresh-play'
import { playKey } from '../../../lib/favorites/play-key'

const song = { id: 'abc', artist: 'A', title: 'T', playedAt: 1764936000, elapsed: 0, remaining: 0 }

test('one play of one song has one key; the same song played again later has another', () => {
  assert.equal(playKey(song), 'abc@1764936000')
  assert.notEqual(playKey({ ...song, playedAt: 1764939600 }), playKey(song))
})

test('a play counts as just started for its first 30 seconds', () => {
  assert.equal(isFreshPlay({ ...song, elapsed: 30 }), true)
  assert.equal(isFreshPlay({ ...song, elapsed: 31 }), false)
})
