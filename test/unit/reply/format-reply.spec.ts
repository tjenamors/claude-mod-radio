import { test } from 'node:test'
import assert from 'node:assert/strict'

import { formatReply } from '../../../lib/reply/format-reply'

const SITE = 'https://tjenamors.se/'

test('an opened browser is confirmed with the URL', () => {
  assert.equal(formatReply({ isOpened: true, url: SITE }), `Opened TjenaMors Radio in your browser: ${SITE}`)
})

test('a failure says why and leaves the URL to open by hand', () => {
  assert.equal(formatReply({ isOpened: false, url: SITE, reason: 'no browser' }),
    `Could not open a browser (no browser). Open TjenaMors Radio yourself: ${SITE}`)
})
