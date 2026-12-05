import { NOW_PLAYING_URL } from '../config/now-playing-url'
import type { NowPlaying } from '../now-playing/now-playing.types'
import { parseNowPlaying } from '../now-playing/parse-now-playing'
import type { HttpHost } from './http-host.types'

/** Asks the station what is on air, through the host; an error status rejects like a network failure. */
export async function fetchNowPlaying($: HttpHost, url: string = NOW_PLAYING_URL): Promise<NowPlaying> {
  const { ok, status, text } = await $.http.fetch(url)
  if (!ok) throw new Error(`now playing: HTTP ${status}`)
  return parseNowPlaying(text)
}
