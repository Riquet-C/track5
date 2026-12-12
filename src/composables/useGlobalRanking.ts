import { ref } from 'vue'
import type { RankedAlbum } from '../components/RankedAlbumList.vue'
import type { SongSummary } from '../components/SongListItem.vue'
import { formatFanCount } from '../lib/format'
import { supabase, type RatingTier } from '../lib/supabase'

export interface CountedSong extends SongSummary {
  trackId: number
  voteCount: number
}

const SONGS_PER_LIST = 10

async function fetchAlbums(): Promise<RankedAlbum[]> {
  const { data, error } = await supabase.rpc('global_album_ranking')
  if (error) {
    throw error
  }
  return data.map((row) => ({
    albumId: row.album_id,
    title: row.title,
    coverUrl: row.cover_url,
    score: row.weighted_score,
    detail: `Noté en entier par ${formatFanCount(row.voter_count)}`,
  }))
}

async function fetchSongsByTier(tier: RatingTier): Promise<CountedSong[]> {
  const { data, error } = await supabase.rpc('global_song_tier_counts', {
    requested_tier: tier,
    max_songs: SONGS_PER_LIST,
  })
  if (error) {
    throw error
  }
  return data.map((row) => ({
    trackId: row.track_id,
    deezerId: row.deezer_id,
    title: row.title,
    albumTitle: row.album_title,
    coverUrl: row.cover_url,
    voteCount: row.vote_count,
  }))
}

async function fetchVoterCount(): Promise<number> {
  const { data, error } = await supabase.rpc('global_voter_count')
  if (error) {
    throw error
  }
  return data
}

export function useGlobalRanking() {
  const albums = ref<RankedAlbum[]>([])
  const top10Songs = ref<CountedSong[]>([])
  const skippedSongs = ref<CountedSong[]>([])
  const voterCount = ref(0)
  const isLoaded = ref(false)
  const loadError = ref<string | null>(null)

  async function load(): Promise<void> {
    try {
      ;[albums.value, top10Songs.value, skippedSongs.value, voterCount.value] = await Promise.all([
        fetchAlbums(),
        fetchSongsByTier('top10'),
        fetchSongsByTier('skip'),
        fetchVoterCount(),
      ])
      isLoaded.value = true
    } catch {
      loadError.value = 'Le classement général ne se charge pas. Vérifie ta connexion et recharge la page.'
    }
  }

  return { albums, top10Songs, skippedSongs, voterCount, isLoaded, loadError, load }
}
