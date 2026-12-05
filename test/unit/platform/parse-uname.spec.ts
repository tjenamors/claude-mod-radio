import { test } from 'node:test'
import assert from 'node:assert/strict'

import { parseUname } from '../../../lib/platform/parse-uname'

test('Darwin is macOS', () => assert.equal(parseUname('Darwin\n'), 'mac'))

test('Linux is linux', () => assert.equal(parseUname('Linux\n'), 'linux'))

test('other Unix kernels, and an empty answer, open URLs the freedesktop way', () => {
  for (const kernel of ['FreeBSD', 'OpenBSD', 'NetBSD', 'SunOS', '  \n']) assert.equal(parseUname(kernel), 'linux')
})

test('a Windows uname (Git Bash, MSYS2, Cygwin) is windows', () => {
  for (const kernel of ['MINGW64_NT-10.0-22631', 'MSYS_NT-10.0', 'CYGWIN_NT-10.0', 'Windows_NT']) {
    assert.equal(parseUname(`${kernel}\r\n`), 'windows')
  }
})

test('an inherited object key is not a kernel name', () => assert.equal(parseUname('constructor'), 'linux'))
