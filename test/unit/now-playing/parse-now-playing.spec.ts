import { test } from 'node:test'
import assert from 'node:assert/strict'

import { parseNowPlaying } from '../../../lib/now-playing/parse-now-playing'

const body = (nowPlaying: unknown, isOnline: unknown = true): string =>
  JSON.stringify({ is_online: isOnline, now_playing: nowPlaying })

const PLAYING = {
  played_at: 1764936000,
  elapsed: 48,
  remaining: 151,
  song: { id: 'd17b63ac', artist: 'Motörhead', title: 'God Save the Queen', text: 'ignored' },
}

test('reads the song on air from the station\'s now-playing answer', () => {
  assert.deepEqual(parseNowPlaying(body(PLAYING)), {
    isOnline: true,
    song: {
      id: 'd17b63ac',
      artist: 'Motörhead',
      title: 'God Save the Queen',
      playedAt: 1764936000,
      elapsed: 48,
      remaining: 151,
    },
  })
})

test('an offline station has no song, whatever it reports', () => {
  assert.deepEqual(parseNowPlaying(body(PLAYING, false)), { isOnline: false, song: undefined })
  assert.deepEqual(parseNowPlaying(body(PLAYING, 'yes')), { isOnline: false, song: undefined })
})

test('a song without an id or a title is no song; missing numbers and artist read as empty', () => {
  assert.equal(parseNowPlaying(body({ ...PLAYING, song: { ...PLAYING.song, id: '' } })).song, undefined)
  assert.equal(parseNowPlaying(body({ ...PLAYING, song: { ...PLAYING.song, title: 7 } })).song, undefined)
  assert.equal(parseNowPlaying(body({ ...PLAYING, song: null })).song, undefined)
  assert.equal(parseNowPlaying(body(null)).song, undefined)
  assert.deepEqual(parseNowPlaying(body({ song: { id: 'x', title: 'T' }, elapsed: -1, remaining: 'soon' })).song, {
    id: 'x',
    artist: '',
    title: 'T',
    playedAt: 0,
    elapsed: 0,
    remaining: 0,
  })
})

test('anything but a JSON object is refused', () => {
  assert.throws(() => parseNowPlaying('<html>'), SyntaxError)
  assert.throws(() => parseNowPlaying('[]'), /not an object/)
  assert.throws(() => parseNowPlaying('null'), /not an object/)
})
