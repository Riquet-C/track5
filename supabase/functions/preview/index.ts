import '@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from '@supabase/supabase-js'

const DEEZER_TRACK_API_URL = 'https://api.deezer.com/track/'
const DEEZER_QUOTA_EXCEEDED_CODE = 4
const DEEZER_TRACK_ID_PATTERN = /^\d{1,15}$/
const SIGNED_URL_EXPIRY_PATTERN = /exp=(\d+)/
const EXPIRY_SAFETY_MARGIN_SECONDS = 60
const MILLISECONDS_PER_SECOND = 1000
const MAX_MEMORY_CACHED_PREVIEWS = 500
const RETRY_AFTER_SECONDS = 2

interface CachedPreview {
  url: string
  expiresAtMs: number
}

class DeezerQuotaExceeded extends Error {}

const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL')!,
  JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!)['default'],
)

// First level, per isolate: spares the database for songs played over and over.
const memoryCache = new Map<string, CachedPreview>()

function rememberInMemory(deezerTrackId: string, preview: CachedPreview): void {
  if (memoryCache.size >= MAX_MEMORY_CACHED_PREVIEWS) {
    memoryCache.clear()
  }
  memoryCache.set(deezerTrackId, preview)
}

function previewExpiryMs(previewUrl: string): number {
  const expiresAtSeconds = Number(previewUrl.match(SIGNED_URL_EXPIRY_PATTERN)?.[1] ?? 0)
  return (expiresAtSeconds - EXPIRY_SAFETY_MARGIN_SECONDS) * MILLISECONDS_PER_SECOND
}

// Returns undefined for songs outside the catalog, so the function is not an open Deezer proxy.
async function findCatalogPreview(deezerTrackId: string): Promise<CachedPreview | null | undefined> {
  const { data, error } = await supabaseAdmin
    .from('tracks')
    .select('deezer_id, preview_cache (preview_url, expires_at)')
    .eq('deezer_id', deezerTrackId)
    .maybeSingle()
  if (error) {
    throw error
  }
  if (!data) {
    return undefined
  }
  const cached = Array.isArray(data.preview_cache) ? data.preview_cache[0] : data.preview_cache
  if (!cached) {
    return null
  }
  return { url: cached.preview_url, expiresAtMs: new Date(cached.expires_at).getTime() }
}

async function fetchFromDeezer(deezerTrackId: string): Promise<CachedPreview | null> {
  const response = await fetch(`${DEEZER_TRACK_API_URL}${deezerTrackId}`)
  if (!response.ok) {
    throw new Error(`Deezer track ${deezerTrackId} answered HTTP ${response.status}`)
  }
  const track = await response.json()
  if (track.error?.code === DEEZER_QUOTA_EXCEEDED_CODE) {
    throw new DeezerQuotaExceeded()
  }
  if (track.error || !track.preview) {
    return null
  }
  return { url: track.preview, expiresAtMs: previewExpiryMs(track.preview) }
}

async function storePreview(deezerTrackId: string, preview: CachedPreview): Promise<void> {
  const { error } = await supabaseAdmin.from('preview_cache').upsert({
    deezer_track_id: Number(deezerTrackId),
    preview_url: preview.url,
    expires_at: new Date(preview.expiresAtMs).toISOString(),
  })
  if (error) {
    console.error('Preview cache write failed', { deezerTrackId, error })
  }
}

async function resolvePreview(deezerTrackId: string): Promise<CachedPreview | null> {
  const inMemory = memoryCache.get(deezerTrackId)
  if (inMemory && inMemory.expiresAtMs > Date.now()) {
    return inMemory
  }

  const stored = await findCatalogPreview(deezerTrackId)
  if (stored === undefined) {
    return null
  }
  if (stored && stored.expiresAtMs > Date.now()) {
    rememberInMemory(deezerTrackId, stored)
    return stored
  }

  const fresh = await fetchFromDeezer(deezerTrackId)
  if (fresh) {
    rememberInMemory(deezerTrackId, fresh)
    await storePreview(deezerTrackId, fresh)
  }
  return fresh
}

export default {
  async fetch(request: Request): Promise<Response> {
    const deezerTrackId = new URL(request.url).searchParams.get('track') ?? ''
    if (!DEEZER_TRACK_ID_PATTERN.test(deezerTrackId)) {
      return new Response('Expected a numeric "track" query parameter', { status: 400 })
    }

    try {
      const preview = await resolvePreview(deezerTrackId)
      if (!preview) {
        return new Response('No preview for this track', { status: 404 })
      }
      return new Response(null, { status: 302, headers: { Location: preview.url, 'Cache-Control': 'no-store' } })
    } catch (error) {
      if (error instanceof DeezerQuotaExceeded) {
        return new Response('Deezer is busy, retry shortly', {
          status: 503,
          headers: { 'Retry-After': String(RETRY_AFTER_SECONDS) },
        })
      }
      console.error('Preview lookup failed', { deezerTrackId, error })
      return new Response('Deezer is unavailable', { status: 502 })
    }
  },
}
