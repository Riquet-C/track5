<script setup lang="ts">
import { computed } from 'vue'
import type { ChallengeSong } from '../composables/useChallenge'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'

const props = defineProps<{
  song: ChallengeSong
  rank: number
  isFirst: boolean
  isLast: boolean
  isGrabbed: boolean
  showsMoveButtons: boolean
}>()
const emit = defineEmits<{ moveUp: []; moveDown: []; handleKeydown: [event: KeyboardEvent] }>()

const player = usePreviewPlayer()
const isPlaying = computed(() => player.playingTrackId.value === props.song.deezerId)
</script>

<template>
  <li class="rankable" :class="{ 'is-playing': isPlaying, 'is-grabbed': isGrabbed }" :data-track-id="song.trackId">
    <button
      type="button"
      class="drag-handle"
      :aria-label="`Déplacer ${song.title}, rang ${rank}`"
      aria-roledescription="poignée de déplacement"
      :aria-pressed="isGrabbed"
      @keydown="emit('handleKeydown', $event)"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" />
        <circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" />
      </svg>
    </button>
    <span class="rank" :class="{ 'is-podium': rank <= 3 }">{{ rank }}</span>
    <img :src="song.coverUrl" alt="" width="44" height="44" />
    <span class="song-text">
      <span class="song-title">{{ song.title }}</span>
      <span class="song-album">{{ song.albumTitle }}<template v-if="song.note"> ({{ song.note }})</template></span>
    </span>
    <span v-if="isGrabbed" class="grab-hint" aria-hidden="true">Saisie · ↑ ↓ puis Espace</span>
    <span class="actions">
      <template v-if="showsMoveButtons">
        <button type="button" class="icon-button" :disabled="isFirst" :aria-label="`Monter ${song.title}`" @click="emit('moveUp')">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 7l6 7H6z" /></svg>
        </button>
        <button type="button" class="icon-button" :disabled="isLast" :aria-label="`Descendre ${song.title}`" @click="emit('moveDown')">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 17l-6-7h12z" /></svg>
        </button>
      </template>
      <button
        type="button"
        class="icon-button"
        :class="{ 'is-on': isPlaying }"
        :aria-label="isPlaying ? `Arrêter l'extrait : ${song.title}` : `Écouter l'extrait : ${song.title}`"
        :aria-pressed="isPlaying"
        @click="player.toggle(song.deezerId)"
      >
        <svg v-if="isPlaying" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
      </button>
    </span>
  </li>
</template>

<style scoped>
.rankable {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  margin-bottom: 0.4rem;
  padding: 0.35rem 0.5rem 0.35rem 0.25rem;
  border: 1px solid transparent;
  border-radius: 0.75rem;
  background: var(--surface);
}

.rankable.is-grabbed {
  border-color: var(--neon);
  background: color-mix(in srgb, var(--neon) 10%, var(--surface));
  box-shadow: 0 6px 18px rgb(0 0 0 / 35%);
  transform: scale(1.01);
}

.drag-handle {
  display: grid;
  flex: none;
  place-items: center;
  width: 2rem;
  height: var(--tap-size);
  padding: 0;
  border: 0;
  border-radius: 0.5rem;
  background: transparent;
  color: var(--muted);
  cursor: grab;
  touch-action: none;
}

.drag-handle:hover {
  background: var(--line-soft);
  color: var(--text);
}

.drag-handle svg {
  width: 1rem;
  height: 1rem;
}

.rank {
  flex: none;
  width: 1.9rem;
  font-family: var(--display);
  font-size: 1.5rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.rank.is-podium {
  color: var(--neon);
}

img {
  flex: none;
  border-radius: 0.4rem;
}

.song-text {
  display: grid;
  flex: 1;
  min-width: 0;
}

.song-title {
  font-size: 0.9375rem;
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.is-playing .song-title {
  color: var(--neon-text);
}

.song-album {
  color: var(--muted);
  font-size: 0.8125rem;
}

.grab-hint {
  flex: none;
  color: var(--neon-text);
  font-size: 0.8125rem;
  font-weight: 700;
}

.actions {
  display: flex;
  flex: none;
  gap: 0.3rem;
}

@media (max-width: 30rem) {
  img,
  .grab-hint {
    display: none;
  }
}
</style>
