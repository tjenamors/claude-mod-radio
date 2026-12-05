#!/usr/bin/env node
// Writes the SBOM (SPDX JSON) from GitHub's dependency graph. A thin runner over scripts/lib/sbom-plan.mjs.
import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

import { USAGE, parseSbomArgs, sbomEndpoint, sbomText } from './lib/sbom-plan.mjs'

/** @param {string} message @param {number} code @returns {never} */
const exit = (message, code) => {
  ;(code === 0 ? console.log : console.error)(message)
  process.exit(code)
}

const args = parseSbomArgs(process.argv.slice(2))
if ('error' in args) exit(`${args.error}\n\n${USAGE}`, 2)
if (args.isHelp || !args.repo) exit(USAGE, 0)

const endpoint = sbomEndpoint(args.repo)
if (args.isDryRun) exit(`would run gh api ${endpoint} and write ${args.out}`, 0)

const gh = spawnSync('gh', ['api', endpoint], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
if (gh.status !== 0) exit(`gh api ${endpoint} failed`, gh.status ?? 1)
writeFileSync(args.out, sbomText(gh.stdout))
console.log(`wrote ${args.out}`)
