import { createClient } from '@supabase/supabase-js'

const { VITE_SUPABASE_URL: supabaseUrl, VITE_SUPABASE_PUBLISHABLE_KEY: supabaseKey } = import.meta.env

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY: copy them from `supabase status` into .env.local')
}

export const supabase = createClient(supabaseUrl, supabaseKey)

export async function ensureSession(): Promise<void> {
  const { data } = await supabase.auth.getSession()
  if (data.session) {
    return
  }

  const { error } = await supabase.auth.signInAnonymously()
  if (error) {
    throw error
  }
}
