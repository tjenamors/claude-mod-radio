#!/usr/bin/env node
// Lays the installed CLI's API types for npm run typecheck. A thin runner over scripts/lib/engine-types.mjs.
import { spawn } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

import { CLI_ARGV, USAGE, isolatedEnv, parseEngineTypesArgs, pickTypesFile, waitForStableFile } from './lib/engine-types.mjs'
import { ENGINE_TYPES } from './lib/typecheck-plan.mjs'

/**
 * A function declaration, not an arrow: only then does a call to a `never` function narrow what follows (TS 7).
 * @param {string} message @param {number} code @returns {never}
 */
function exit(message, code) {
  ;(code === 0 ? console.log : console.error)(message)
  process.exit(code)
}

const args = parseEngineTypesArgs(process.argv.slice(2))
if ('error' in args) exit(`${args.error}\n\n${USAGE}`, 2)
if (args.isHelp) exit(USAGE, 0)
if (args.isDryRun) exit(`would run claude ${CLI_ARGV.join(' ')} logged out in a scratch folder, then copy its types to ${ENGINE_TYPES}`, 0)

const scratch = mkdtempSync(join(tmpdir(), 'engine-types-'))
const written = join(scratch, 'tmp')
const find = () => {
  try {
    return pickTypesFile(readdirSync(written, { recursive: true, encoding: 'utf8' }))
  } catch {
    return undefined // not created yet
  }
}

// In the scratch folder, so no project's .claude/ settings or hooks take part.
const cli = spawn('claude', CLI_ARGV, {
  cwd: scratch,
  env: isolatedEnv(process.env, scratch),
  stdio: 'ignore',
  shell: process.platform === 'win32',
})
let isGone = false
cli.on('exit', () => void (isGone = true))
cli.on('error', () => void (isGone = true))

const isLaid = await waitForStableFile({
  look: async () => {
    const found = find()
    if (found) return statSync(join(written, found)).size
    if (isGone) throw new Error('the CLI ended without writing the types')
    return undefined
  },
  sleep,
  now: Date.now,
  everyMs: 250,
  timeoutMs: 60_000,
}).catch(() => false)
cli.kill()

const found = isLaid ? find() : undefined
if (found) {
  mkdirSync(dirname(ENGINE_TYPES), { recursive: true })
  copyFileSync(join(written, found), ENGINE_TYPES)
}
rmSync(scratch, { recursive: true, force: true })
if (!found) exit('the claude CLI wrote no claude-code.d.ts (is claude on PATH?)', 1)
console.log(`laid ${ENGINE_TYPES}`)
