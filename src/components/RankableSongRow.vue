<script setup lang="ts">
import { computed } from 'vue'
import type { ChallengeSong } from '../composables/useChallenge'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'

const props = defineProps<{ song: ChallengeSong; rank: number; isFirst: boolean; isLast: boolean }>()
const emit = defineEmits<{ moveUp: []; moveDown: [] }>()

const player = usePreviewPlayer()
const isPlaying = computed(() => player.playingTrackId.value === props.song.deezerId)
</script>

<template>
  <li class="rankable" :class="{ 'is-playing': isPlaying }">
    <span class="drag-handle" aria-hidden="true">
      <svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" /></svg>
    </span>
    <span class="rank">{{ rank }}</span>
    <img :src="song.coverUrl" alt="" width="48" height="48" />
    <span class="song-text">
      <span class="song-title">{{ song.title }}</span>
      <span class="song-album">{{ song.albumTitle }}<template v-if="song.note"> ({{ song.note }})</template></span>
    </span>
    <span class="actions">
      <button
        type="button"
        class="icon-button play"
        :aria-label="isPlaying ? `Arrêter l'extrait de ${song.title}` : `Écouter un extrait de ${song.title}`"
        :aria-pressed="isPlaying"
        @click="player.toggle(song.deezerId)"
      >
        <svg v-if="isPlaying" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
      </button>
      <button type="button" class="icon-button" :disabled="isFirst" :aria-label="`Monter ${song.title}`" @click="emit('moveUp')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7l6 7H6z" /></svg>
      </button>
      <button type="button" class="icon-button" :disabled="isLast" :aria-label="`Descendre ${song.title}`" @click="emit('moveDown')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17l-6-7h12z" /></svg>
      </button>
    </span>
  </li>
</template>

<style scoped>
.rankable {
  display: grid;
  grid-template-columns: auto 1.75rem auto 1fr auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.55rem 0.25rem;
  border-bottom: 1px solid var(--line);
  background: var(--charcoal);
}

.drag-handle {
  display: grid;
  place-items: center;
  width: 1.5rem;
  color: var(--muted);
  cursor: grab;
  touch-action: none;
}

.drag-handle svg {
  width: 1.25rem;
  fill: currentColor;
}

.rank {
  color: var(--neon);
  font-family: var(--display);
  font-size: 1.35rem;
  font-weight: 600;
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

.song-album {
  color: var(--muted);
  font-size: 0.875rem;
}

.actions {
  display: flex;
  gap: 0.25rem;
}

.icon-button {
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  border: 1.5px solid var(--line);
  border-radius: 50%;
  background: transparent;
  color: var(--text);
  cursor: pointer;
}

.icon-button svg {
  width: 1rem;
  fill: currentColor;
}

.icon-button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.icon-button.play {
  border-color: var(--neon);
  color: var(--neon);
}

.is-playing .icon-button.play {
  background: var(--neon);
  box-shadow: var(--neon-glow);
  color: var(--charcoal);
}

@media (max-width: 30rem) {
  .rankable {
    grid-template-columns: auto 1.5rem auto 1fr;
    gap: 0.5rem 0.6rem;
  }

  .actions {
    grid-column: 3 / -1;
  }

  img {
    width: 40px;
    height: 40px;
  }
}
</style>
