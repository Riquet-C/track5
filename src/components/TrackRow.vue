<script setup lang="ts">
import { computed } from 'vue'
import type { Track } from '../composables/useAlbumRatings'
import { formatDuration } from '../lib/format'
import type { RatingTier } from '../lib/supabase'
import { TIER_OPTIONS } from '../lib/tiers'

const props = defineProps<{
  track: Track
  tier: RatingTier | null
  isTop10Full: boolean
  isPlaying: boolean
}>()

const emit = defineEmits<{
  rate: [tier: RatingTier | null]
  togglePreview: []
}>()

const previewLabel = computed(() =>
  props.isPlaying ? `Arrêter l'extrait de ${props.track.title}` : `Écouter un extrait de ${props.track.title}`,
)

function isTierDisabled(tier: RatingTier): boolean {
  return tier === 'top10' && props.isTop10Full && props.tier !== 'top10'
}
</script>

<template>
  <li class="track" :class="{ 'is-playing': isPlaying }">
    <button type="button" class="play-button" :aria-label="previewLabel" :aria-pressed="isPlaying" @click="emit('togglePreview')">
      <svg v-if="isPlaying" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
      <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
    </button>

    <div class="track-info">
      <span class="track-number">{{ track.track_number }}</span>
      <span class="track-title">{{ track.title }}</span>
      <span class="track-duration">{{ formatDuration(track.duration_seconds) }}</span>
    </div>

    <fieldset class="tiers">
      <legend class="visually-hidden">Note pour {{ track.title }}</legend>
      <label v-for="option in TIER_OPTIONS" :key="option.tier" class="tier" :class="`tier-${option.tier}`">
        <input
          type="radio"
          :name="`tier-${track.id}`"
          :value="option.tier"
          :checked="tier === option.tier"
          :disabled="isTierDisabled(option.tier)"
          @change="emit('rate', option.tier)"
        />
        <span>{{ option.label }}</span>
      </label>
      <button type="button" class="clear-button" :class="{ 'is-hidden': !tier }" :aria-label="`Retirer la note de ${track.title}`" @click="emit('rate', null)">
        ×
      </button>
    </fieldset>
  </li>
</template>

<style scoped>
.track {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.6rem 0.85rem;
  align-items: center;
  padding: 0.9rem 0;
  border-bottom: 1px solid var(--line);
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

.track-info {
  display: flex;
  gap: 0.6rem;
  align-items: baseline;
  min-width: 0;
}

.track-number,
.track-duration {
  color: var(--muted);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
}

.track-title {
  flex: 1;
  font-family: var(--display);
  font-size: 1.0625rem;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.is-playing .track-title {
  color: var(--neon);
}

.tiers {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(5, 1fr) auto;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  border: 0;
}

.tier input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.tier span {
  display: flex;
  gap: 0.35rem;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 2.25rem;
  box-sizing: border-box;
  padding: 0.25rem 0.5rem;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  font-size: 0.8125rem;
  line-height: 1.15;
  text-align: center;
  cursor: pointer;
  transition: background 120ms ease, border-color 120ms ease;
}

.tier span::before {
  content: '';
  flex: none;
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: var(--tier-color);
}

.tier:hover span {
  border-color: var(--tier-color);
}

.tier input:focus-visible + span {
  outline: 2px solid var(--neon);
  outline-offset: 2px;
}

.tier input:disabled + span {
  opacity: 0.3;
  cursor: not-allowed;
}

.tier input:checked + span {
  border-color: var(--tier-color);
  background: var(--tier-color);
  color: var(--charcoal);
  font-weight: 700;
}

.tier input:checked + span::before {
  background: var(--charcoal);
}

.tier-top10 input:checked + span {
  box-shadow: var(--neon-glow);
}

.tier-top10 { --tier-color: var(--neon); }
.tier-favorite { --tier-color: var(--bead-lilac); }
.tier-banger { --tier-color: var(--bead-butter); }
.tier-ok { --tier-color: var(--bead-sky); }
.tier-skip { --tier-color: var(--bead-pebble); }

.clear-button.is-hidden {
  visibility: hidden;
}

.clear-button {
  width: 2rem;
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 1.25rem;
  cursor: pointer;
}

@media (max-width: 30rem) {
  .tier span {
    flex-direction: column;
    gap: 0.2rem;
    padding: 0.35rem 0.2rem;
    border-radius: 0.9rem;
    font-size: 0.75rem;
  }
}

@media (min-width: 52rem) {
  .track {
    grid-template-columns: auto minmax(12rem, 1fr) auto;
  }

  .tiers {
    grid-column: auto;
    grid-template-columns: repeat(5, auto) auto;
  }
}
</style>
