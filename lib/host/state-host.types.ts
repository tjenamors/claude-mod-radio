/** The part of the engine's `$.state` the mod uses: one boolean per session, written only if unchanged. */
export type StateHost = {
  readonly state: {
    readonly get: (ref: { readonly plugin: 'tjenamors-radio'; readonly key: 'autostartClaimed' }) =>
      Promise<{ readonly value: boolean | undefined; readonly version: number }>
    readonly set: (
      ref: { readonly plugin: 'tjenamors-radio'; readonly key: 'autostartClaimed' },
      value: boolean,
      options: { readonly ifVersion: number },
    ) => Promise<{ readonly isSet: boolean }>
  }
}
