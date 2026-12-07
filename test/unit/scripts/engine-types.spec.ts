import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  CLI_ARGV, USAGE, isolatedEnv, parseEngineTypesArgs, pickTypesFile, waitForStableFile,
} from '../../../scripts/lib/engine-types.mjs'

test('reads help and dry run; anything else is an error', () => {
  assert.deepEqual(parseEngineTypesArgs([]), { isHelp: false, isDryRun: false })
  assert.deepEqual(parseEngineTypesArgs(['-h', '--dry-run']), { isHelp: true, isDryRun: true })
  assert.deepEqual(parseEngineTypesArgs(['--help']), { isHelp: true, isDryRun: false })
  assert.deepEqual(parseEngineTypesArgs(['--nope']), { error: 'unknown option: --nope' })
  assert.match(USAGE, /--dry-run/)
})

test('loads the bundled plugin-authoring skill, the one thing that writes the types, headless', () => {
  assert.deepEqual(CLI_ARGV, ['-p', '/plugin-authoring'])
})

test('the CLI runs logged out, in its own folders, against an address that answers nothing, sending nothing else', () => {
  const env = isolatedEnv({
    PATH: '/bin', ANTHROPIC_API_KEY: 'k', ANTHROPIC_AUTH_TOKEN: 't', CLAUDE_CODE_OAUTH_TOKEN: 'o',
    CLAUDE_CONFIG_DIR: '/mine', ANTHROPIC_BASE_URL: 'https://example.invalid',
    // Every other way to a model: a provider switch, its own key and address, a profile.
    CLAUDE_CODE_USE_BEDROCK: '1', CLAUDE_CODE_USE_VERTEX: '1', ANTHROPIC_FOUNDRY_API_KEY: 'f',
    ANTHROPIC_VERTEX_BASE_URL: 'https://v.invalid', ANTHROPIC_PROFILE: 'p', AWS_BEARER_TOKEN_BEDROCK: 'b',
  }, '/scratch')
  assert.deepEqual(env, {
    PATH: '/bin',
    CLAUDE_CONFIG_DIR: '/scratch/config',
    CLAUDE_CODE_TMPDIR: '/scratch/tmp',
    ANTHROPIC_BASE_URL: 'http://127.0.0.1:9',
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
  })
})

test('picks the API types the skill wrote, not its examples', () => {
  const sep = (path: string) => path.split('/').join('\\')
  const found = [
    'claude-1000/bundled-skills/2.1.325/ab/plugin-authoring/make-colors.d.ts',
    'claude-1000/bundled-skills/2.1.325/ab/plugin-authoring/examples/pane-state.d.ts',
    'claude-1000/bundled-skills/2.1.325/ab/plugin-authoring/types/claude-code.d.ts',
  ]
  assert.equal(pickTypesFile(found), found[2])
  assert.equal(pickTypesFile(found.map(sep)), sep(found[2] ?? ''))
  assert.equal(pickTypesFile(found.slice(0, 2)), undefined)
})

/** A clock that only moves when slept on, and a file whose size each look returns in turn. */
const fakes = (sizes: Array<number | undefined>) => {
  let now = 0
  const looks: number[] = []
  return {
    looks,
    deps: {
      look: async () => {
        looks.push(now)
        return sizes.length > 1 ? sizes.shift() : sizes[0]
      },
      sleep: async (ms: number) => void (now += ms),
      now: () => now,
    },
  }
}

test('waits until the file is there and has stopped growing', async () => {
  const { deps, looks } = fakes([undefined, 10, 20, 20])
  assert.equal(await waitForStableFile({ ...deps, everyMs: 100, timeoutMs: 1000 }), true)
  assert.deepEqual(looks, [0, 100, 200, 300])
})

test('gives up after the time limit', async () => {
  const { deps } = fakes([undefined])
  assert.equal(await waitForStableFile({ ...deps, everyMs: 100, timeoutMs: 300 }), false)
})
