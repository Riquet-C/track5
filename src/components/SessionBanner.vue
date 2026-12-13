<script setup lang="ts">
import { ref } from 'vue'
import { hasSessionError, requireUserId } from '../lib/session'

const isRetrying = ref(false)

async function retry(): Promise<void> {
  isRetrying.value = true
  await requireUserId().catch(() => undefined)
  isRetrying.value = false
}
</script>

<template>
  <div v-if="hasSessionError" class="session-banner" role="status">
    <p>Ta session n'a pas pu être créée. Tu peux parcourir l'app, mais tes notes ne seront pas enregistrées pour l'instant.</p>
    <button type="button" class="outline-button" :disabled="isRetrying" @click="retry">Réessayer</button>
  </div>
</template>

<style scoped>
.session-banner {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem max(1.25rem, calc((100% - 62rem) / 2 + 1.25rem));
  border-bottom: 1px solid var(--neon);
  background: var(--surface-raised);
}

.session-banner p {
  margin: 0;
  font-size: 0.9375rem;
}
</style>
