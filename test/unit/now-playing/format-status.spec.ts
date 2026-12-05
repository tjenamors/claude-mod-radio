import { test } from 'node:test'
import assert from 'node:assert/strict'

import { formatStatus } from '../../../lib/now-playing/format-status'

const song = { id: 'x', artist: 'Motörhead', title: 'Ace of Spades', playedAt: 0, elapsed: 0, remaining: 0 }

test('the status line names the station, the artist and the title', () => {
  assert.equal(formatStatus({ isOnline: true, song }), '♪ TjenaMors Radio: Motörhead – Ace of Spades')
})

test('a song without an artist shows its title alone', () => {
  assert.equal(formatStatus({ isOnline: true, song: { ...song, artist: '' } }), '♪ TjenaMors Radio: Ace of Spades')
})

test('nothing on air clears the line', () => {
  assert.equal(formatStatus({ isOnline: false, song: undefined }), undefined)
  assert.equal(formatStatus({ isOnline: true, song: undefined }), undefined)
})
