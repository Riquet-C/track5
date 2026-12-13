import { computed, ref } from 'vue'
import { whenSessionSettled } from '../lib/session'
import { supabase } from '../lib/supabase'

export type AlbumStatus = 'done' | 'in-progress' | 'new'

export interface AlbumProgress {
  albumId: number
  title: string
  coverUrl: string
  trackCount: number
  ratedCount: number
  score: number | null
  status: AlbumStatus
}

function albumStatus(ratedCount: number, trackCount: number): AlbumStatus {
  if (ratedCount === 0) {
    return 'new'
  }
  return ratedCount === trackCount ? 'done' : 'in-progress'
}

async function fetchAlbumProgress(): Promise<AlbumProgress[]> {
  const { data, error } = await supabase.from('my_album_scores').select('*').order('position')
  if (error) {
    throw error
  }
  return data.map((row) => {
    const trackCount = row.track_count ?? 0
    const ratedCount = row.rated_count ?? 0
    return {
      albumId: row.album_id,
      title: row.title,
      coverUrl: row.cover_url,
      trackCount,
      ratedCount,
      score: row.score,
      status: albumStatus(ratedCount, trackCount),
    }
  })
}

async function fetchTop10Count(): Promise<number> {
  const { count, error } = await supabase.from('ratings').select('*', { count: 'exact', head: true }).eq('tier', 'top10')
  if (error) {
    throw error
  }
  return count ?? 0
}

async function fetchLastRatedAlbumId(): Promise<number | null> {
  const { data, error } = await supabase
    .from('ratings')
    .select('tracks!inner (album_id)')
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) {
    throw error
  }
  return data?.tracks.album_id ?? null
}

export function useHomeProgress() {
  const albums = ref<AlbumProgress[]>([])
  const top10Count = ref(0)
  const lastRatedAlbumId = ref<number | null>(null)
  const loadError = ref<string | null>(null)
  const isLoaded = ref(false)

  async function load(): Promise<void> {
    await whenSessionSettled()
    try {
      ;[albums.value, top10Count.value, lastRatedAlbumId.value] = await Promise.all([
        fetchAlbumProgress(),
        fetchTop10Count(),
        fetchLastRatedAlbumId(),
      ])
      isLoaded.value = true
    } catch {
      loadError.value = 'Les albums ne se chargent pas. Vérifie ta connexion et recharge la page.'
    }
  }

  const totals = computed(() => ({
    rated: albums.value.reduce((sum, album) => sum + album.ratedCount, 0),
    tracks: albums.value.reduce((sum, album) => sum + album.trackCount, 0),
    done: albums.value.filter((album) => album.status === 'done').length,
    inProgress: albums.value.filter((album) => album.status === 'in-progress').length,
    new: albums.value.filter((album) => album.status === 'new').length,
  }))

  // The album to resume: the last one rated if unfinished, else the first unfinished one.
  const nextAlbum = computed(() => {
    const unfinished = albums.value.filter((album) => album.status !== 'done')
    return unfinished.find((album) => album.albumId === lastRatedAlbumId.value) ?? unfinished[0] ?? null
  })

  return { albums, top10Count, totals, nextAlbum, isLoaded, loadError, load }
}
