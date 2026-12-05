import { test } from 'node:test'
import assert from 'node:assert/strict'

import { createHostRadio } from '../../../lib/app/create-host-radio'
import { formatReply } from '../../../lib/reply/format-reply'
import { exited } from '../../support/fake-runner'

test('wires $.process.run (with the timeout), $.env.get and $.session.surfaces into the radio', async () => {
  const runs: unknown[] = []
  const $ = {
    process: {
      run: async (argv: readonly string[], init?: { timeoutMs?: number }) => {
        runs.push({ argv, init })
        return exited(0, 'Darwin\n')
      },
    },
    env: { get: async () => undefined },
    session: { surfaces: async () => ['desktop'] as const },
  }
  assert.equal(await createHostRadio($).attempt().then(formatReply), 'Opened TjenaMors Radio in your browser: https://tjenamors.se/')
  assert.deepEqual(runs, [
    { argv: ['uname', '-s'], init: { timeoutMs: 10_000 } },
    { argv: ['open', 'https://tjenamors.se/'], init: { timeoutMs: 10_000 } },
  ])
})
