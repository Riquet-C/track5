<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Track } from '../composables/useAlbumRatings'
import type { RatingTier } from '../lib/supabase'
import { formatPoints, TIER_OPTIONS, tierOption } from '../lib/tiers'

const props = defineProps<{
  track: Track
  tier: RatingTier | null
  tierPoints: Partial<Record<RatingTier, number>>
  isTop10Full: boolean
  isPlaying: boolean
  isWide: boolean
}>()

const emit = defineEmits<{
  rate: [tier: RatingTier | null]
  togglePreview: []
}>()

const isPickerOpen = ref(false)

const currentOption = computed(() => (props.tier ? tierOption(props.tier) : null))
const showsPill = computed(() => !props.isWide && currentOption.value !== null && !isPickerOpen.value)
const showsPicker = computed(() => !showsPill.value)
const showsFullHint = computed(() => showsPicker.value && props.isTop10Full && props.tier !== 'top10')
const previewLabel = computed(() =>
  props.isPlaying ? `Arrêter l'extrait : ${props.track.title}` : `Écouter l'extrait : ${props.track.title}`,
)

const segments = computed(() =>
  TIER_OPTIONS.map((option) => {
    const points = props.tierPoints[option.tier] ?? 0
    return {
      ...option,
      shortLabel: option.tier === 'top10' ? option.label : formatPoints(points),
      accessibleLabel: `${option.label} (${formatPoints(points)} pts)`,
      isSelected: props.tier === option.tier,
      isDisabled: option.tier === 'top10' && props.isTop10Full && props.tier !== 'top10',
    }
  }),
)

function pick(tier: RatingTier): void {
  isPickerOpen.value = false
  emit('rate', tier)
}

function clear(): void {
  isPickerOpen.value = false
  emit('rate', null)
}
</script>

<template>
  <li class="track-row" :class="{ 'is-wide': isWide, 'is-playing': isPlaying }">
    <div class="row-main">
      <span class="track-number">{{ track.track_number }}</span>
      <span class="track-title">{{ track.title }}</span>
      <button
        v-if="showsPill && currentOption"
        type="button"
        class="tier-pill"
        :style="{ '--tier-color': currentOption.color }"
        :aria-label="`Note : ${currentOption.label}. Modifier`"
        @click="isPickerOpen = true"
      >
        <span class="dot" />
        <span>{{ currentOption.label }}</span>
      </button>
      <button type="button" class="icon-button" :class="{ 'is-on': isPlaying }" :aria-label="previewLabel" :aria-pressed="isPlaying" @click="emit('togglePreview')">
        <svg v-if="isPlaying" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
      </button>
    </div>

    <div v-if="showsPicker" class="picker">
      <div role="group" :aria-label="`Noter ${track.title}`" class="segments">
        <button
          v-for="segment in segments"
          :key="segment.tier"
          type="button"
          class="segment"
          :class="{ 'is-selected': segment.isSelected }"
          :style="{ '--tier-color': segment.color }"
          :aria-pressed="segment.isSelected"
          :aria-label="segment.accessibleLabel"
          :title="segment.accessibleLabel"
          :disabled="segment.isDisabled"
          @click="pick(segment.tier)"
        >
          {{ segment.shortLabel }}
        </button>
      </div>
      <button v-if="isWide" type="button" class="clear-button" :class="{ 'is-hidden': !tier }" :aria-label="`Retirer la note de ${track.title}`" @click="clear">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <p v-if="!isWide && (tier || showsFullHint)" class="picker-footer">
        <span v-if="showsFullHint" class="full-hint">TOP 10 complet : retire une chanson pour en ajouter une.</span>
        <button v-if="tier" type="button" class="ghost-button" @click="clear">Retirer la note</button>
      </p>
    </div>
  </li>
</template>

<style scoped>
.track-row {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--line-soft);
}

.row-main {
  display: flex;
  gap: 0.6rem;
  align-items: center;
}

.track-number {
  flex: none;
  width: 1.4rem;
  color: var(--muted);
  font-family: var(--display);
  font-size: 0.875rem;
  text-align: right;
}

.track-title {
  flex: 1;
  min-width: 0;
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.is-playing .track-title {
  color: var(--neon-text);
}

.tier-pill {
  display: inline-flex;
  flex: none;
  gap: 0.5rem;
  align-items: center;
  max-width: 8.25rem;
  min-height: var(--tap-size);
  padding: 0 0.9rem 0 0.6rem;
  border: 1.5px solid var(--tier-color);
  border-radius: 999px;
  background: color-mix(in srgb, var(--tier-color) 14%, transparent);
  color: var(--text);
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.15;
  text-align: left;
  cursor: pointer;
}

.tier-pill:hover {
  background: color-mix(in srgb, var(--tier-color) 26%, transparent);
}

.dot {
  flex: none;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 999px;
  background: var(--tier-color);
}

.picker {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding-left: 2rem;
}

.segments {
  display: flex;
  gap: 0.4rem;
}

.segment {
  flex: 1 1 0;
  min-width: 0;
  height: var(--tap-size);
  padding: 0;
  border: 1.5px solid var(--tier-color);
  border-radius: 0.75rem;
  background: transparent;
  color: var(--text);
  font-family: var(--display);
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.segment:hover {
  background: color-mix(in srgb, var(--tier-color) 20%, transparent);
}

.segment.is-selected {
  background: var(--tier-color);
  color: var(--charcoal);
}

.segment:disabled {
  border-style: dashed;
  background: transparent;
  opacity: 0.38;
  cursor: not-allowed;
}

.picker-footer {
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.5rem;
  align-items: center;
  justify-content: space-between;
  margin: 0;
}

.full-hint {
  color: var(--muted);
  font-size: 0.8125rem;
}

.clear-button {
  display: grid;
  place-items: center;
  width: 2rem;
  height: var(--tap-size);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}

.clear-button svg {
  width: 1.1rem;
  height: 1.1rem;
}

.clear-button:hover {
  color: var(--text);
}

.clear-button.is-hidden {
  visibility: hidden;
}

.track-row.is-wide {
  flex-direction: row;
  align-items: center;
  gap: 0.75rem;
}

.is-wide .row-main {
  flex: 1;
  min-width: 0;
}

.is-wide .picker {
  flex-direction: row;
  align-items: center;
  padding-left: 0;
}

.is-wide .segments {
  display: grid;
  grid-template-columns: repeat(5, 4.5rem);
}
</style>
