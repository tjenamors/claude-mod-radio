import { test } from 'node:test'
import assert from 'node:assert/strict'

import { claimFavoritePlay } from '../../../lib/host/claim-favorite-play'

/** A $.store shared by sessions, and a clock that records its sleeps and lets a test act during one. */
const host = (initial?: unknown, duringSettle?: (store: Map<string, unknown>) => void) => {
  const store = new Map<string, unknown>(initial === undefined ? [] : [['radioFavoritePlay', initial]])
  const sleeps: number[] = []
  const $ = {
    store: {
      get: async (key: 'radioFavoritePlay') => store.get(key),
      set: async (key: 'radioFavoritePlay', value: unknown) => void store.set(key, value),
    },
    clock: {
      sleep: async (ms: number) => {
        sleeps.push(ms)
        if (sleeps.length === 2) duringSettle?.(store)
      },
    },
  }
  return { $, store, sleeps }
}

const random = () => 0.5

test('the first session to see a play claims it, after a jittered wait and a settle', async () => {
  const { $, store, sleeps } = host()
  assert.equal(await claimFavoritePlay($, 'abc@1', 1_500, random), true)
  const claim = store.get('radioFavoritePlay') as { key: string; token: string }
  assert.equal(claim.key, 'abc@1')
  assert.match(claim.token, /^i-[0-9a-z]+$/)
  assert.deepEqual(sleeps, [750, 500])
})

test('a session given no jitter looks at once, so it wins against sessions that wait', async () => {
  const { $, sleeps } = host()
  assert.equal(await claimFavoritePlay($, 'abc@1', 0, random), true)
  assert.deepEqual(sleeps, [0, 500])
})

test('a token never comes out empty, whatever the random source gives', async () => {
  const { $, store } = host()
  assert.equal(await claimFavoritePlay($, 'abc@1', 0, () => 0), true)
  assert.notEqual((store.get('radioFavoritePlay') as { token: string }).token, '')
})

test('a play already claimed (by another session, or before a reload) is not claimed again', async () => {
  const { $, sleeps } = host({ key: 'abc@1', token: 'other' })
  assert.equal(await claimFavoritePlay($, 'abc@1', 1_500, random), false)
  assert.deepEqual(sleeps, [750])
})

test('an older play or an unreadable entry does not stand in the way', async () => {
  assert.equal(await claimFavoritePlay(host({ key: 'abc@0', token: 'x' }).$, 'abc@1', 1_500, random), true)
  assert.equal(await claimFavoritePlay(host('junk').$, 'abc@1', 1_500, random), true)
})

test('a session whose write was overwritten while it settled loses the claim', async () => {
  const { $ } = host(undefined, (store) => store.set('radioFavoritePlay', { key: 'abc@1', token: 'other' }))
  assert.equal(await claimFavoritePlay($, 'abc@1', 1_500, random), false)
  const cleared = host(undefined, (store) => store.delete('radioFavoritePlay'))
  assert.equal(await claimFavoritePlay(cleared.$, 'abc@1', 1_500, random), false)
})
