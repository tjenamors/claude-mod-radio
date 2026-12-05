import { test } from 'node:test'
import assert from 'node:assert/strict'

import { normalizeSongText } from '../../../lib/favorites/normalize-song-text'

test('case, spacing and the kind of dash do not matter', () => {
  assert.equal(normalizeSongText('  MOTÖRHEAD –  Ace   of Spades '), 'motörhead - ace of spades')
  assert.equal(normalizeSongText('Motörhead—Ace of Spades'), 'motörhead - ace of spades')
})

test('a composed and a decomposed letter are the same letter', () => {
  assert.equal(normalizeSongText('Motörhead'), normalizeSongText('Motörhead'))
})
