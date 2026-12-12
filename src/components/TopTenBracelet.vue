<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{ used: number; limit: number; isBare?: boolean }>()

// Only the bead that was just added glows, once: a permanent glow on ten beads tires the eye.
const flashedBeadIndex = ref<number | null>(null)
watch(
  () => props.used,
  (used, previousUsed) => {
    flashedBeadIndex.value = used > previousUsed ? used - 1 : null
  },
)

const beads = computed(() =>
  Array.from({ length: props.limit }, (_, index) => ({
    isUsed: index < props.used,
    isNew: index === flashedBeadIndex.value,
  })),
)
const remainingLabel = computed(() => {
  const remaining = props.limit - props.used
  if (remaining === 0) {
    return 'complet'
  }
  return remaining === 1 ? 'il te reste 1 place' : `il te reste ${remaining} places`
})
</script>

<template>
  <div class="bracelet" :class="{ card: !isBare }">
    <p v-if="!isBare" class="bracelet-header">
      <span class="bracelet-title">Ton TOP 10</span>
      <span class="bracelet-remaining">{{ remainingLabel }}</span>
    </p>
    <div class="beads" role="img" :aria-label="`${used} places sur ${limit} utilisées dans ton TOP 10`">
      <span v-for="(bead, index) in beads" :key="index" class="bead" :class="{ 'is-used': bead.isUsed, 'is-new': bead.isNew }" />
    </div>
    <p v-if="isBare" class="bracelet-caption">
      <strong>{{ used }}/{{ limit }}</strong> dans ton TOP 10 · {{ remainingLabel }}
    </p>
  </div>
</template>

<style scoped>
.bracelet {
  display: grid;
  gap: 0.6rem;
}

.bracelet-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin: 0;
}

.bracelet-title {
  font-family: var(--display);
  font-size: 0.95rem;
  font-weight: 600;
}

.bracelet-remaining {
  color: var(--muted);
  font-size: 0.8125rem;
}

.bracelet-caption {
  margin: 0;
  font-size: 0.875rem;
}

.beads {
  display: flex;
  justify-content: space-between;
  gap: 0.3rem;
}

.bead {
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  box-sizing: border-box;
  border: 1.5px solid var(--bead-empty-border);
  border-radius: 999px;
  background: var(--bead-empty);
}

.bead.is-used {
  border-color: var(--neon);
  background: var(--neon);
  box-shadow: inset 0 -3px 0 rgb(43 43 45 / 22%);
}

.bead.is-new {
  animation: light-up 900ms ease-out;
}

@keyframes light-up {
  30% {
    box-shadow: inset 0 -3px 0 rgb(43 43 45 / 22%), 0 0 14px rgb(255 79 168 / 75%);
  }
}
</style>
