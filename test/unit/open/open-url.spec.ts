import { test } from 'node:test'
import assert from 'node:assert/strict'

import { openUrl } from '../../../lib/open/open-url'
import { exited, fakeRunner } from '../../support/fake-runner'

const SITE = 'https://tjenamors.se/'

test('runs the opener for the platform and reports it opened', async () => {
  const run = fakeRunner(() => exited(0))
  assert.deepEqual(await openUrl({ run, platform: 'mac' }, SITE), { isOpened: true, url: SITE })
  assert.deepEqual(run.calls, [['open', SITE]])
})

test('a URL that is not https is refused before anything runs', async () => {
  const run = fakeRunner(() => exited(0))
  const outcome = await openUrl({ run, platform: 'mac' }, 'file:///etc/passwd')
  assert.deepEqual(outcome, { isOpened: false, url: 'file:///etc/passwd', reason: 'not an https URL' })
  assert.deepEqual(run.calls, [])
})

test('an opener that exits non-zero is a failure with its reason', async () => {
  const run = fakeRunner(() => exited(4, '', 'no browser'))
  assert.deepEqual(await openUrl({ run, platform: 'mac' }, SITE),
    { isOpened: false, url: SITE, reason: 'open exited with code 4: no browser' })
})

test('a detached opener names the program it ran, not the shell', async () => {
  const run = fakeRunner(() => exited(127, '', 'no URL opener found (tried: xdg-open)'))
  assert.deepEqual(await openUrl({ run, platform: 'linux' }, SITE),
    { isOpened: false, url: SITE, reason: 'sh exited with code 127: no URL opener found (tried: xdg-open)' })
})

test('an opener that cannot start is a failure, never a rejection', async () => {
  const run = fakeRunner(() => Promise.reject(new Error('spawn open ENOENT')))
  assert.deepEqual(await openUrl({ run, platform: 'mac' }, SITE),
    { isOpened: false, url: SITE, reason: 'spawn open ENOENT' })
})
