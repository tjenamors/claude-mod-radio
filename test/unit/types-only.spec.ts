import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { stripTypeScriptTypes } from 'node:module'

/**
 * Coverage leaves out `*.types.ts`: Node erases a type-only import, so such a file never runs. This
 * keeps that honest: every one of them must strip down to nothing but whitespace and comments.
 */
const typeFiles = async (): Promise<string[]> =>
  (await readdir('lib', { recursive: true })).filter((path) => path.endsWith('.types.ts')).map((path) => `lib/${path}`)

const code = (source: string): string =>
  stripTypeScriptTypes(source).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').trim()

test('there are type-only files to check', async () => assert.ok((await typeFiles()).length > 0))

test('every *.types.ts holds types alone', async () => {
  for (const path of await typeFiles()) assert.equal(code(await readFile(path, 'utf8')), '', path)
})
