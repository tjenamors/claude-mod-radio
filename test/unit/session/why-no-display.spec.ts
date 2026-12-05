import { test } from 'node:test'
import assert from 'node:assert/strict'

import { whyNoDisplay } from '../../../lib/session/why-no-display'
import { hostEnv } from '../../support/host-env'

test('Linux needs an X11 or Wayland display to show a browser', () => {
  assert.equal(whyNoDisplay('linux', hostEnv({ display: ':0' })), undefined)
  assert.equal(whyNoDisplay('linux', hostEnv({ waylandDisplay: 'wayland-1' })), undefined)
  assert.equal(whyNoDisplay('linux', hostEnv()), 'no graphical display')
  assert.equal(whyNoDisplay('linux', hostEnv({ display: '' })), 'no graphical display')
})

test('macOS, Windows and WSL show the browser on the desktop anyway', () => {
  for (const platform of ['mac', 'windows', 'wsl'] as const) assert.equal(whyNoDisplay(platform, hostEnv()), undefined)
})
