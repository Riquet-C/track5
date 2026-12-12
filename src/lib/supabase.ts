import type { InjectionKey } from 'vue'
import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const { VITE_SUPABASE_URL: supabaseUrl, VITE_SUPABASE_PUBLISHABLE_KEY: supabaseKey } = import.meta.env

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY: copy them from `supabase status` into .env.local')
}

export const supabase = createClient<Database>(supabaseUrl, supabaseKey)

export type RatingTier = Database['public']['Enums']['rating_tier']

export function previewUrl(deezerTrackId: number): string {
  return `${supabaseUrl}/functions/v1/preview?track=${deezerTrackId}`
}

// getUser() asks the server, so a stored session whose user was deleted (database reset) is replaced.
export async function ensureSession(): Promise<string> {
  const { data } = await supabase.auth.getUser()
  if (data.user) {
    return data.user.id
  }

  await supabase.auth.signOut({ scope: 'local' })
  const { data: anonymous, error } = await supabase.auth.signInAnonymously()
  if (error || !anonymous.user) {
    throw error ?? new Error('Anonymous sign-in returned no user')
  }
  return anonymous.user.id
}

export const USER_ID_KEY: InjectionKey<string> = Symbol('userId')
