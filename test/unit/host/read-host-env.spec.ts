import { test } from 'node:test'
import assert from 'node:assert/strict'

import { readHostEnv } from '../../../lib/host/read-host-env'

test('reads exactly the variables the mod decides by, through $.env.get', async () => {
  const vars: Record<string, string> = {
    OS: 'Windows_NT', WSL_DISTRO_NAME: 'Ubuntu', SSH_CONNECTION: '1 2 3 4', SSH_TTY: '/dev/pts/1',
    DISPLAY: ':0', WAYLAND_DISPLAY: 'wayland-0', HOME: '/never/read',
  }
  const asked: string[] = []
  const $ = {
    env: {
      get: async (name: string) => {
        asked.push(name)
        return vars[name]
      },
    },
  }
  assert.deepEqual(await readHostEnv($), {
    os: 'Windows_NT', wslDistro: 'Ubuntu', sshConnection: '1 2 3 4', sshTty: '/dev/pts/1',
    display: ':0', waylandDisplay: 'wayland-0',
  })
  assert.deepEqual(asked.sort(), ['DISPLAY', 'OS', 'SSH_CONNECTION', 'SSH_TTY', 'WAYLAND_DISPLAY', 'WSL_DISTRO_NAME'])
})
