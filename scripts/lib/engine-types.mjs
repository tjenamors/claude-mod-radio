// Getting Claude Code's API types out of the installed CLI, as pure parts: scripts/engine-types.mjs carries them out.
// The CLI writes the types when its bundled plugin-authoring skill loads, before any model call and logged out too.

/** @typedef {{ isHelp: boolean, isDryRun: boolean }} EngineTypesArgs */

/** The headless command that loads the skill. Logged out it then ends with "Not logged in". */
export const CLI_ARGV = ['-p', '/plugin-authoring']

/** Whatever leads the CLI to a model: its credentials, provider switches, profiles and addresses. */
const isModelRoute = (/** @type {string} */ name) =>
  /^(ANTHROPIC_|CLAUDE_)/i.test(name) || /^AWS_BEARER_TOKEN_BEDROCK$/i.test(name)

/** A port nothing listens on: should the CLI get as far as a model call, it reaches nobody. */
const NOWHERE = 'http://127.0.0.1:9'

export const USAGE = `Usage: node scripts/engine-types.mjs [--dry-run]

Lays the Claude Code API types of the installed claude CLI where npm run typecheck reads
them, without loading the mod or logging in: runs \`claude ${CLI_ARGV.join(' ')}\` in a scratch
folder, logged out and with no reachable API, and copies the claude-code.d.ts it writes.

  --dry-run   print what would run and where the types would go; change nothing
  -h, --help  show this help`

/**
 * Reads the command line.
 * @param {readonly string[]} argv
 * @returns {EngineTypesArgs | { error: string }}
 */
export function parseEngineTypesArgs(argv) {
  /** @type {EngineTypesArgs} */
  const args = { isHelp: false, isDryRun: false }
  for (const arg of argv) {
    if (arg === '-h' || arg === '--help') args.isHelp = true
    else if (arg === '--dry-run') args.isDryRun = true
    else return { error: `unknown option: ${arg}` }
  }
  return args
}

/**
 * The CLI's environment: the caller's, without any ANTHROPIC_ or CLAUDE_ variable (credentials, provider
 * switches and the like), with its config and temp folders under `scratch`,
 * its API address pointing nowhere and its telemetry and other nonessential traffic off.
 * @param {Readonly<Record<string, string | undefined>>} env
 * @param {string} scratch
 * @returns {Record<string, string | undefined>}
 */
export function isolatedEnv(env, scratch) {
  const kept = Object.fromEntries(Object.entries(env).filter(([name]) => !isModelRoute(name)))
  return {
    ...kept,
    CLAUDE_CONFIG_DIR: `${scratch}/config`,
    CLAUDE_CODE_TMPDIR: `${scratch}/tmp`,
    ANTHROPIC_BASE_URL: NOWHERE,
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
  }
}

/**
 * The API types among the files the skill wrote (its examples hold .d.ts files too).
 * @param {readonly string[]} paths relative paths, with / or \ between parts
 * @returns {string | undefined}
 */
export function pickTypesFile(paths) {
  return paths.find((path) => /(^|[/\\])plugin-authoring[/\\]types[/\\]claude-code\.d\.ts$/.test(path))
}

/**
 * Waits until a file exists and its size held between two looks; false at the time limit.
 * @param {{ look: () => Promise<number | undefined>, sleep: (ms: number) => Promise<void>, now: () => number,
 *   everyMs: number, timeoutMs: number }} deps `look` resolves to the size, or undefined while there is none
 * @returns {Promise<boolean>}
 */
export async function waitForStableFile({ look, sleep, now, everyMs, timeoutMs }) {
  const start = now()
  /** @type {number | undefined} */
  let last
  while (now() - start < timeoutMs) {
    const size = await look()
    if (size !== undefined && size === last) return true
    last = size
    await sleep(everyMs)
  }
  return false
}
