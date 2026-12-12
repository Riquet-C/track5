import '@supabase/functions-js/edge-runtime.d.ts'

const DEEZER_TRACK_API_URL = 'https://api.deezer.com/track/'
const DEEZER_TRACK_ID_PATTERN = /^\d{1,15}$/
const SIGNED_URL_EXPIRY_PATTERN = /exp=(\d+)/
const EXPIRY_SAFETY_MARGIN_SECONDS = 60
const MILLISECONDS_PER_SECOND = 1000
const MAX_CACHED_PREVIEWS = 500

interface CachedPreview {
  url: string
  expiresAtMs: number
}

// Spares Deezer's per-IP rate limit while its signed preview URLs are still valid.
// Ceiling: per isolate, lost on cold start; move to a table if Deezer starts throttling.
const previewCache = new Map<string, CachedPreview>()

function previewExpiryMs(previewUrl: string): number {
  const expiresAtSeconds = Number(previewUrl.match(SIGNED_URL_EXPIRY_PATTERN)?.[1] ?? 0)
  return (expiresAtSeconds - EXPIRY_SAFETY_MARGIN_SECONDS) * MILLISECONDS_PER_SECOND
}

async function fetchPreviewUrl(deezerTrackId: string): Promise<string | null> {
  const response = await fetch(`${DEEZER_TRACK_API_URL}${deezerTrackId}`)
  if (!response.ok) {
    throw new Error(`Deezer track ${deezerTrackId} answered HTTP ${response.status}`)
  }
  const track = await response.json()
  return track.error ? null : track.preview || null
}

async function cachedPreviewUrl(deezerTrackId: string): Promise<string | null> {
  const cached = previewCache.get(deezerTrackId)
  if (cached && cached.expiresAtMs > Date.now()) {
    return cached.url
  }

  const url = await fetchPreviewUrl(deezerTrackId)
  if (!url) {
    return null
  }
  if (previewCache.size >= MAX_CACHED_PREVIEWS) {
    previewCache.clear()
  }
  previewCache.set(deezerTrackId, { url, expiresAtMs: previewExpiryMs(url) })
  return url
}

export default {
  async fetch(request: Request): Promise<Response> {
    const deezerTrackId = new URL(request.url).searchParams.get('track') ?? ''
    if (!DEEZER_TRACK_ID_PATTERN.test(deezerTrackId)) {
      return new Response('Expected a numeric "track" query parameter', { status: 400 })
    }

    try {
      const previewUrl = await cachedPreviewUrl(deezerTrackId)
      if (!previewUrl) {
        return new Response('No preview for this track', { status: 404 })
      }
      return new Response(null, {
        status: 302,
        headers: { Location: previewUrl, 'Cache-Control': 'no-store' },
      })
    } catch (error) {
      console.error('Preview lookup failed', { deezerTrackId, error })
      return new Response('Deezer is unavailable', { status: 502 })
    }
  },
}
