<script setup lang="ts">
import { ref } from 'vue'
import { useInstallPrompt } from '../composables/useInstallPrompt'

const { isInstalled, platform, promptInstall } = useInstallPrompt()
const dialog = ref<HTMLDialogElement | null>(null)

async function install(): Promise<void> {
  const hasNativePrompt = await promptInstall()
  if (!hasNativePrompt) {
    dialog.value?.showModal()
  }
}
</script>

<template>
  <template v-if="!isInstalled">
    <button type="button" class="outline-button install-button" @click="install">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
      </svg>
      Installer l'app
    </button>

    <dialog ref="dialog" class="sheet" aria-labelledby="install-title" @click.self="dialog?.close()">
      <h2 id="install-title">Installer Track 5</h2>

      <ol v-if="platform === 'ios'" class="steps">
        <li>
          Touche le bouton <strong>Partager</strong>
          <svg class="inline-icon" viewBox="0 0 24 24" aria-label="(carré avec une flèche vers le haut)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v12M8 7l4-4 4 4M6 11v9h12v-9" /></svg>
          en bas de Safari (ou en haut sur iPad).
        </li>
        <li>Fais défiler et choisis <strong>Sur l'écran d'accueil</strong>.</li>
        <li>Touche <strong>Ajouter</strong> : Track 5 apparaît avec tes autres apps.</li>
      </ol>

      <ol v-else-if="platform === 'mac-safari'" class="steps">
        <li>Dans la barre de menus de Safari, ouvre <strong>Fichier</strong>.</li>
        <li>Choisis <strong>Ajouter au Dock</strong>, puis <strong>Ajouter</strong>.</li>
      </ol>

      <ol v-else-if="platform === 'android-firefox'" class="steps">
        <li>Ouvre le menu <strong>⋮</strong> de Firefox.</li>
        <li>Choisis <strong>Installer</strong> (ou <strong>Ajouter à l'écran d'accueil</strong>).</li>
      </ol>

      <div v-else-if="platform === 'desktop-firefox'" class="steps">
        <p>Firefox sur ordinateur ne sait pas encore installer d'app web.</p>
        <p>Ouvre Track 5 dans <strong>Chrome</strong>, <strong>Edge</strong> ou <strong>Safari</strong>, ou installe-la depuis ton téléphone.</p>
      </div>

      <ol v-else class="steps">
        <li>Ouvre le menu de ton navigateur (<strong>⋮</strong> ou <strong>…</strong>).</li>
        <li>Choisis <strong>Installer Track 5</strong> ou <strong>Ajouter à l'écran d'accueil</strong>.</li>
      </ol>

      <button type="button" class="pill-button close" @click="dialog?.close()">Compris</button>
    </dialog>
  </template>
</template>

<style scoped>
.install-button {
  display: inline-flex;
  gap: 0.5rem;
  align-items: center;
}

.install-button svg {
  width: 1.1rem;
  height: 1.1rem;
}

.sheet {
  width: min(100%, 28rem);
  margin: auto auto 0;
  padding: 1.5rem 1.25rem calc(1.5rem + env(safe-area-inset-bottom));
  box-sizing: border-box;
  border: 0;
  border-radius: var(--radius-sheet) var(--radius-sheet) 0 0;
  background: var(--surface-raised);
  color: var(--text);
}

.sheet::backdrop {
  background: rgb(20 20 22 / 70%);
}

h2 {
  margin: 0 0 1rem;
}

.steps {
  display: grid;
  gap: 0.75rem;
  margin: 0 0 1.5rem;
  padding-left: 1.25rem;
  line-height: 1.45;
}

div.steps {
  padding-left: 0;
}

.steps p {
  margin: 0;
}

.inline-icon {
  width: 1.1rem;
  height: 1.1rem;
  vertical-align: -0.2rem;
  color: var(--neon-text);
}

.close {
  width: 100%;
}

@media (min-width: 40.0625rem) {
  .sheet {
    margin: auto;
    border-radius: var(--radius-sheet);
  }
}
</style>
