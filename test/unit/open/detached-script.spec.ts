import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { chmod, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

import { DETACHED_SCRIPT } from '../../../lib/open/detached-script'

// Runs the real script under the real sh with fake openers on PATH: proves it returns at once while the "browser"
// keeps running, that the URL reaches the opener as one argument, and that a missing opener is an error.
const sh = promisify(execFile)
const unix = process.platform !== 'win32'

const withBin = async (body: (bin: string) => Promise<void>) => {
  const bin = await mkdtemp(join(tmpdir(), 'radio-mod-'))
  try {
    await body(bin)
  } finally {
    await rm(bin, { recursive: true, force: true })
  }
}

const fakeOpener = async (bin: string, name: string, sleepSeconds: number) => {
  const path = join(bin, name)
  await writeFile(path, `#!/bin/sh\nprintf '%s\\n' "$@" > "${bin}/${name}.args"\nsleep ${sleepSeconds}\n`)
  await chmod(path, 0o755)
}

const run = (bin: string, ...args: string[]) =>
  sh('sh', ['-c', DETACHED_SCRIPT, 'sh', ...args], { env: { PATH: `${bin}:/usr/bin:/bin` }, timeout: 5000 })

const settle = () => new Promise((resolve) => setTimeout(resolve, 200))

test('returns at once while the opener keeps running, the URL as one argument', { skip: !unix }, async () => {
  await withBin(async (bin) => {
    await fakeOpener(bin, 'xdg-open', 30)
    const url = 'https://tjenamors.se/?a=1&b=$(touch pwned) x'
    const started = Date.now()
    const { stdout, stderr } = await run(bin, url, 'xdg-open')
    assert.ok(Date.now() - started < 2000, 'the script waited for the opener')
    assert.equal(stdout + stderr, '')
    await settle()
    assert.equal(await readFile(join(bin, 'xdg-open.args'), 'utf8'), `${url}\n`)
  })
})

test('uses the first opener it finds', { skip: !unix }, async () => {
  await withBin(async (bin) => {
    await fakeOpener(bin, 'xdg-open', 0)
    await run(bin, 'https://tjenamors.se/', 'wslview', 'xdg-open', 'explorer.exe')
    await settle()
    assert.equal(await readFile(join(bin, 'xdg-open.args'), 'utf8'), 'https://tjenamors.se/\n')
  })
})

test('no opener on PATH exits 127 and says which it tried', { skip: !unix }, async () => {
  await withBin(async (bin) => {
    await assert.rejects(run(bin, 'https://tjenamors.se/', 'no-such-opener'), (error: { code?: number; stderr?: string }) => {
      assert.equal(error.code, 127)
      assert.equal(error.stderr, 'no URL opener found (tried: no-such-opener)\n')
      return true
    })
  })
})
