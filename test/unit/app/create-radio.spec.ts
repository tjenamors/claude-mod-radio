import { test } from 'node:test'
import assert from 'node:assert/strict'

import { createRadio } from '../../../lib/app/create-radio'
import { formatReply } from '../../../lib/reply/format-reply'
import type { HostEnv } from '../../../lib/host/host-env.types'
import { hostEnv, LINUX_DESKTOP } from '../../support/host-env'
import { exited, fakeRunner, type FakeRunner } from '../../support/fake-runner'

const SITE = 'https://tjenamors.se/'
const uname = (kernel: string) => fakeRunner((argv) => exited(0, argv[0] === 'uname' ? `${kernel}\n` : ''))
const radio = (run: FakeRunner, env: HostEnv, surfaces: readonly string[] = ['terminal'], url?: string) =>
  createRadio({ run, readEnv: async () => env, readSurfaces: async () => surfaces }, url)

test('on a Mac at the keyboard: asks uname, opens the site, says so', async () => {
  const run = uname('Darwin')
  assert.equal(await radio(run, hostEnv()).attempt().then(formatReply), `Opened TjenaMors Radio in your browser: ${SITE}`)
  assert.deepEqual(run.calls, [['uname', '-s'], ['open', SITE]])
})

test('on a Linux desktop the opener runs detached', async () => {
  const run = uname('Linux')
  await radio(run, LINUX_DESKTOP).attempt().then(formatReply)
  assert.deepEqual(run.calls.at(-1)?.slice(0, 2), ['sh', '-c'])
})

test('not at this computer: nothing runs, the link is handed over', async () => {
  const run = uname('Linux')
  assert.equal(await radio(run, LINUX_DESKTOP, ['mobile']).attempt().then(formatReply),
    `Could not open a browser (the session is not shown on this computer). Open TjenaMors Radio yourself: ${SITE}`)
  assert.deepEqual(run.calls, [])
})

test('a Linux without a display: uname runs, no opener does', async () => {
  const run = uname('Linux')
  assert.equal(await radio(run, hostEnv()).attempt().then(formatReply),
    `Could not open a browser (no graphical display). Open TjenaMors Radio yourself: ${SITE}`)
  assert.deepEqual(run.calls, [['uname', '-s']])
})

test('opens another URL when given one', async () => {
  const run = uname('Darwin')
  await radio(run, hostEnv(), ['desktop'], 'https://example.org/').attempt().then(formatReply)
  assert.deepEqual(run.calls.at(-1), ['open', 'https://example.org/'])
})
