import type { RatingTier } from './supabase'

export interface TierOption {
  tier: RatingTier
  label: string
}

// Ordered from best to worst. Points per tier live in the tier_points table.
export const TIER_OPTIONS: TierOption[] = [
  { tier: 'top10', label: 'TOP 10' },
  { tier: 'favorite', label: 'All time favorite' },
  { tier: 'banger', label: 'Banger' },
  { tier: 'ok', label: 'On fait avec' },
  { tier: 'skip', label: 'Skip' },
]

// Mirrors max_top10_tracks in the enforce_top10_limit trigger, which is the real guard.
export const TOP10_LIMIT = 10
