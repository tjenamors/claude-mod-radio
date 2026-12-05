import { test } from 'node:test'
import assert from 'node:assert/strict'

import { openAndRemember } from '../../../lib/app/open-and-remember'
import { exited } from '../../support/fake-runner'
import { stateHost } from '../../support/state-host'

const host = (surfaces: readonly string[]) => {
  const { state, held } = stateHost()
  const $ = {
    state,
    process: { run: async (argv: readonly string[]) => exited(0, argv[0] === 'uname' ? 'Darwin\n' : '') },
    env: { get: async () => undefined },
    session: { surfaces: async () => surfaces },
  }
  return { $, held }
}

test('opening the radio marks the session as having it open', async () => {
  const { $, held } = host(['terminal'])
  assert.deepEqual(await openAndRemember($), { isOpened: true, url: 'https://tjenamors.se/' })
  assert.equal(held.get('radioOpened')?.value, true)
})

test('a radio that did not open leaves the session unmarked', async () => {
  const { $, held } = host(['mobile'])
  assert.equal((await openAndRemember($)).isOpened, false)
  assert.equal(held.has('radioOpened'), false)
})
