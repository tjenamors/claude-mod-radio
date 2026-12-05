import type { HostEnv } from '../../lib/host/host-env.types'

/** A HostEnv with every variable unset, and the given ones set. */
export const hostEnv = (set: Partial<HostEnv> = {}): HostEnv => ({
  os: undefined,
  wslDistro: undefined,
  sshConnection: undefined,
  sshTty: undefined,
  display: undefined,
  waylandDisplay: undefined,
  ...set,
})

/** A desktop Linux session: a display, no SSH. */
export const LINUX_DESKTOP = hostEnv({ display: ':0' })
