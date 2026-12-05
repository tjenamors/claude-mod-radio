import { test } from 'node:test'
import assert from 'node:assert/strict'

import { pollOnce } from '../../../lib/app/poll-once'
import type { NowPlaying, Song } from '../../../lib/now-playing/now-playing.types'

const song: Song = { id: 'abc', artist: 'Motörhead', title: 'Ace of Spades', playedAt: 1, elapsed: 3, remaining: 60 }
const ON_AIR: NowPlaying = { isOnline: true, song }
const OPTIONS = { isAutostart: false, isNowPlaying: true, favorites: [] as string[] }

const deps = (answer: () => Promise<NowPlaying>, playFavorite: (song: Song) => Promise<void> = async () => {}) => {
  const seen = { status: [] as Array<string | undefined>, played: [] as Song[] }
  return {
    seen,
    deps: {
      fetchNowPlaying: answer,
      showStatus: (text: string | undefined) => void seen.status.push(text),
      playFavorite: async (one: Song) => {
        seen.played.push(one)
        return playFavorite(one)
      },
    },
  }
}

test('shows the song on air and asks again just after it ends', async () => {
  const { deps: d, seen } = deps(async () => ON_AIR)
  assert.deepEqual(await pollOnce(d, OPTIONS, 2), { failures: 0, delayMs: 63_000 })
  assert.deepEqual(seen.status, ['♪ TjenaMors Radio: Motörhead – Ace of Spades'])
})

test('with the status line off, nothing is shown', async () => {
  const { deps: d, seen } = deps(async () => ON_AIR)
  await pollOnce(d, { ...OPTIONS, isNowPlaying: false }, 0)
  assert.deepEqual(seen.status, [])
})

test('a favorite that just started is played; one heard mid-song, or no favorite, is not', async () => {
  const fav = { ...OPTIONS, favorites: ['Ace of Spades'] }
  const fresh = deps(async () => ON_AIR)
  await pollOnce(fresh.deps, fav, 0)
  assert.deepEqual(fresh.seen.played, [song])

  const midSong = deps(async () => ({ isOnline: true, song: { ...song, elapsed: 90 } }))
  await pollOnce(midSong.deps, fav, 0)
  const other = deps(async () => ON_AIR)
  await pollOnce(other.deps, { ...OPTIONS, favorites: ['Overkill'] }, 0)
  const offAir = deps(async () => ({ isOnline: false, song: undefined }))
  assert.deepEqual(await pollOnce(offAir.deps, fav, 0), { failures: 0, delayMs: 60_000 })
  assert.deepEqual([...midSong.seen.played, ...other.seen.played, ...offAir.seen.played], [])
  assert.deepEqual(offAir.seen.status, [undefined])
})

test('a favorite that fails to play does not stop the polling', async () => {
  const { deps: d } = deps(async () => ON_AIR, async () => { throw new Error('gone') })
  assert.deepEqual(await pollOnce(d, { ...OPTIONS, favorites: ['Ace of Spades'] }, 0), { failures: 0, delayMs: 63_000 })
})

test('a failed ask clears the line and backs off', async () => {
  const { deps: d, seen } = deps(async () => { throw new Error('offline') })
  assert.deepEqual(await pollOnce(d, OPTIONS, 1), { failures: 2, delayMs: 60_000 })
  assert.deepEqual(seen.status, [undefined])
  const quiet = deps(async () => { throw new Error('offline') })
  await pollOnce(quiet.deps, { ...OPTIONS, isNowPlaying: false }, 0)
  assert.deepEqual(quiet.seen.status, [])
})
