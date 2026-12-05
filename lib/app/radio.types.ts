import type { OpenOutcome } from '../open/open-outcome.types'

/** The mod's one action: open the radio, and either say how it went or hand back the outcome. */
export type Radio = {
  readonly attempt: () => Promise<OpenOutcome>
  readonly open: () => Promise<string>
}
