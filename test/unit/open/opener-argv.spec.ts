import { test } from 'node:test'
import assert from 'node:assert/strict'

import { DETACHED_SCRIPT } from '../../../lib/open/detached-script'
import { openerArgv } from '../../../lib/open/opener-argv'

const SITE = 'https://tjenamors.se/'

test('macOS uses open, which hands over to Launch Services and returns at once', () => {
  assert.deepEqual(openerArgv('mac', SITE), ['open', SITE])
})

test('Linux starts xdg-open detached, never a bare open', () => {
  assert.deepEqual(openerArgv('linux', SITE), ['sh', '-c', DETACHED_SCRIPT, 'sh', SITE, 'xdg-open'])
})

test('WSL tries wslview, then xdg-open, then the Windows explorer, detached', () => {
  assert.deepEqual(openerArgv('wsl', SITE),
    ['sh', '-c', DETACHED_SCRIPT, 'sh', SITE, 'wslview', 'xdg-open', 'explorer.exe'])
})

test('Windows hands the URL to the protocol handler without cmd parsing it', () => {
  assert.deepEqual(openerArgv('windows', SITE), ['rundll32', 'url.dll,FileProtocolHandler', SITE])
})
