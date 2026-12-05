import type { RadioOptions } from './radio-options.types'

/** Reads the engine's option values into RadioOptions; anything but a literal `true` keeps a switch off. */
export function readOptions(raw: Readonly<Record<string, unknown>>): RadioOptions {
  return { isAutostart: raw['autostart'] === true }
}
