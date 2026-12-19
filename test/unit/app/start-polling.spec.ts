import { test } from 'node:test'
import assert from 'node:assert/strict'

import { startPolling } from '../../../lib/app/start-polling'
import { exited } from '../../support/fake-runner'
import { stateHost } from '../../support/state-host'

const ON_AIR = JSON.stringify({
  is_online: true,
  now_playing: { played_at: 1, elapsed: 2, remaining: 60, song: { id: 'abc', artist: 'Motörhead', title: 'Overkill' } },
})

/** A host whose timers wait until the test fires them, and whose station answers from `answers` in turn. */
const host = (answers: Array<string | Error>) => {
  const { state } = stateHost()
  const seen = {
    urls: [] as string[],
    status: [] as Array<string | undefined>,
    timers: [] as Array<{ ms: number; fn: () => void }>,
    toasts: [] as string[],
    argv: [] as Array<readonly string[]>,
  }
  const store = new Map<string, unknown>()
  const $ = {
    state,
    store: {
      get: async (key: 'radioFavoritePlay') => store.get(key),
      set: async (key: 'radioFavoritePlay', value: unknown) => void store.set(key, value),
    },
    clock: {
      // Short waits (the favorite claim) pass at once; the 10 s fetch limit never runs out.
      sleep: (ms: number) => (ms < 10_000 ? Promise.resolve() : new Promise<void>(() => {})),
      after: (ms: number, fn: () => void) => {
        seen.timers.push({ ms, fn })
        return { cancel: () => {} }
      },
    },
    http: {
      fetch: async (url: string) => {
        seen.urls.push(url)
        const answer = answers.shift() ?? new Error('no more answers')
        if (answer instanceof Error) throw answer
        return { status: 200, ok: true, text: answer }
      },
    },
    process: {
      run: async (argv: readonly string[]) => {
        seen.argv.push(argv)
        return exited(0, argv[0] === 'uname' ? 'Darwin\n' : '')
      },
    },
    env: { get: async () => undefined },
    session: { surfaces: async () => ['terminal'] },
    ui: {
      status: (text: string | undefined) => void seen.status.push(text),
      toast: (text: string) => void seen.toasts.push(text),
    },
  }
  return { $, seen }
}

const settle = () => new Promise((resolve) => setImmediate(resolve))
const OPTIONS = { isAutostart: false, isNowPlaying: true, favorites: [] as string[] }
const INTERACTIVE = { isInteractive: true }

test('polls the station, shows the song and schedules the next ask from the song\'s end', async () => {
  const { $, seen } = host([ON_AIR, new Error('offline')])
  startPolling($, OPTIONS, INTERACTIVE)
  await settle()
  assert.deepEqual(seen.status, ['♪ TjenaMors Radio: Motörhead – Overkill'])
  assert.deepEqual(seen.timers.map((one) => one.ms), [63_000])

  seen.timers[0]?.fn()
  await settle()
  assert.deepEqual(seen.status.at(-1), undefined)
  assert.deepEqual(seen.timers.map((one) => one.ms), [63_000, 30_000])
  assert.equal(seen.urls.length, 2)
})

test('a favorite that starts opens the radio', async () => {
  const { $, seen } = host([ON_AIR])
  startPolling($, { ...OPTIONS, isNowPlaying: false, favorites: ['overkill'] }, INTERACTIVE, () => 0)
  await settle()
  await settle()
  assert.deepEqual(seen.argv.at(-1), ['open', 'https://tjenamors.se/'])
  assert.equal(seen.toasts.length, 1)
})

test('nothing asked for, or nobody there: no request, and a status line left from before is cleared', async () => {
  const off = host([ON_AIR])
  startPolling(off.$, { ...OPTIONS, isNowPlaying: false }, INTERACTIVE)
  const headless = host([ON_AIR])
  startPolling(headless.$, OPTIONS, { isInteractive: false })
  await settle()
  assert.deepEqual([...off.seen.urls, ...headless.seen.urls], [])
  assert.deepEqual(off.seen.status, [undefined])
})

test('a host that refuses to schedule ends the polling quietly', async () => {
  const { $, seen } = host([ON_AIR])
  const refusing = { ...$, clock: { ...$.clock, after: () => { throw new Error('refused') } } }
  assert.doesNotThrow(() => startPolling(refusing, OPTIONS, INTERACTIVE))
  await settle()
  assert.equal(seen.urls.length, 1)
})
