import { test } from 'node:test'
import assert from 'node:assert/strict'

import { isWebUrl } from '../../../lib/open/is-web-url'

test('an https URL is a web URL', () => assert.equal(isWebUrl('https://tjenamors.se/'), true))

test('anything else is refused', () => {
  const refused = ['http://tjenamors.se/', 'file:///etc/passwd', 'javascript:alert(1)', 'not a url', '',
    'https://tjenamors.se/ --flag', '-https://tjenamors.se/', 'https://user:secret@tjenamors.se/']
  for (const value of refused) assert.equal(isWebUrl(value), false, value)
})
