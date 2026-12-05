#!/usr/bin/env node
// Type-checks the mod and its unit tests. A thin runner: the steps come from scripts/lib/typecheck-plan.mjs.
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

import { ENGINE_TYPES, USAGE, parseTypecheckArgs, typecheckPlan } from './lib/typecheck-plan.mjs'

const TSC = 'node_modules/typescript/bin/tsc'

/**
 * A function declaration, not an arrow: only then does a call to a `never` function narrow what follows (TS 7).
 * @param {string} message @param {number} code @returns {never}
 */
function exit(message, code) {
  ;(code === 0 ? console.log : console.error)(message)
  process.exit(code)
}

const args = parseTypecheckArgs(process.argv.slice(2))
if ('error' in args) exit(`${args.error}\n\n${USAGE}`, 2)
if (args.isHelp) exit(USAGE, 0)

const plan = typecheckPlan({ hasEngineTypes: existsSync(ENGINE_TYPES), typesFrom: args.typesFrom })
if ('error' in plan) exit(plan.error, 2)

for (const step of plan.steps) {
  if (step.kind === 'copy') {
    if (args.isDryRun) console.log(`would copy ${step.from} to ${step.to}`)
    else {
      mkdirSync(dirname(step.to), { recursive: true })
      copyFileSync(step.from, step.to)
    }
  } else if (args.isDryRun) console.log(`would run tsc -p ${step.project}`)
  else {
    const { status } = spawnSync(process.execPath, [TSC, '-p', step.project], { stdio: 'inherit' })
    if (status !== 0) process.exit(status ?? 1)
  }
}
