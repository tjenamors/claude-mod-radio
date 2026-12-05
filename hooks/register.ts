import type { Register } from 'claude-code'

import { autostart } from '../lib/app/autostart'
import { openAndRemember } from '../lib/app/open-and-remember'
import { startPolling } from '../lib/app/start-polling'
import { RADIO_COMMAND } from '../lib/config/radio-command'
import { readOptions } from '../lib/config/read-options'
import { fallbackReply } from '../lib/reply/fallback-reply'
import { formatReply } from '../lib/reply/format-reply'

/**
 * Adds /radio; with autostart on, opens the radio once as an interactive session starts; with the status line
 * on or a favorite named, looks at what is on air and shows it, or opens the radio when a favorite starts.
 */
export const register: Register = (on, options) => {
  const settings = readOptions(options)
  // The name the engine registered /radio under; it may differ from the one asked for.
  let command: string = RADIO_COMMAND.name

  on('session.start', async ($, e, next) => {
    command = (await $.command.register(RADIO_COMMAND)).command
    const started = await next(e)
    // Polling starts once autostart settled, so a favorite never races it to a second tab.
    void autostart($, settings, e).then(() => startPolling($, settings, e))
    return started
  }).catch((_$, e, next) => next(e))

  on('command.run', async ($, e, next) =>
    e.command === command ? { text: formatReply(await openAndRemember($)) } : next(e))
    .catch((_$, e, next) => (next.called ? next(e) : { text: fallbackReply() }))
}
