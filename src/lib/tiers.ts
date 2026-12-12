import type { RatingTier } from './supabase'

export interface TierOption {
  tier: RatingTier
  label: string
  description: string
  color: string
}

// Ordered from best to worst. Points per tier live in the tier_points table.
export const TIER_OPTIONS: TierOption[] = [
  { tier: 'top10', label: 'TOP 10', description: 'celles qui te mettent par terre', color: 'var(--neon)' },
  { tier: 'favorite', label: 'All time favorite', description: 'tu la connais par cœur', color: 'var(--bead-lilac)' },
  { tier: 'banger', label: 'Banger', description: 'ça fait toujours plaisir', color: 'var(--bead-butter)' },
  { tier: 'ok', label: 'On fait avec', description: 'elle passe, sans plus', color: 'var(--bead-sky)' },
  { tier: 'skip', label: 'Skip', description: 'tu zappes à chaque fois', color: 'var(--bead-pebble)' },
]

// Mirrors max_top10_tracks in the enforce_top10_limit trigger, which is the real guard.
export const TOP10_LIMIT = 10

const MINUS_SIGN = '−'

export function formatPoints(points: number): string {
  if (points > 0) {
    return `+${points}`
  }
  return points < 0 ? `${MINUS_SIGN}${Math.abs(points)}` : '0'
}

export function tierOption(tier: RatingTier): TierOption {
  return TIER_OPTIONS.find((option) => option.tier === tier)!
}
