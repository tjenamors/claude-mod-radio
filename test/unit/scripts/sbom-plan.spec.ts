import { test } from 'node:test'
import assert from 'node:assert/strict'

import { DEFAULT_OUT, USAGE, parseSbomArgs, sbomEndpoint, sbomText } from '../../../scripts/lib/sbom-plan.mjs'

test('reads the repo, the output file, help and dry run', () => {
  assert.deepEqual(parseSbomArgs(['--repo', 'o/r']), { isHelp: false, isDryRun: false, repo: 'o/r', out: DEFAULT_OUT })
  assert.deepEqual(parseSbomArgs(['-h', '--dry-run', '--repo', 'o/r', '--out', 'x.json']),
    { isHelp: true, isDryRun: true, repo: 'o/r', out: 'x.json' })
  assert.deepEqual(parseSbomArgs(['--help']), { isHelp: true, isDryRun: false, repo: undefined, out: DEFAULT_OUT })
})

test('an unknown flag, a missing value or no repo is an error', () => {
  assert.deepEqual(parseSbomArgs(['--nope']), { error: 'unknown or incomplete option: --nope' })
  assert.deepEqual(parseSbomArgs(['--out']), { error: 'unknown or incomplete option: --out' })
  assert.deepEqual(parseSbomArgs([]), { error: '--repo OWNER/REPO is required' })
})

test('the endpoint is the dependency graph export of an owner/repo', () => {
  assert.equal(sbomEndpoint('tjenamors/claude-mod-radio'), 'repos/tjenamors/claude-mod-radio/dependency-graph/sbom')
  assert.throws(() => sbomEndpoint('no-slash'), /not an OWNER\/REPO: no-slash/)
  assert.throws(() => sbomEndpoint('a/b/c'), /not an OWNER\/REPO/)
  assert.throws(() => sbomEndpoint('a/b c'), /not an OWNER\/REPO/)
})

test('keeps the SPDX document alone, pretty-printed with a final newline', () => {
  const sbom = { spdxVersion: 'SPDX-2.3', packages: [{ name: 'typescript' }] }
  assert.equal(sbomText(JSON.stringify({ sbom })), `${JSON.stringify(sbom, null, 2)}\n`)
})

test('refuses what is not an SPDX document with packages', () => {
  assert.throws(() => sbomText('not json'), /not JSON/)
  assert.throws(() => sbomText('null'), /no SPDX document/)
  assert.throws(() => sbomText(JSON.stringify({ sbom: { spdxVersion: 'CycloneDX', packages: [] } })), /no SPDX document/)
  assert.throws(() => sbomText(JSON.stringify({ sbom: { spdxVersion: 'SPDX-2.3' } })), /no SPDX document/)
  assert.match(USAGE, /--repo/)
})
