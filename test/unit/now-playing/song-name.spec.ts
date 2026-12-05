import { test } from 'node:test'
import assert from 'node:assert/strict'

import { songName } from '../../../lib/now-playing/song-name'

const song = { id: 'x', artist: 'Motörhead', title: 'Ace of Spades', playedAt: 0, elapsed: 0, remaining: 0 }

test('a song is named "Artist – Title", or its title alone without an artist', () => {
  assert.equal(songName(song), 'Motörhead – Ace of Spades')
  assert.equal(songName({ ...song, artist: '' }), 'Ace of Spades')
})
