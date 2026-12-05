import { test } from 'node:test'
import assert from 'node:assert/strict'

import { whyNotLocal } from '../../../lib/session/why-not-local'
import { hostEnv } from '../../support/host-env'

test('a terminal, desktop app or VS Code at this computer is local', () => {
  for (const surface of ['terminal', 'desktop', 'vscode']) assert.equal(whyNotLocal([surface], hostEnv()), undefined)
  assert.equal(whyNotLocal(['mobile', 'terminal'], hostEnv()), undefined)
})

test('a phone alone, or nothing drawing at all, is not', () => {
  assert.equal(whyNotLocal(['mobile'], hostEnv()), 'the session is not shown on this computer')
  assert.equal(whyNotLocal([], hostEnv()), 'the session is not shown on this computer')
})

test('a session over SSH runs on another computer than the person', () => {
  assert.equal(whyNotLocal(['terminal'], hostEnv({ sshConnection: '10.0.0.2 5555 10.0.0.1 22' })),
    'the session runs over SSH')
  assert.equal(whyNotLocal(['terminal'], hostEnv({ sshTty: '/dev/pts/3' })), 'the session runs over SSH')
})
