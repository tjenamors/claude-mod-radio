import { test } from 'node:test'
import assert from 'node:assert/strict'

import { fallbackReply } from '../../../lib/reply/fallback-reply'

test('a failed mod still hands over the link', () => {
  assert.equal(fallbackReply(),
    'Could not open a browser (the radio mod failed). Open TjenaMors Radio yourself: https://tjenamors.se/')
})
