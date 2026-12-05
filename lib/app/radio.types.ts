/** The mod's one action: open the radio and say how it went. */
export type Radio = {
  readonly open: () => Promise<string>
}
