// Lets Node load the mod's sources as Claude Code does: a relative import without an extension names
// a `.ts` file. Loaded with `node --import ./test/support/resolve-ts.mjs`; used by the unit tests only.
import { registerHooks } from 'node:module'

/** @param {string} specifier */
const isBareRelative = (specifier) => /^\.{1,2}\//.test(specifier) && !/\.[cm]?[jt]sx?$/.test(specifier)

registerHooks({
  resolve(specifier, context, nextResolve) {
    return nextResolve(isBareRelative(specifier) ? `${specifier}.ts` : specifier, context)
  },
})
