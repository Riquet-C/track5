<script setup lang="ts">
import { computed } from 'vue'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'

export interface SongSummary {
  deezerId: number
  title: string
  albumTitle: string
  coverUrl: string
}

const props = defineProps<{ song: SongSummary; detail?: string; rank?: number }>()

const player = usePreviewPlayer()
const isPlaying = computed(() => player.playingTrackId.value === props.song.deezerId)
const previewLabel = computed(() =>
  isPlaying.value ? `Arrêter l'extrait de ${props.song.title}` : `Écouter un extrait de ${props.song.title}`,
)
</script>

<template>
  <li class="song" :class="{ 'is-playing': isPlaying, 'has-rank': rank !== undefined }">
    <span v-if="rank !== undefined" class="song-rank">{{ rank }}</span>
    <img :src="song.coverUrl" alt="" width="48" height="48" />
    <span class="song-text">
      <span class="song-title">{{ song.title }}</span>
      <span class="song-album">{{ song.albumTitle }}</span>
    </span>
    <span v-if="detail" class="song-detail">{{ detail }}</span>
    <button type="button" class="play-button" :aria-label="previewLabel" :aria-pressed="isPlaying" @click="player.toggle(song.deezerId)">
      <svg v-if="isPlaying" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
      <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
    </button>
  </li>
</template>

<style scoped>
.song {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  gap: 0.85rem;
  align-items: center;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--line);
}

.has-rank {
  grid-template-columns: 2rem auto 1fr auto auto;
}

.song-rank {
  color: var(--muted);
  font-family: var(--display);
  font-size: 1.25rem;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

img {
  border-radius: 0.25rem;
}

.song-text {
  display: grid;
  min-width: 0;
}

.song-title {
  font-family: var(--display);
  font-size: 1.0625rem;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.is-playing .song-title {
  color: var(--neon);
}

.song-album,
.song-detail {
  color: var(--muted);
  font-size: 0.875rem;
}

.song-detail {
  font-variant-numeric: tabular-nums;
  text-align: right;
  /* Keeps the line breaks a detail carries, never wraps elsewhere. */
  white-space: pre;
}

.play-button {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border: 2px solid var(--neon);
  border-radius: 50%;
  background: transparent;
  color: var(--neon);
  cursor: pointer;
}

.play-button svg {
  width: 1rem;
  fill: currentColor;
}

.is-playing .play-button {
  background: var(--neon);
  box-shadow: var(--neon-glow);
  color: var(--charcoal);
}
</style>
