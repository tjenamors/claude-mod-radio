import { test } from 'node:test'
import assert from 'node:assert/strict'

import { matchFavorite } from '../../../lib/favorites/match-favorite'

const song = { id: 'x', artist: 'Motörhead', title: 'Ace of Spades', playedAt: 0, elapsed: 0, remaining: 0 }

test('a favorite is the title, or "Artist - Title", in any case', () => {
  assert.equal(matchFavorite(['ace of spades'], song), 'ace of spades')
  assert.equal(matchFavorite(['Other', 'MOTÖRHEAD - Ace of Spades'], song), 'MOTÖRHEAD - Ace of Spades')
})

test('part of a name is not a match: an artist alone never matches every song of theirs', () => {
  assert.equal(matchFavorite(['Motörhead'], song), undefined)
  assert.equal(matchFavorite(['Spades'], song), undefined)
  assert.equal(matchFavorite([], song), undefined)
})
