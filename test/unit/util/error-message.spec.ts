import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'

import { errorMessage } from '../../../lib/util/error-message'

test('an Error gives its message', () => assert.equal(errorMessage(new Error('boom')), 'boom'))

test('an Error from another realm, or any object with a message, gives its message', () => {
  assert.equal(errorMessage(runInNewContext('new Error("far away")')), 'far away')
  assert.equal(errorMessage({ message: 'plain object' }), 'plain object')
})

test('strings, numbers and other primitives are turned into text', () => {
  assert.equal(errorMessage('plain'), 'plain')
  assert.equal(errorMessage(42), '42')
  assert.equal(errorMessage(false), 'false')
  assert.equal(errorMessage(10n), '10')
})

test('what has no readable text is an unknown error, and never throws', () => {
  for (const value of [undefined, null, new Error(''), {}, Object.create(null), { message: 3 }, Symbol('s')]) {
    assert.equal(errorMessage(value), 'unknown error')
  }
})
