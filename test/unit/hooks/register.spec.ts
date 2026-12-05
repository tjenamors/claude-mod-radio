import { test } from 'node:test'
import assert from 'node:assert/strict'

import { register } from '../../../hooks/register'
import { exited } from '../../support/fake-runner'
import { stateHost } from '../../support/state-host'

const ON_AIR = JSON.stringify({
  is_online: true,
  now_playing: { played_at: 1, elapsed: 2, remaining: 60, song: { id: 'abc', artist: 'Motörhead', title: 'Overkill' } },
})

type Hook = (...args: unknown[]) => unknown
type Registration = { event: string; arity: number; hook: Hook; onError?: Hook }

const SITE = 'https://tjenamors.se/'
const OPENED = `Opened TjenaMors Radio in your browser: ${SITE}`

/** Loads the module with a recording `on` and a host `$` double (a Linux desktop): nothing of the engine runs. */
const load = (options: Record<string, unknown> = {}, registeredAs = 'radio') => {
  const hooks: Registration[] = []
  const on = (event: string, ...rest: unknown[]) => {
    const registration: Registration = { event, arity: rest.length, hook: rest.at(-1) as Hook }
    hooks.push(registration)
    return { catch: (handler: Hook) => void (registration.onError = handler) }
  }
  register(on as never, options as never)
  const host = {
    registered: [] as unknown[],
    toasts: [] as string[],
    argv: [] as Array<readonly string[]>,
    urls: [] as string[],
    status: [] as Array<string | undefined>,
    timers: [] as number[],
  }
  const { state } = stateHost()
  const store = new Map<string, unknown>()
  const $ = {
    command: {
      register: async (spec: unknown) => {
        host.registered.push(spec)
        return { command: registeredAs }
      },
    },
    process: {
      run: async (argv: readonly string[]) => {
        host.argv.push(argv)
        return exited(0, argv[0] === 'uname' ? 'Linux\n' : '')
      },
    },
    env: { get: async (name: string) => (name === 'DISPLAY' ? ':0' : undefined) },
    session: { surfaces: async () => ['terminal'] },
    state,
    store: {
      get: async (key: string) => store.get(key),
      set: async (key: string, value: unknown) => void store.set(key, value),
    },
    clock: {
      // Short waits (the favorite claim) pass at once; the 10 s fetch limit never runs out.
      sleep: (ms: number) => (ms < 10_000 ? Promise.resolve() : new Promise<void>(() => {})),
      after: (ms: number) => {
        host.timers.push(ms)
        return { cancel: () => {} }
      },
    },
    http: {
      fetch: async (url: string) => {
        host.urls.push(url)
        return { status: 200, ok: true, text: ON_AIR }
      },
    },
    ui: {
      toast: (text: string) => void host.toasts.push(text),
      status: (text: string | undefined) => void host.status.push(text),
    },
  }
  const registrationFor = (event: string): Registration => {
    const found = hooks.find((one) => one.event === event)
    assert.ok(found, `no ${event} hook`)
    return found
  }
  const hookFor = (event: string): Hook => registrationFor(event).hook
  const catchFor = (event: string): Hook => {
    const { onError } = registrationFor(event)
    assert.ok(onError, `no .catch on the ${event} hook`)
    return onError
  }
  return { hooks, host, $, hookFor, catchFor }
}

const SESSION = { cwd: '/', surface: 'terminal', isInteractive: true }
const next = async (e: unknown) => e
const passed = Object.assign(async (e: unknown) => ({ passed: e }), { called: false })
const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

test('hooks session.start and command.run, each with a .catch, nothing else', () => {
  const { hooks } = load()
  assert.deepEqual(hooks.map(({ event, arity, onError }) => ({ event, arity, isCaught: onError !== undefined })), [
    { event: 'session.start', arity: 1, isCaught: true },
    { event: 'command.run', arity: 1, isCaught: true },
  ])
})

test('session.start registers /radio and passes the session on, opening nothing by default', async () => {
  const { host, $, hookFor } = load()
  assert.deepEqual(await hookFor('session.start')($, SESSION, next), SESSION)
  await settle()
  assert.deepEqual(host.registered, [{ name: 'radio', description: 'Open TjenaMors Radio in your web browser' }])
  assert.deepEqual(host.argv, [])
  assert.deepEqual(host.urls, [])
})

test('with the status line on, session.start shows what is playing and schedules the next look', async () => {
  const { host, $, hookFor } = load({ nowPlaying: true })
  await hookFor('session.start')($, SESSION, next)
  await settle()
  assert.deepEqual(host.status, ['♪ TjenaMors Radio: Motörhead – Overkill'])
  assert.deepEqual(host.timers, [63_000])
})

test('a favorite that starts opens the radio once; /radio afterwards still opens it on request', async () => {
  const { host, $, hookFor } = load({ favorite1: 'Overkill' })
  await hookFor('session.start')($, SESSION, next)
  await new Promise((resolve) => setTimeout(resolve, 20))
  assert.deepEqual(host.argv.map((argv) => argv[0]), ['uname', 'sh'])
  assert.equal(host.toasts.length, 1)
  assert.match(host.toasts[0] ?? '', /^Your favorite is on TjenaMors Radio: Motörhead – Overkill\. Opened/)

  assert.deepEqual(await hookFor('command.run')($, { command: 'radio', args: '' }, passed), { text: OPENED })
  assert.deepEqual(host.argv.map((argv) => argv[0]), ['uname', 'sh', 'uname', 'sh'])
})

test('autostart and a favorite at the same session start open one tab: polling waits for autostart', async () => {
  const { host, $, hookFor } = load({ autostart: true, favorite1: 'Overkill' })
  await hookFor('session.start')($, SESSION, next)
  await new Promise((resolve) => setTimeout(resolve, 20))
  assert.deepEqual(host.argv.map((argv) => argv[0]), ['uname', 'sh'])
  assert.deepEqual(host.toasts, [OPENED, 'Your favorite is on TjenaMors Radio: Motörhead – Overkill.'])
})

test('with autostart on, session.start opens the site once and toasts the reply', async () => {
  const { host, $, hookFor } = load({ autostart: true })
  await hookFor('session.start')($, SESSION, next)
  await settle()
  await hookFor('session.start')($, SESSION, next)
  await settle()
  assert.deepEqual(host.argv.map((argv) => argv[0]), ['uname', 'sh'])
  assert.deepEqual(host.toasts, [OPENED])
})

test('a session.start hook that failed lets the session start anyway', async () => {
  const { $, catchFor } = load()
  assert.deepEqual(await catchFor('session.start')($, SESSION, next), SESSION)
})

test('/radio opens the site and answers with the reply', async () => {
  const { host, $, hookFor } = load()
  await hookFor('session.start')($, SESSION, next)
  const answer = await hookFor('command.run')($, { command: 'radio', args: '' }, passed)
  assert.deepEqual(answer, { text: OPENED })
  assert.deepEqual(host.argv.at(-1)?.slice(0, 2), ['sh', '-c'])
})

test('answers the name the engine registered, and passes every other command on', async () => {
  const { $, hookFor } = load({}, 'tjenamors-radio:radio')
  await hookFor('session.start')($, SESSION, next)
  const run = hookFor('command.run')
  assert.deepEqual(await run($, { command: 'tjenamors-radio:radio', args: '' }, passed), { text: OPENED })
  assert.deepEqual(await run($, { command: 'radio', args: '' }, passed), { passed: { command: 'radio', args: '' } })
  assert.deepEqual(await run($, { command: 'help', args: '' }, passed), { passed: { command: 'help', args: '' } })
})

test('a /radio hook that failed before calling next still answers with the link', async () => {
  const { $, catchFor } = load()
  const unreached = Object.assign(async () => assert.fail('next must not run'), { called: false })
  assert.deepEqual(await catchFor('command.run')($, { command: 'radio', args: '' }, unreached), {
    text: `Could not open a browser (the radio mod failed). Open TjenaMors Radio yourself: ${SITE}`,
  })
})

test('a command.run hook that failed after passing a command on replays what next settled to', async () => {
  const { $, catchFor } = load()
  const replay = Object.assign(async () => ({ text: 'from below' }), { called: true })
  assert.deepEqual(await catchFor('command.run')($, { command: 'help', args: '' }, replay), { text: 'from below' })
})
