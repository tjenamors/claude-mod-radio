/** The mod's settings, read from its manifest's `userConfig`. */
export type RadioOptions = {
  /** Open the radio when an interactive session starts. Off unless the person turns it on. */
  readonly isAutostart: boolean
}
