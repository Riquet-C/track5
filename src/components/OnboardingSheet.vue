<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { RatingTier } from '../lib/supabase'
import { formatPoints, TIER_OPTIONS, TOP10_LIMIT } from '../lib/tiers'

defineProps<{ tierPoints: Partial<Record<RatingTier, number>> }>()

const SEEN_STORAGE_KEY = 'track5:onboarding-seen'
const EXAMPLE_LIT_BEADS = 3

const dialog = ref<HTMLDialogElement | null>(null)

function open(): void {
  dialog.value?.showModal()
}

function close(): void {
  localStorage.setItem(SEEN_STORAGE_KEY, 'true')
  dialog.value?.close()
}

onMounted(() => {
  if (!localStorage.getItem(SEEN_STORAGE_KEY)) {
    open()
  }
})

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" class="sheet" aria-labelledby="onboarding-title" @cancel="close">
    <span class="grabber" aria-hidden="true" />
    <h2 id="onboarding-title">Comment on note ?</h2>
    <p class="intro">Une perle par chanson. Tape-la, c'est noté. Tu peux changer d'avis quand tu veux.</p>

    <ul class="tiers">
      <li v-for="option in TIER_OPTIONS" :key="option.tier" :style="{ '--tier-color': option.color }">
        <span class="tier-chip">{{ option.tier === 'top10' ? option.label : formatPoints(tierPoints[option.tier] ?? 0) }}</span>
        <span class="tier-text"><strong>{{ option.label }}</strong> · {{ option.description }}</span>
        <span class="tier-points">{{ formatPoints(tierPoints[option.tier] ?? 0) }}</span>
      </li>
    </ul>

    <div class="top10-box card">
      <span class="beads" aria-hidden="true">
        <span v-for="index in TOP10_LIMIT" :key="index" class="bead" :class="{ 'is-used': index <= EXAMPLE_LIT_BEADS }" />
      </span>
      <p>
        Ton <strong>TOP 10</strong> compte pour <strong>toute la discographie</strong>, pas par album. Chaque perle s'allume
        quand tu y ajoutes une chanson. Une fois les 10 placées, il faut en retirer une pour faire de la place.
      </p>
    </div>

    <p class="footnote">La note de l'album (moyenne des points) apparaît quand toutes ses chansons sont notées.</p>

    <button type="button" class="pill-button start" @click="close">C'est parti</button>
    <p class="later">Tu peux revoir ces explications avec le bouton ? en haut de chaque album.</p>
  </dialog>
</template>

<style scoped>
.sheet {
  width: min(100%, 30rem);
  max-height: 92dvh;
  margin: auto auto 0;
  padding: 0.75rem 1.25rem 1.5rem;
  box-sizing: border-box;
  border: 0;
  border-radius: var(--radius-sheet) var(--radius-sheet) 0 0;
  background: var(--surface-raised);
  color: var(--text);
}

.sheet::backdrop {
  background: rgb(20 20 22 / 70%);
}

.grabber {
  display: block;
  width: 2.5rem;
  height: 0.25rem;
  margin: 0 auto 1rem;
  border-radius: 999px;
  background: var(--line);
}

h2 {
  margin: 0;
}

.intro {
  margin: 0.25rem 0 1rem;
  color: var(--muted);
}

.tiers {
  display: grid;
  gap: 0.5rem;
  margin: 0 0 1rem;
  padding: 0;
  list-style: none;
}

.tiers li {
  display: grid;
  grid-template-columns: 4rem 1fr auto;
  gap: 0.75rem;
  align-items: center;
}

.tier-chip {
  display: grid;
  place-items: center;
  height: 2.25rem;
  border-radius: 0.6rem;
  background: var(--tier-color);
  color: var(--charcoal);
  font-family: var(--display);
  font-size: 0.875rem;
  font-weight: 600;
}

.tier-text {
  font-size: 0.9375rem;
  line-height: 1.3;
}

.tier-points {
  color: var(--tier-color);
  font-family: var(--display);
  font-weight: 600;
}

.top10-box {
  display: grid;
  gap: 0.6rem;
  background: var(--surface);
}

.top10-box p {
  margin: 0;
  font-size: 0.875rem;
}

.beads {
  display: flex;
  justify-content: space-between;
}

.bead {
  width: 1rem;
  height: 1rem;
  box-sizing: border-box;
  border: 1.5px solid var(--bead-empty-border);
  border-radius: 999px;
  background: var(--bead-empty);
}

.bead.is-used {
  border-color: var(--neon);
  background: var(--neon);
}

.footnote,
.later {
  color: var(--muted);
  font-size: 0.8125rem;
}

.start {
  width: 100%;
  min-height: 3.25rem;
}

.later {
  margin-bottom: 0;
  text-align: center;
}

@media (min-width: 40.0625rem) {
  .sheet {
    margin: auto;
    border-radius: var(--radius-sheet);
  }

  .grabber {
    display: none;
  }
}
</style>
