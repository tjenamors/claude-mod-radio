import type { Register } from 'claude-code'

import { autostart } from '../lib/app/autostart'
import { createHostRadio } from '../lib/app/create-host-radio'
import { RADIO_COMMAND } from '../lib/config/radio-command'
import { readOptions } from '../lib/config/read-options'
import { fallbackReply } from '../lib/reply/fallback-reply'

/** Adds /radio, and with autostart on opens the radio once as an interactive session starts. */
export const register: Register = (on, options) => {
  const settings = readOptions(options)
  // The name the engine registered /radio under; it may differ from the one asked for.
  let command: string = RADIO_COMMAND.name

  on('session.start', async ($, e, next) => {
    command = (await $.command.register(RADIO_COMMAND)).command
    const started = await next(e)
    void autostart($, settings, e)
    return started
  }).catch((_$, e, next) => next(e))

  on('command.run', async ($, e, next) => (e.command === command ? { text: await createHostRadio($).open() } : next(e)))
    .catch((_$, e, next) => (next.called ? next(e) : { text: fallbackReply() }))
}
