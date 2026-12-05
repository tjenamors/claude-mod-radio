/** A $.state double keyed like the engine: each key holds a value and a version, and `ifVersion` is honoured. */
export const stateHost = (initial: Readonly<Record<string, boolean>> = {}) => {
  const held = new Map<string, { value: boolean; version: number }>(
    Object.entries(initial).map(([key, value]) => [key, { value, version: 1 }]),
  )
  const refs: unknown[] = []
  const state = {
    get: async (ref: { readonly key: string }) => {
      refs.push(ref)
      const one = held.get(ref.key)
      return { value: one?.value, version: one?.version ?? 0 }
    },
    set: async (ref: { readonly key: string }, value: boolean, options?: { readonly ifVersion?: number }) => {
      refs.push(ref)
      const version = held.get(ref.key)?.version ?? 0
      if (options?.ifVersion !== undefined && options.ifVersion !== version) return { isSet: false, version }
      held.set(ref.key, { value, version: version + 1 })
      return { isSet: true, version: version + 1 }
    },
  }
  return { held, refs, state }
}
