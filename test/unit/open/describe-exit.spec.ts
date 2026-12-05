import { test } from 'node:test'
import assert from 'node:assert/strict'

import { describeExit } from '../../../lib/open/describe-exit'
import { exited } from '../../support/fake-runner'

test('names the program and its exit code', () => {
  assert.equal(describeExit(['xdg-open', 'u'], exited(3)), 'xdg-open exited with code 3')
})

test('adds the first line of stderr, trimmed', () => {
  assert.equal(describeExit(['open', 'u'], exited(1, '', '  no app\nmore\n')), 'open exited with code 1: no app')
})

test('cuts a long stderr line short', () => {
  const prefix = 'open exited with code 1: '
  assert.equal(describeExit(['open', 'u'], exited(1, '', 'x'.repeat(500))).length, prefix.length + 200)
})
