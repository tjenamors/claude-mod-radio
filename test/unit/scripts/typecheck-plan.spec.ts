import { test } from 'node:test'
import assert from 'node:assert/strict'

import { ENGINE_TYPES, PROJECTS, USAGE, parseTypecheckArgs, typecheckPlan } from '../../../scripts/lib/typecheck-plan.mjs'

test('reads help, dry run and the types file', () => {
  assert.deepEqual(parseTypecheckArgs([]), { isHelp: false, isDryRun: false, typesFrom: undefined })
  assert.deepEqual(parseTypecheckArgs(['--help']), { isHelp: true, isDryRun: false, typesFrom: undefined })
  assert.deepEqual(parseTypecheckArgs(['-h', '--dry-run', '--types-from', 't.d.ts']),
    { isHelp: true, isDryRun: true, typesFrom: 't.d.ts' })
})

test('an unknown flag or a missing value is an error', () => {
  assert.deepEqual(parseTypecheckArgs(['--nope']), { error: 'unknown or incomplete option: --nope' })
  assert.deepEqual(parseTypecheckArgs(['--types-from']), { error: 'unknown or incomplete option: --types-from' })
})

test('with the engine\'s types in place, checks both projects', () => {
  assert.deepEqual(typecheckPlan({ hasEngineTypes: true, typesFrom: undefined }), {
    steps: [{ kind: 'tsc', project: 'tsconfig.json' }, { kind: 'tsc', project: 'tsconfig.test.json' }],
  })
})

test('lays a given types file first', () => {
  const plan = typecheckPlan({ hasEngineTypes: false, typesFrom: 'x.d.ts' })
  assert.ok('steps' in plan)
  assert.deepEqual(plan.steps[0], { kind: 'copy', from: 'x.d.ts', to: ENGINE_TYPES })
  assert.equal(plan.steps.length, 1 + PROJECTS.length)
})

test('without types says how to get them', () => {
  const plan = typecheckPlan({ hasEngineTypes: false, typesFrom: undefined })
  assert.ok('error' in plan)
  assert.match(plan.error, /claude --plugin-dir \./)
  assert.match(USAGE, /--types-from/)
})
