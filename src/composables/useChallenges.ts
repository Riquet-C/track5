import { ref } from 'vue'
import { whenSessionSettled } from '../lib/session'
import { supabase } from '../lib/supabase'

export interface ChallengeCard {
  slug: string
  title: string
  description: string
  episodeNumber: number
  songCount: number
  isRanked: boolean
}

export function useChallenges() {
  const challenges = ref<ChallengeCard[]>([])
  const loadError = ref<string | null>(null)
  const isLoaded = ref(false)

  async function load(): Promise<void> {
    await whenSessionSettled()
    const [challengeResult, rankedResult] = await Promise.all([
      supabase.from('challenges').select('id, slug, title, description, episode_number, challenge_items (count)').order('position'),
      supabase.from('challenge_rankings').select('challenge_id').eq('rank', 1),
    ])
    if (challengeResult.error || rankedResult.error) {
      loadError.value = 'Les défis ne se chargent pas. Vérifie ta connexion et recharge la page.'
      return
    }

    const rankedChallengeIds = new Set(rankedResult.data.map((row) => row.challenge_id))
    challenges.value = challengeResult.data.map((row) => ({
      slug: row.slug,
      title: row.title,
      description: row.description,
      episodeNumber: row.episode_number,
      songCount: row.challenge_items[0]?.count ?? 0,
      isRanked: rankedChallengeIds.has(row.id),
    }))
    isLoaded.value = true
  }

  return { challenges, isLoaded, loadError, load }
}
