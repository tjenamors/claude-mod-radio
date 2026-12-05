import { test } from 'node:test'
import assert from 'node:assert/strict'

import { formatFavoriteReply } from '../../../lib/reply/format-favorite-reply'

const SITE = 'https://tjenamors.se/'

test('says the favorite is on, and how opening the radio went', () => {
  assert.equal(formatFavoriteReply('Motörhead – Ace of Spades', { isOpened: true, url: SITE }),
    `Your favorite is on TjenaMors Radio: Motörhead – Ace of Spades. Opened TjenaMors Radio in your browser: ${SITE}`)
})

test('with the radio already open this session, it only says the favorite is on', () => {
  assert.equal(formatFavoriteReply('Ace of Spades', undefined), 'Your favorite is on TjenaMors Radio: Ace of Spades.')
})
