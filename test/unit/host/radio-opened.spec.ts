import { test } from 'node:test'
import assert from 'node:assert/strict'

import { markRadioOpened } from '../../../lib/host/mark-radio-opened'
import { wasRadioOpened } from '../../../lib/host/was-radio-opened'
import { stateHost } from '../../support/state-host'

const REF = { plugin: 'tjenamors-radio', key: 'radioOpened' }

test('a fresh session has not opened the radio', async () => {
  const { state } = stateHost()
  assert.equal(await wasRadioOpened({ state }), false)
})

test('once marked, the session remembers the radio was opened, apart from the autostart claim', async () => {
  const { state, refs, held } = stateHost()
  await markRadioOpened({ state })
  assert.equal(await wasRadioOpened({ state }), true)
  assert.deepEqual(refs, [REF, REF])
  assert.equal(held.has('autostartClaimed'), false)
})
