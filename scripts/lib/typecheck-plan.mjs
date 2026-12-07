// What `npm run typecheck` does, as data: pure, so scripts/typecheck.mjs only carries it out.

/**
 * @typedef {{ kind: 'copy', from: string, to: string } | { kind: 'tsc', project: string }} Step
 * @typedef {{ isHelp: boolean, isDryRun: boolean, typesFrom: string | undefined }} TypecheckArgs
 */

/** Where Claude Code lays its API types when it loads the mod (gitignored). */
export const ENGINE_TYPES = '.claude-plugin/types/claude-code/index.d.ts'

/** The mod as its environment sees it (no Node), then the unit tests (Node). */
export const PROJECTS = ['tsconfig.json', 'tsconfig.test.json']

export const USAGE = `Usage: node scripts/typecheck.mjs [--types-from <claude-code.d.ts>] [--dry-run]

Type-checks the mod (tsconfig.json) and its unit tests (tsconfig.test.json) with the
Claude Code API types at ${ENGINE_TYPES}. Claude Code writes them there when it loads
the mod (claude --plugin-dir .); --types-from copies a claude-code.d.ts there first.

  --types-from FILE  copy FILE to ${ENGINE_TYPES} before checking
  --dry-run          print the steps, change and run nothing
  -h, --help         show this help`

/**
 * Reads the command line; unknown flags and a missing value are errors.
 * @param {readonly string[]} argv
 * @returns {TypecheckArgs | { error: string }}
 */
export function parseTypecheckArgs(argv) {
  /** @type {TypecheckArgs} */
  const args = { isHelp: false, isDryRun: false, typesFrom: undefined }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    const value = argv[i + 1]
    if (arg === '-h' || arg === '--help') args.isHelp = true
    else if (arg === '--dry-run') args.isDryRun = true
    else if (arg === '--types-from' && value) {
      args.typesFrom = value
      i += 1
    } else return { error: `unknown or incomplete option: ${arg}` }
  }
  return args
}

/**
 * The steps to run: lay the types if asked, then one tsc per project; an error when there are no types.
 * @param {{ hasEngineTypes: boolean, typesFrom: string | undefined }} input
 * @returns {{ steps: Step[] } | { error: string }}
 */
export function typecheckPlan({ hasEngineTypes, typesFrom }) {
  if (!hasEngineTypes && !typesFrom) {
    return { error: `no Claude Code types at ${ENGINE_TYPES}: lay them (node scripts/engine-types.mjs), `
      + 'load the mod once (claude --plugin-dir .) or pass --types-from <claude-code.d.ts>' }
  }
  /** @type {Step[]} */
  const lay = typesFrom ? [{ kind: 'copy', from: typesFrom, to: ENGINE_TYPES }] : []
  return { steps: [...lay, ...PROJECTS.map((project) => /** @type {Step} */ ({ kind: 'tsc', project }))] }
}
