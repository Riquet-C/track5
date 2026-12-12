import { ref } from 'vue'
import { previewUrl } from '../lib/supabase'

const audio = new Audio()
const playingTrackId = ref<number | null>(null)
const playbackError = ref<string | null>(null)

audio.addEventListener('ended', () => {
  playingTrackId.value = null
})

async function toggle(deezerTrackId: number): Promise<void> {
  playbackError.value = null
  if (playingTrackId.value === deezerTrackId) {
    audio.pause()
    playingTrackId.value = null
    return
  }

  audio.src = previewUrl(deezerTrackId)
  playingTrackId.value = deezerTrackId
  try {
    await audio.play()
  } catch {
    playingTrackId.value = null
    playbackError.value = "Impossible de lire l'extrait pour le moment."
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
