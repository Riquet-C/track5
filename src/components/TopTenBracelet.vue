<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ used: number; limit: number }>()

const beads = computed(() => Array.from({ length: props.limit }, (_, index) => index < props.used))
const summary = computed(() => {
  const remaining = props.limit - props.used
  if (remaining === 0) {
    return 'TOP 10 complet'
  }
  return `${props.used} sur ${props.limit} places TOP 10 prises`
})
</script>

<template>
  <div class="bracelet">
    <ol class="beads" aria-hidden="true">
      <li v-for="(isUsed, index) in beads" :key="index" class="bead" :class="{ 'is-used': isUsed }" :style="{ '--bead-index': index }" />
    </ol>
    <p class="summary">{{ summary }}</p>
  </div>
</template>

<style scoped>
.bracelet {
  display: grid;
  gap: 0.4rem;
}

.beads {
  position: relative;
  justify-self: start;
  display: flex;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.beads::before {
  content: '';
  position: absolute;
  inset: 50% -0.4rem auto;
  height: 2px;
  background: var(--line);
}

.bead {
  position: relative;
  width: 1.15rem;
  height: 1.15rem;
  border: 2px solid var(--line);
  border-radius: 50%;
  background: var(--charcoal);
}

.bead.is-used {
  border-color: var(--neon);
  background: var(--neon);
  box-shadow: var(--neon-glow);
  animation: light-up 600ms ease-out backwards;
  animation-delay: calc(var(--bead-index) * 60ms);
}

.summary {
  margin: 0;
  color: var(--muted);
  font-size: 0.875rem;
}

@keyframes light-up {
  0% {
    background: var(--charcoal);
    box-shadow: none;
  }

  40% {
    background: var(--neon);
    box-shadow: var(--neon-glow);
  }

  55% {
    background: var(--charcoal);
    box-shadow: none;
  }
}
</style>
