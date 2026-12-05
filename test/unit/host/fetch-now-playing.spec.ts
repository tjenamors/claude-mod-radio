import { test } from 'node:test'
import assert from 'node:assert/strict'

import { NOW_PLAYING_URL } from '../../../lib/config/now-playing-url'
import { fetchNowPlaying } from '../../../lib/host/fetch-now-playing'

const http = (answer: () => Promise<{ status: number; text: string }>, sleep = () => new Promise<void>(() => {})) => {
  const urls: string[] = []
  const sleeps: number[] = []
  return {
    urls,
    sleeps,
    $: {
      http: {
        fetch: async (url: string) => {
          urls.push(url)
          const { status, text } = await answer()
          return { status, ok: status >= 200 && status < 300, text }
        },
      },
      clock: {
        sleep: (ms: number) => {
          sleeps.push(ms)
          return sleep()
        },
      },
    },
  }
}

test('the station\'s own now-playing API, over https, is the only address asked', () => {
  assert.equal(NOW_PLAYING_URL, 'https://radio.tjenamors.se/api/nowplaying/1')
})

test('asks the station through the host, with a 10 second limit, and reads its answer', async () => {
  const { $, urls, sleeps } = http(async () => ({ status: 200, text: JSON.stringify({ is_online: false }) }))
  assert.deepEqual(await fetchNowPlaying($), { isOnline: false, song: undefined })
  assert.deepEqual(urls, [NOW_PLAYING_URL])
  assert.deepEqual(sleeps, [10_000])
})

test('an error status is a failure, not an empty answer', async () => {
  const { $ } = http(async () => ({ status: 503, text: 'down' }))
  await assert.rejects(fetchNowPlaying($), /now playing: HTTP 503/)
})

test('a request that never answers fails when the limit passes, so polling backs off instead of stopping', async () => {
  const { $ } = http(() => new Promise(() => {}), async () => undefined)
  await assert.rejects(fetchNowPlaying($), /now playing: no answer in 10 s/)
})
