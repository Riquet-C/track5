import { ref } from 'vue'
import { previewUrl } from '../lib/supabase'

// Deezer throttles bursts for a few seconds: retrying with a growing delay rides out a launch-day rush.
const MAX_PLAY_ATTEMPTS = 3
const RETRY_DELAY_MS = 1500

const audio = new Audio()
const playingTrackId = ref<number | null>(null)
const playbackError = ref<string | null>(null)

audio.addEventListener('ended', () => {
  playingTrackId.value = null
})

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

function isStillWanted(deezerTrackId: number): boolean {
  return playingTrackId.value === deezerTrackId
}

async function playWithRetries(deezerTrackId: number): Promise<void> {
  for (let attempt = 1; attempt <= MAX_PLAY_ATTEMPTS; attempt++) {
    audio.src = previewUrl(deezerTrackId, attempt)
    try {
      await audio.play()
      return
    } catch (error) {
      const isBlockedByBrowser = error instanceof DOMException && error.name === 'NotAllowedError'
      if (isBlockedByBrowser || attempt === MAX_PLAY_ATTEMPTS) {
        throw error
      }
      await wait(RETRY_DELAY_MS * attempt)
      if (!isStillWanted(deezerTrackId)) {
        return
      }
    }
  }
}

async function toggle(deezerTrackId: number): Promise<void> {
  playbackError.value = null
  if (isStillWanted(deezerTrackId)) {
    stop()
    return
  }

  playingTrackId.value = deezerTrackId
  try {
    await playWithRetries(deezerTrackId)
  } catch {
    if (isStillWanted(deezerTrackId)) {
      playingTrackId.value = null
      playbackError.value = "Impossible de lire l'extrait pour le moment. Réessaie dans quelques secondes."
    }
  }
}

function stop(): void {
  audio.pause()
  playingTrackId.value = null
}

// One shared player so starting a preview stops the previous one.
export function usePreviewPlayer() {
  return { playingTrackId, playbackError, toggle, stop }
}
