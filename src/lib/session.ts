import { isAuthApiError } from '@supabase/supabase-js'
import { ref } from 'vue'
import { supabase } from './supabase'
import { CaptchaError, getCaptchaToken } from './turnstile'

// Only these answers mean the stored session is gone for good (database reset, deleted user).
const DEAD_SESSION_CODES = new Set(['user_not_found', 'session_not_found', 'bad_jwt'])

export const currentUserId = ref<string | null>(null)
export const hasSessionError = ref(false)
// Set when the anti-bot check failed on the device: usually a blocker (Brave Shields, ad blocker) or a VPN.
export const captchaErrorCode = ref<string | null>(null)

let pendingSignIn: Promise<string> | null = null

async function signInAnonymously(): Promise<string> {
  const captchaToken = await getCaptchaToken()
  const { data, error } = await supabase.auth.signInAnonymously({ options: { captchaToken } })
  if (error || !data.user) {
    throw error ?? new Error('Anonymous sign-in returned no user')
  }
  return data.user.id
}

async function resolveUserId(): Promise<string> {
  const { data: stored } = await supabase.auth.getSession()
  if (!stored.session) {
    return signInAnonymously()
  }

  const { data, error } = await supabase.auth.getUser()
  if (data.user) {
    return data.user.id
  }
  const isDeadSession = isAuthApiError(error) && DEAD_SESSION_CODES.has(error.code ?? '')
  if (!isDeadSession) {
    // A network failure must not replace the session: that would orphan the user's ratings.
    return stored.session.user.id
  }
  await supabase.auth.signOut({ scope: 'local' })
  return signInAnonymously()
}

// Concurrent callers share one attempt, so a burst of clicks cannot create several anonymous users.
export function requireUserId(): Promise<string> {
  if (currentUserId.value) {
    return Promise.resolve(currentUserId.value)
  }
  pendingSignIn ??= resolveUserId()
    .then((userId) => {
      currentUserId.value = userId
      hasSessionError.value = false
      captchaErrorCode.value = null
      return userId
    })
    .catch((error: unknown) => {
      hasSessionError.value = true
      captchaErrorCode.value = error instanceof CaptchaError ? error.code : null
      throw error
    })
    .finally(() => {
      pendingSignIn = null
    })
  return pendingSignIn
}

// Resolves once the startup sign-in attempt is over, whatever its outcome, so pages can show
// skeletons immediately and read the visitor's own data as soon as the session is known.
// After a failed attempt it answers null at once: only an explicit retry or a save signs in again.
export function whenSessionSettled(): Promise<string | null> {
  if (hasSessionError.value && !pendingSignIn) {
    return Promise.resolve(null)
  }
  return requireUserId().catch(() => null)
}
