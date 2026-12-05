import { test } from 'node:test'
import assert from 'node:assert/strict'

import { nextPollDelay } from '../../../lib/now-playing/next-poll-delay'

const playing = (remaining: number) => ({
  isOnline: true,
  song: { id: 'x', artist: 'A', title: 'T', playedAt: 0, elapsed: 0, remaining },
})

test('asks again just after the song ends, kept between 15 seconds and 2 minutes', () => {
  assert.equal(nextPollDelay(playing(60), 0), 63_000)
  assert.equal(nextPollDelay(playing(0), 0), 15_000)
  assert.equal(nextPollDelay(playing(3600), 0), 120_000)
})

test('nothing on air asks again in a minute', () => {
  assert.equal(nextPollDelay({ isOnline: false, song: undefined }, 0), 60_000)
})

test('failures back off from 30 seconds, doubling, to at most 5 minutes', () => {
  assert.deepEqual(
    [1, 2, 3, 4, 5, 9].map((n) => nextPollDelay(undefined, n)),
    [30_000, 60_000, 120_000, 240_000, 300_000, 300_000],
  )
})
