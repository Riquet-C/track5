import { computed, ref } from 'vue'
import { whenSessionSettled } from '../lib/session'
import { supabase } from '../lib/supabase'

export interface AlbumScore {
  albumId: number
  title: string
  coverUrl: string
  trackCount: number
  ratedCount: number
  score: number | null
}

export interface Top10Song {
  trackId: number
  deezerId: number
  title: string
  albumTitle: string
  coverUrl: string
}

async function fetchAlbumScores(): Promise<AlbumScore[]> {
  const { data, error } = await supabase.from('my_album_scores').select('*').order('position')
  if (error) {
    throw error
  }
  return data.map((row) => ({
    albumId: row.album_id,
    title: row.title,
    coverUrl: row.cover_url,
    trackCount: row.track_count ?? 0,
    ratedCount: row.rated_count ?? 0,
    score: row.score,
  }))
}

async function fetchTop10Songs(): Promise<Top10Song[]> {
  const { data, error } = await supabase
    .from('ratings')
    .select('track_id, tracks!inner (deezer_id, title, track_number, albums!inner (title, cover_url, position))')
    .eq('tier', 'top10')
  if (error) {
    throw error
  }
  return data
    .sort(
      (first, second) =>
        first.tracks.albums.position - second.tracks.albums.position ||
        (first.tracks.track_number ?? 0) - (second.tracks.track_number ?? 0),
    )
    .map(({ track_id, tracks }) => ({
      trackId: track_id,
      deezerId: tracks.deezer_id,
      title: tracks.title,
      albumTitle: tracks.albums.title,
      coverUrl: tracks.albums.cover_url,
    }))
}

export function useMyRanking() {
  const albumScores = ref<AlbumScore[]>([])
  const top10Songs = ref<Top10Song[]>([])
  const loadError = ref<string | null>(null)
  const isLoaded = ref(false)

  async function load(): Promise<void> {
    await whenSessionSettled()
    try {
      ;[albumScores.value, top10Songs.value] = await Promise.all([fetchAlbumScores(), fetchTop10Songs()])
      isLoaded.value = true
    } catch {
      loadError.value = 'Ton classement ne se charge pas. Vérifie ta connexion et recharge la page.'
    }
  }

  const rankedAlbums = computed(() =>
    albumScores.value.filter((album) => album.score !== null).sort((first, second) => second.score! - first.score!),
  )
  const albumsInProgress = computed(() =>
    albumScores.value.filter((album) => album.score === null && album.ratedCount > 0),
  )
  const hasRatings = computed(() => albumScores.value.some((album) => album.ratedCount > 0))

  return { rankedAlbums, albumsInProgress, top10Songs, hasRatings, isLoaded, loadError, load }
}
