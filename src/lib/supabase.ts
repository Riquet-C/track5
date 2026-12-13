import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const { VITE_SUPABASE_URL: supabaseUrl, VITE_SUPABASE_PUBLISHABLE_KEY: supabaseKey } = import.meta.env

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY: copy them from `supabase status` into .env.local')
}

export const supabase = createClient<Database>(supabaseUrl, supabaseKey)

export type RatingTier = Database['public']['Enums']['rating_tier']

// The attempt number keeps the browser from reusing a failed response when retrying.
export function previewUrl(deezerTrackId: number, attempt: number): string {
  return `${supabaseUrl}/functions/v1/preview?track=${deezerTrackId}&attempt=${attempt}`
}
