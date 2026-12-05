import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

import { LOCAL_SURFACES } from '../../../lib/config/local-surfaces'
import { RADIO_COMMAND } from '../../../lib/config/radio-command'
import { RUN_TIMEOUT_MS } from '../../../lib/config/run-timeout'
import { SITE_URL } from '../../../lib/config/site-url'
import { STATION_NAME } from '../../../lib/config/station-name'
import { STDERR_LIMIT } from '../../../lib/config/stderr-limit'
import { LINUX_OPENERS, WSL_OPENERS } from '../../../lib/open/opener-candidates'
import { isWebUrl } from '../../../lib/open/is-web-url'

test('the site is the station\'s own https page', () => {
  assert.equal(SITE_URL, 'https://tjenamors.se/')
  assert.equal(isWebUrl(SITE_URL), true)
})

test('the command is /tjenamors:radio, never Claude Code\'s own /radio, with a plain description', () => {
  assert.deepEqual(RADIO_COMMAND, { name: 'tjenamors:radio', description: 'Open TjenaMors Radio in your web browser' })
})

test('commands/radio.md declares the command under the plugin\'s name, with the same description', async () => {
  const manifest = JSON.parse(await readFile('.claude-plugin/plugin.json', 'utf8')) as { name: string }
  const markdown = await readFile('commands/radio.md', 'utf8')
  assert.equal(`${manifest.name}:radio`, RADIO_COMMAND.name)
  assert.match(markdown, new RegExp(`^---\\r?\\ndescription: ${RADIO_COMMAND.description}\\r?\\n---\\r?\\n`))
})

test('the station name, limits and local surfaces are what the mod relies on', () => {
  assert.equal(STATION_NAME, 'TjenaMors Radio')
  assert.equal(RUN_TIMEOUT_MS, 10_000)
  assert.equal(STDERR_LIMIT, 200)
  assert.deepEqual([...LOCAL_SURFACES], ['terminal', 'desktop', 'vscode'])
})

test('openers are tried in this order', () => {
  assert.deepEqual(LINUX_OPENERS, ['xdg-open'])
  assert.deepEqual(WSL_OPENERS, ['wslview', 'xdg-open', 'explorer.exe'])
})
