import { test } from 'node:test'
import assert from 'node:assert/strict'

import { claimAutostart } from '../../../lib/host/claim-autostart'

/** A $.state double holding one value with a version, honouring ifVersion like the engine. */
const stateHost = (initial: { value: boolean | undefined; version: number }) => {
  const held = { ...initial }
  const refs: unknown[] = []
  return {
    held,
    refs,
    $: {
      state: {
        get: async (ref: unknown) => {
          refs.push(ref)
          return { value: held.value, version: held.version }
        },
        set: async (ref: unknown, value: boolean, options?: { ifVersion?: number }) => {
          refs.push(ref)
          if (options?.ifVersion !== undefined && options.ifVersion !== held.version) {
            return { isSet: false, version: held.version }
          }
          held.value = value
          held.version += 1
          return { isSet: true, version: held.version }
        },
      },
    },
  }
}

const REF = { plugin: 'tjenamors-radio', key: 'autostartClaimed' }

test('the first session start of a session claims autostart and marks it', async () => {
  const { $, held, refs } = stateHost({ value: undefined, version: 0 })
  assert.equal(await claimAutostart($), true)
  assert.deepEqual(held, { value: true, version: 1 })
  assert.deepEqual(refs, [REF, REF])
})

test('every later session start (a reload, a respawn) finds it claimed', async () => {
  const { $ } = stateHost({ value: true, version: 1 })
  assert.equal(await claimAutostart($), false)
})

test('a start that loses the race to another writes nothing and does not claim', async () => {
  const { $, held } = stateHost({ value: undefined, version: 0 })
  const raced = { ...$, state: { ...$.state, get: async () => ({ value: undefined, version: 7 }) } }
  assert.equal(await claimAutostart(raced), false)
  assert.equal(held.value, undefined)
})
