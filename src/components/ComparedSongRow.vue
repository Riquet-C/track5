<script setup lang="ts">
import { computed } from 'vue'
import type { ChallengeSong } from '../composables/useChallenge'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'
import { formatAverageRank } from '../lib/format'

const props = defineProps<{
  song: ChallengeSong
  myRank: number
  averageRank: number
  songCount: number
  isGrabbed: boolean
}>()
const emit = defineEmits<{ handleKeydown: [event: KeyboardEvent] }>()

// A gap of this many places or more is called out in words, not only by color.
const NOTABLE_GAP = 2.5
const PERCENT = 100

const player = usePreviewPlayer()
const isPlaying = computed(() => player.playingTrackId.value === props.song.deezerId)

function trackPosition(rank: number): number {
  return ((rank - 1) / (props.songCount - 1)) * PERCENT
}

const myPosition = computed(() => trackPosition(props.myRank))
const communityPosition = computed(() => trackPosition(props.averageRank))
const gap = computed(() => props.averageRank - props.myRank)
const isNotable = computed(() => Math.abs(gap.value) >= NOTABLE_GAP)
const gapPhrase = computed(() => {
  if (!isNotable.value) {
    return ''
  }
  return gap.value > 0 ? ' · tu la places plus haut' : ' · tu la places plus bas'
})
const summary = computed(() => `toi ${props.myRank} · commu ${formatAverageRank(props.averageRank)}${gapPhrase.value}`)
</script>

<template>
  <li class="compared" :class="{ 'is-playing': isPlaying, 'is-grabbed': isGrabbed }" :data-track-id="song.trackId">
    <button
      type="button"
      class="drag-handle"
      :aria-label="`Déplacer ${song.title}, rang ${myRank}`"
      aria-roledescription="poignée de déplacement"
      :aria-pressed="isGrabbed"
      @keydown="emit('handleKeydown', $event)"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" />
        <circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" />
      </svg>
    </button>
    <span class="rank" :class="{ 'is-podium': myRank <= 3 }">{{ myRank }}</span>
    <div class="body">
      <span class="song-text">
        <span class="song-title">{{ song.title }}</span>
        <span class="song-album">{{ song.albumTitle }}</span>
      </span>
      <div class="track" role="img" :aria-label="`Toi : rang ${myRank}. Commu : rang moyen ${formatAverageRank(averageRank)}`">
        <span class="rail" />
        <span
          class="segment"
          :class="{ 'is-notable': isNotable }"
          :style="{ left: `${Math.min(myPosition, communityPosition)}%`, width: `${Math.abs(myPosition - communityPosition)}%` }"
        />
        <span class="point community" :style="{ left: `${communityPosition}%` }" />
        <span class="point mine" :style="{ left: `${myPosition}%` }" />
      </div>
      <span class="summary">{{ summary }}</span>
    </div>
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
  </li>
</template>

<style scoped>
.compared {
  display: flex;
  gap: 0.4rem;
  align-items: flex-start;
  padding: 0.625rem 0 0.75rem;
  border-bottom: 1px solid var(--line-soft);
}

.compared.is-grabbed {
  border-radius: 0.75rem;
  outline: 1.5px solid var(--neon);
  background: color-mix(in srgb, var(--neon) 10%, var(--charcoal));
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
  line-height: var(--tap-size);
  text-align: center;
}

.rank.is-podium {
  color: var(--neon);
}

.body {
  display: grid;
  flex: 1;
  gap: 0.5rem;
  min-width: 0;
  padding-top: 0.2rem;
}

.song-text {
  display: grid;
}

.song-title {
  font-size: 0.9375rem;
  font-weight: 700;
  line-height: 1.25;
}

.is-playing .song-title {
  color: var(--neon-text);
}

.song-album {
  color: var(--muted);
  font-size: 0.8125rem;
}

.summary {
  color: var(--muted);
  font-size: 0.75rem;
}

.track {
  position: relative;
  height: 1rem;
  margin: 0 0.45rem;
}

.rail {
  position: absolute;
  inset: 0.45rem 0 auto;
  height: 2px;
  border-radius: 1px;
  background: var(--line);
}

.segment {
  position: absolute;
  top: 0.375rem;
  height: 4px;
  border-radius: 2px;
  background: #6a6a70;
}

.segment.is-notable {
  background: var(--neon);
}

.point {
  position: absolute;
  top: 0.06rem;
  width: 0.875rem;
  height: 0.875rem;
  margin-left: -0.4375rem;
  box-sizing: border-box;
  border-radius: 999px;
}

.point.community {
  border: 2.5px solid var(--bead-lilac);
  background: var(--charcoal);
}

.point.mine {
  background: var(--neon);
  box-shadow: 0 0 6px rgb(255 79 168 / 70%);
}
</style>
