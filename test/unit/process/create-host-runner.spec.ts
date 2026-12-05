import { test } from 'node:test'
import assert from 'node:assert/strict'

import { createHostRunner } from '../../../lib/process/create-host-runner'
import { exited } from '../../support/fake-runner'

test('runs the argv through $.process.run with the given timeout', async () => {
  const seen: unknown[] = []
  const $ = {
    process: {
      run: async (argv: readonly string[], init?: { timeoutMs?: number }) => {
        seen.push({ argv, init })
        return exited(0, 'ok')
      },
    },
  }
  assert.deepEqual(await createHostRunner($, 1234)(['echo', 'hi']), exited(0, 'ok'))
  assert.deepEqual(seen, [{ argv: ['echo', 'hi'], init: { timeoutMs: 1234 } }])
})
