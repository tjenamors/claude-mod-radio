import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

import { FAVORITE_FIELDS } from '../../../lib/config/favorite-fields'

const manifest = JSON.parse(await readFile('.claude-plugin/plugin.json', 'utf8')) as { userConfig: object }
const keys = Object.keys(manifest.userConfig)

test('every setting starts with the mod name, so it cannot clash with another mod in the tjenamors plugin', () => {
  assert.deepEqual(keys.filter((key) => !/^radio[A-Z0-9]/.test(key)), [])
})

test('the favorite fields are settings in the manifest', () => {
  for (const field of FAVORITE_FIELDS) assert.ok(keys.includes(field), field)
})
