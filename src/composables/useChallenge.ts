import { computed, ref } from 'vue'
import type { SongSummary } from '../components/SongListItem.vue'
import { requireUserId, whenSessionSettled } from '../lib/session'
import { supabase } from '../lib/supabase'

export interface ChallengeSong extends SongSummary {
  trackId: number
  note: string | null
}

export interface CommunityEntry {
  song: ChallengeSong
  averageRank: number
  voterCount: number
}

interface ChallengeDetails {
  id: number
  title: string
  description: string
  episodeNumber: number
  episodeUrl: string
}

async function fetchChallenge(slug: string) {
  const { data, error } = await supabase
    .from('challenges')
    .select(
      'id, title, description, episode_number, episode_url, challenge_items (position, album_label, note, tracks (id, deezer_id, title, albums (title, cover_url)))',
    )
    .eq('slug', slug)
    .order('position', { referencedTable: 'challenge_items' })
    .single()
  if (error) {
    throw error
  }
  const details: ChallengeDetails = {
    id: data.id,
    title: data.title,
    description: data.description,
    episodeNumber: data.episode_number,
    episodeUrl: data.episode_url,
  }
  const songs: ChallengeSong[] = data.challenge_items.map((item) => ({
    trackId: item.tracks.id,
    deezerId: item.tracks.deezer_id,
    title: item.tracks.title,
    albumTitle: item.album_label ?? item.tracks.albums.title,
    coverUrl: item.tracks.albums.cover_url,
    note: item.note,
  }))
  return { details, songs }
}

async function fetchMyRanks(challengeId: number): Promise<Map<number, number>> {
  const { data, error } = await supabase.from('challenge_rankings').select('track_id, rank').eq('challenge_id', challengeId)
  if (error) {
    throw error
  }
  return new Map(data.map((row) => [row.track_id, row.rank]))
}

function orderByMyRanks(songs: ChallengeSong[], myRanks: Map<number, number>): ChallengeSong[] {
  if (myRanks.size === 0) {
    return songs
  }
  return [...songs].sort((first, second) => myRanks.get(first.trackId)! - myRanks.get(second.trackId)!)
}

export function useChallenge(slug: string) {
  const challenge = ref<ChallengeDetails | null>(null)
  const orderedSongs = ref<ChallengeSong[]>([])
  const savedRanks = ref(new Map<number, number>())
  const community = ref<CommunityEntry[]>([])
  const loadError = ref<string | null>(null)
  const saveError = ref<string | null>(null)
  const isSaving = ref(false)

  async function loadCommunity(challengeId: number, songs: ChallengeSong[]): Promise<void> {
    const { data, error } = await supabase.rpc('global_challenge_ranking', { target_challenge_id: challengeId })
    if (error) {
      throw error
    }
    const songsById = new Map(songs.map((song) => [song.trackId, song]))
    community.value = data.map((row) => ({
      song: songsById.get(row.track_id)!,
      averageRank: row.average_rank,
      voterCount: row.voter_count,
    }))
  }

  // The community ranking is loaded upfront for its voter count, but only shown once the user saved.
  async function load(): Promise<void> {
    await whenSessionSettled()
    try {
      const { details, songs } = await fetchChallenge(slug)
      savedRanks.value = await fetchMyRanks(details.id)
      challenge.value = details
      orderedSongs.value = orderByMyRanks(songs, savedRanks.value)
      await loadCommunity(details.id, songs)
    } catch {
      loadError.value = 'Ce défi ne se charge pas. Vérifie ta connexion et recharge la page.'
    }
  }

  function move(fromIndex: number, toIndex: number): void {
    const songs = [...orderedSongs.value]
    const [moved] = songs.splice(fromIndex, 1)
    songs.splice(toIndex, 0, moved!)
    orderedSongs.value = songs
  }

  async function save(): Promise<void> {
    if (!challenge.value) {
      return
    }
    isSaving.value = true
    saveError.value = null
    const userId = await requireUserId().catch(() => null)
    if (!userId) {
      saveError.value = "Impossible de créer ta session pour l'instant. Réessaie dans quelques minutes."
      isSaving.value = false
      return
    }
    const trackIds = orderedSongs.value.map((song) => song.trackId)
    const { error } = await supabase.rpc('save_challenge_ranking', {
      target_challenge_id: challenge.value.id,
      ranked_track_ids: trackIds,
    })
    if (error) {
      saveError.value = "Ton classement n'a pas été enregistré. Réessaie dans un instant."
      isSaving.value = false
      return
    }
    savedRanks.value = new Map(trackIds.map((trackId, index) => [trackId, index + 1]))
    try {
      await loadCommunity(challenge.value.id, orderedSongs.value)
    } catch {
      saveError.value = 'Ton classement est enregistré, mais celui de la communauté ne se charge pas.'
    }
    isSaving.value = false
  }

  function restoreSavedOrder(): void {
    orderedSongs.value = orderByMyRanks(orderedSongs.value, savedRanks.value)
  }

  const hasSavedRanking = computed(() => savedRanks.value.size > 0)
  const communityVoterCount = computed(() => community.value[0]?.voterCount ?? 0)
  const averageRankByTrack = computed(
    () => new Map(community.value.map((entry) => [entry.song.trackId, entry.averageRank])),
  )
  const hasUnsavedChanges = computed(() =>
    orderedSongs.value.some((song, index) => savedRanks.value.get(song.trackId) !== index + 1),
  )

  return {
    challenge,
    orderedSongs,
    savedRanks,
    community,
    loadError,
    saveError,
    isSaving,
    hasSavedRanking,
    hasUnsavedChanges,
    communityVoterCount,
    averageRankByTrack,
    load,
    move,
    save,
    restoreSavedOrder,
  }
}
