import { test } from 'node:test'
import assert from 'node:assert/strict'

import { autostart } from '../../../lib/app/autostart'
import { exited } from '../../support/fake-runner'

/** A host where the state is fresh, the Mac answers, and every effect is recorded. */
const host = (claimed = false) => {
  const seen = { argv: [] as Array<readonly string[]>, toasts: [] as string[], claimed }
  const $ = {
    state: {
      get: async () => ({ value: seen.claimed || undefined, version: seen.claimed ? 1 : 0 }),
      set: async () => {
        seen.claimed = true
        return { isSet: true, version: 1 }
      },
    },
    process: {
      run: async (argv: readonly string[]) => {
        seen.argv.push(argv)
        return exited(0, 'Darwin\n')
      },
    },
    env: { get: async () => undefined },
    session: { surfaces: async () => ['terminal'] as const },
    ui: { toast: (text: string) => void seen.toasts.push(text) },
  }
  return { seen, $ }
}

const ON = { isAutostart: true, isNowPlaying: false, favorites: [] }
const INTERACTIVE = { isInteractive: true }

test('the first start of a session opens the radio and toasts the reply', async () => {
  const { seen, $ } = host()
  await autostart($, ON, INTERACTIVE)
  assert.deepEqual(seen.argv, [['uname', '-s'], ['open', 'https://tjenamors.se/']])
  assert.deepEqual(seen.toasts, ['Opened TjenaMors Radio in your browser: https://tjenamors.se/'])
})

test('a later start in the same session (a reload) opens nothing', async () => {
  const { seen, $ } = host(true)
  await autostart($, ON, INTERACTIVE)
  assert.deepEqual(seen.argv, [])
})

test('turned off, the first start still claims the session, so turning it on later opens nothing', async () => {
  const { seen, $ } = host()
  await autostart($, { isAutostart: false, isNowPlaying: false, favorites: [] }, INTERACTIVE)
  assert.equal(seen.claimed, true)
  assert.deepEqual(seen.argv, [])
})

test('a failure anywhere is swallowed: autostart never rejects', async () => {
  const { $ } = host()
  const broken = { ...$, ui: { toast: () => { throw new Error('gone') } } }
  await assert.doesNotReject(autostart(broken, ON, INTERACTIVE))
})
