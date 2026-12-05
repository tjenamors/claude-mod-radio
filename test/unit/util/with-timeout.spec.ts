import { test } from 'node:test'
import assert from 'node:assert/strict'

import { withTimeout } from '../../../lib/util/with-timeout'

const never = new Promise<string>(() => {})

test('a promise that settles first wins, and its rejection passes through', async () => {
  const slept: number[] = []
  const sleep = (ms: number) => {
    slept.push(ms)
    return never.then(() => undefined)
  }
  assert.equal(await withTimeout(Promise.resolve('song'), sleep, 5, 'slow'), 'song')
  await assert.rejects(withTimeout(Promise.reject(new Error('down')), sleep, 5, 'slow'), /down/)
  assert.deepEqual(slept, [5, 5])
})

test('a promise that never settles is cut off when the wait ends', async () => {
  await assert.rejects(withTimeout(never, async () => undefined, 10_000, 'now playing: timed out'), /timed out/)
})

test('a wait that itself fails still ends the race as a timeout', async () => {
  await assert.rejects(
    withTimeout(never, async () => { throw new Error('clock refused') }, 1, 'now playing: timed out'),
    /timed out/,
  )
})
