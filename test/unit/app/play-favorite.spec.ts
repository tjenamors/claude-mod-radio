import { test } from 'node:test'
import assert from 'node:assert/strict'

import { playFavorite } from '../../../lib/app/play-favorite'
import { exited } from '../../support/fake-runner'
import { stateHost } from '../../support/state-host'

const SITE = 'https://tjenamors.se/'
const song = { id: 'abc', artist: 'Motörhead', title: 'Ace of Spades', playedAt: 1, elapsed: 3, remaining: 160 }

const host = (options: { opened?: boolean; claimedBy?: string } = {}) => {
  const { state } = stateHost(options.opened ? { radioOpened: true } : {})
  const store = new Map<string, unknown>(
    options.claimedBy ? [['radioFavoritePlay', { key: 'abc@1', token: options.claimedBy }]] : [],
  )
  const seen = { argv: [] as Array<readonly string[]>, toasts: [] as string[], sleeps: [] as number[] }
  const $ = {
    state,
    store: {
      get: async (key: 'radioFavoritePlay') => store.get(key),
      set: async (key: 'radioFavoritePlay', value: unknown) => void store.set(key, value),
    },
    clock: { sleep: async (ms: number) => void seen.sleeps.push(ms) },
    process: {
      run: async (argv: readonly string[]) => {
        seen.argv.push(argv)
        return exited(0, argv[0] === 'uname' ? 'Darwin\n' : '')
      },
    },
    env: { get: async () => undefined },
    session: { surfaces: async () => ['terminal'] },
    ui: { toast: (text: string) => void seen.toasts.push(text) },
  }
  return { $, seen }
}

test('the session that claims a favorite\'s play opens the radio and says why', async () => {
  const { $, seen } = host()
  await playFavorite($, song, () => 0.5)
  assert.deepEqual(seen.argv, [['uname', '-s'], ['open', SITE]])
  assert.equal(seen.sleeps[0], 750)
  assert.deepEqual(seen.toasts, [
    `Your favorite is on TjenaMors Radio: Motörhead – Ace of Spades. Opened TjenaMors Radio in your browser: ${SITE}`,
  ])
})

test('with the radio already opened this session, it claims at once (winning over other sessions) and only notes it', async () => {
  const { $, seen } = host({ opened: true })
  await playFavorite($, song, () => 0.5)
  assert.equal(seen.sleeps[0], 0)
  assert.deepEqual(seen.argv, [])
  assert.deepEqual(seen.toasts, ['Your favorite is on TjenaMors Radio: Motörhead – Ace of Spades.'])
})

test('a play another session already claimed does nothing here', async () => {
  const { $, seen } = host({ claimedBy: 'other' })
  await playFavorite($, song)
  assert.deepEqual(seen.argv, [])
  assert.deepEqual(seen.toasts, [])
})
