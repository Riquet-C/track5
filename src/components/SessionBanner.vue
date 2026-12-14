<script setup lang="ts">
import { ref } from 'vue'
import { captchaErrorCode, hasSessionError, requireUserId } from '../lib/session'

const isRetrying = ref(false)

async function retry(): Promise<void> {
  isRetrying.value = true
  await requireUserId().catch(() => undefined)
  isRetrying.value = false
}
</script>

<template>
  <div v-if="hasSessionError" class="session-banner" role="status">
    <div class="session-message">
      <p>Ta session n'a pas pu être créée. Tu peux parcourir l'app, mais tes notes ne seront pas enregistrées pour l'instant.</p>
      <p v-if="captchaErrorCode" class="captcha-hint">
        La vérification anti-robot n'a pas abouti. Sur Brave, désactive les Shields pour ce site (icône du lion). Sinon,
        coupe ton bloqueur de pub ou ton VPN, puis réessaie. Code : {{ captchaErrorCode }}
      </p>
    </div>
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

.session-message {
  display: grid;
  gap: 0.35rem;
}

.session-banner p {
  margin: 0;
  font-size: 0.9375rem;
}

.session-banner .captcha-hint {
  color: var(--muted);
  font-size: 0.8125rem;
}
</style>
