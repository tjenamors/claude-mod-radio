import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

// The engine's own `$` runs the mod here; each hook below stands for the host beneath it.
// No real program starts: `process.run` is answered as a Linux desktop with a browser.
const SITE = 'https://tjenamors.se/'
const OPENED = `Opened TjenaMors Radio in your browser: ${SITE}`
const SESSION = { cwd: '/', surface: 'terminal', isInteractive: true } as const
// /radio as a person types it at the prompt of an 80-column terminal.
const RADIO = {
  command: 'radio',
  args: '',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 80 },
} as const

type Host = { argv: Array<readonly string[]>; toasts: string[]; settle: () => Promise<void> }

const linuxDesktop = (on: On, surfaces: readonly ('terminal' | 'mobile')[] = ['terminal']): Host => {
  const clock = mock.clock(on)
  mock.env(on, { DISPLAY: ':0' })
  const host: Host = { argv: [], toasts: [], settle: () => clock.settle() }
  on('command.register', () => ({ value: { command: 'radio' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.surfaces', () => ({ value: surfaces }))
  on('process.run', (_, e) => {
    host.argv.push(e.argv)
    const stdout = e.argv[0] === 'uname' ? 'Linux\n' : ''
    return { value: { exitCode: 0, stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  on('ui.toast', (_, e) => {
    host.toasts.push(e.text)
    return { value: undefined }
  })
  return host
}

test('/radio starts xdg-open detached on a Linux desktop and answers with the link', async ($, on) => {
  const host = linuxDesktop(on)
  await $.session.start(SESSION)

  const answer = await $.command.run(RADIO)

  expect(answer.text).toBe(OPENED)
  expect(host.argv.map((argv) => argv.slice(0, 2))).toEqual([['uname', '-s'], ['sh', '-c']])
  expect(host.argv[1]?.slice(-2)).toEqual([SITE, 'xdg-open'])
})

test('/radio sent from a phone opens nothing and hands over the link', async ($, on) => {
  const host = linuxDesktop(on, ['mobile'])
  await $.session.start(SESSION)

  const answer = await $.command.run(RADIO)

  expect(answer.text).toBe(
    `Could not open a browser (the session is not shown on this computer). Open TjenaMors Radio yourself: ${SITE}`)
  expect(host.argv).toEqual([])
})

test('with autostart on, the first session start opens the site once and toasts the reply',
  { options: { autostart: true } }, async ($, on) => {
    const host = linuxDesktop(on)
    await $.session.start(SESSION)
    await host.settle()
    await $.session.start(SESSION)
    await host.settle()

    expect(host.argv.map((argv) => argv[0])).toEqual(['uname', 'sh'])
    expect(host.toasts).toEqual([OPENED])
  })

test('with the status line on, the session shows the song on air from the station\'s API',
  { options: { nowPlaying: true } }, async ($, on) => {
    const host = linuxDesktop(on)
    const urls: string[] = []
    const status: Array<string | undefined> = []
    on('http.fetch', (_, e) => {
      urls.push(e.url)
      const text = JSON.stringify({
        is_online: true,
        now_playing: { played_at: 1, elapsed: 40, remaining: 100, song: { id: 'a', artist: 'Motörhead', title: 'Overkill' } },
      })
      return { value: { status: 200, ok: true, headers: {}, text } }
    })
    on('ui.status', (_, e) => {
      status.push(e.text)
      return { value: undefined }
    })
    await $.session.start(SESSION)
    await host.settle()

    expect(urls).toEqual(['https://radio.tjenamors.se/api/nowplaying/1'])
    expect(status.at(-1)).toBe('♪ TjenaMors Radio: Motörhead – Overkill')
    expect(host.argv).toEqual([])
  })

test('a session start opens nothing while autostart is off', async ($, on) => {
  const host = linuxDesktop(on)
  await $.session.start(SESSION)
  await host.settle()

  expect(host.argv).toEqual([])
  expect(host.toasts).toEqual([])
})
