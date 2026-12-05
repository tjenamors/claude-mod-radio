// The mod's state contract: what it keeps in `$.state` for the length of a session.

/** Set by the first `session.start` of a session; later starts (reloads) never autostart. */
export type AutostartClaimed = boolean

declare module 'claude-code' {
  interface PluginState {
    'tjenamors-radio': { autostartClaimed: AutostartClaimed }
  }
}
