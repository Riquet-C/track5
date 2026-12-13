import type { PostgrestError } from '@supabase/supabase-js'
import { computed, ref } from 'vue'
import { requireUserId, whenSessionSettled } from '../lib/session'
import { supabase, type RatingTier } from '../lib/supabase'

export interface Track {
  id: number
  deezer_id: number
  title: string
  track_number: number
  duration_seconds: number
}

export interface AlbumWithTracks {
  id: number
  title: string
  cover_url: string
  release_date: string
  era_color: string
  tracks: Track[]
}

type TierByTrackId = Partial<Record<number, RatingTier>>

const CHECK_VIOLATION_CODE = '23514'

function unwrap<T>({ data, error }: { data: T | null; error: PostgrestError | null }): T {
  if (error) {
    throw error
  }
  if (data === null) {
    throw new Error('Supabase returned no data')
  }
  return data
}

const NO_SESSION_MESSAGE = "Impossible de créer ta session pour l'instant. Réessaie dans quelques minutes."

function saveErrorMessage(error: PostgrestError): string {
  if (error.code === CHECK_VIOLATION_CODE) {
    return "Ton TOP 10 est complet : retire un morceau avant d'en ajouter un autre."
  }
  return "La note n'a pas été enregistrée. Réessaie dans un instant."
}

async function fetchAlbum(albumId: number): Promise<AlbumWithTracks> {
  return unwrap(
    await supabase
      .from('albums')
      .select('id, title, cover_url, release_date, era_color, tracks (id, deezer_id, title, track_number, duration_seconds)')
      .eq('id', albumId)
      .not('tracks.track_number', 'is', null)
      .order('track_number', { referencedTable: 'tracks' })
      .single(),
  )
}

async function fetchAlbumRatings(albumId: number): Promise<TierByTrackId> {
  const rows = unwrap(
    await supabase.from('ratings').select('track_id, tier, tracks!inner (album_id)').eq('tracks.album_id', albumId),
  )
  return Object.fromEntries(rows.map((row) => [row.track_id, row.tier]))
}

async function fetchTop10Count(): Promise<number> {
  const { count, error } = await supabase.from('ratings').select('*', { count: 'exact', head: true }).eq('tier', 'top10')
  if (error) {
    throw error
  }
  return count ?? 0
}

async function fetchTierPoints(): Promise<Partial<Record<RatingTier, number>>> {
  const rows = unwrap(await supabase.from('tier_points').select('tier, points'))
  return Object.fromEntries(rows.map((row) => [row.tier, row.points]))
}

function persistRating(userId: string, trackId: number, tier: RatingTier | null) {
  if (tier === null) {
    return supabase.from('ratings').delete().eq('user_id', userId).eq('track_id', trackId)
  }
  return supabase.from('ratings').upsert({ user_id: userId, track_id: trackId, tier }, { onConflict: 'user_id,track_id' })
}

// Ratings are updated optimistically and rolled back if the database refuses them.
// Ceiling: rapid clicks on one track are not serialized; add a per-track queue if that shows up.
export function useAlbumRatings(albumId: number) {
  const album = ref<AlbumWithTracks | null>(null)
  const ratings = ref<TierByTrackId>({})
  const top10Count = ref(0)
  const tierPoints = ref<Partial<Record<RatingTier, number>>>({})
  const loadError = ref<string | null>(null)
  const saveError = ref<string | null>(null)

  async function load(): Promise<void> {
    await whenSessionSettled()
    try {
      ;[album.value, ratings.value, top10Count.value, tierPoints.value] = await Promise.all([
        fetchAlbum(albumId),
        fetchAlbumRatings(albumId),
        fetchTop10Count(),
        fetchTierPoints(),
      ])
    } catch {
      loadError.value = "Impossible de charger l'album. Vérifie ta connexion et recharge la page."
    }
  }

  function applyLocally(trackId: number, tier: RatingTier | null): void {
    const previousTier = ratings.value[trackId]
    if (previousTier === 'top10') {
      top10Count.value--
    }
    if (tier === 'top10') {
      top10Count.value++
    }
    if (tier === null) {
      delete ratings.value[trackId]
      return
    }
    ratings.value[trackId] = tier
  }

  async function rate(trackId: number, tier: RatingTier | null): Promise<void> {
    const previousTier = ratings.value[trackId] ?? null
    if (previousTier === tier) {
      return
    }

    saveError.value = null
    const userId = await requireUserId().catch(() => null)
    if (!userId) {
      saveError.value = NO_SESSION_MESSAGE
      return
    }
    applyLocally(trackId, tier)
    const { error } = await persistRating(userId, trackId, tier)
    if (error) {
      applyLocally(trackId, previousTier)
      saveError.value = saveErrorMessage(error)
    }
  }

  const ratedCount = computed(() => Object.keys(ratings.value).length)

  const albumScore = computed<number | null>(() => {
    const tracks = album.value?.tracks ?? []
    const isFullyRated = tracks.length > 0 && ratedCount.value === tracks.length
    if (!isFullyRated) {
      return null
    }
    const totalPoints = tracks.reduce((sum, track) => sum + (tierPoints.value[ratings.value[track.id]!] ?? 0), 0)
    return totalPoints / tracks.length
  })

  return { album, ratings, top10Count, tierPoints, loadError, saveError, ratedCount, albumScore, load, rate }
}
