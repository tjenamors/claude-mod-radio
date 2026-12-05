import { test } from 'node:test'
import assert from 'node:assert/strict'

import { detectPlatform } from '../../../lib/platform/detect-platform'
import { hostEnv } from '../../support/host-env'
import { exited, fakeRunner } from '../../support/fake-runner'

test('Windows says so in OS, and nothing runs to ask', async () => {
  const run = fakeRunner(() => exited(0, 'Linux'))
  assert.equal(await detectPlatform(run, hostEnv({ os: 'Windows_NT' })), 'windows')
  assert.deepEqual(run.calls, [])
})

test('WSL says so in WSL_DISTRO_NAME, and nothing runs to ask', async () => {
  const run = fakeRunner(() => exited(0, 'Linux'))
  assert.equal(await detectPlatform(run, hostEnv({ wslDistro: 'Ubuntu' })), 'wsl')
  assert.deepEqual(run.calls, [])
})

test('otherwise asks uname -s and parses what it says', async () => {
  const run = fakeRunner(() => exited(0, 'Darwin\n'))
  assert.equal(await detectPlatform(run, hostEnv()), 'mac')
  assert.deepEqual(run.calls, [['uname', '-s']])
})

test('a uname that cannot start or fails is no sign of Windows: the freedesktop way is tried', async () => {
  assert.equal(await detectPlatform(fakeRunner(() => Promise.reject(new Error('ENOENT'))), hostEnv()), 'linux')
  assert.equal(await detectPlatform(fakeRunner(() => exited(1, 'Darwin')), hostEnv()), 'linux')
})
