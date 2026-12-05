import { test } from 'node:test'
import assert from 'node:assert/strict'

import { NOW_PLAYING_URL } from '../../../lib/config/now-playing-url'
import { fetchNowPlaying } from '../../../lib/host/fetch-now-playing'

const http = (status: number, text: string) => {
  const urls: string[] = []
  return {
    urls,
    $: {
      http: {
        fetch: async (url: string) => {
          urls.push(url)
          return { status, ok: status >= 200 && status < 300, text }
        },
      },
    },
  }
}

test('the station\'s own now-playing API, over https, is the only address asked', () => {
  assert.equal(NOW_PLAYING_URL, 'https://radio.tjenamors.se/api/nowplaying/1')
})

test('asks the station through the host and reads its answer', async () => {
  const { $, urls } = http(200, JSON.stringify({ is_online: false }))
  assert.deepEqual(await fetchNowPlaying($), { isOnline: false, song: undefined })
  assert.deepEqual(urls, [NOW_PLAYING_URL])
})

test('an error status is a failure, not an empty answer', async () => {
  const { $ } = http(503, 'down')
  await assert.rejects(fetchNowPlaying($), /now playing: HTTP 503/)
})
