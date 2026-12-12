<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { supabase } from '../lib/supabase'

interface AlbumCard {
  id: number
  title: string
  cover_url: string
}

const TREIZE_PODCAST_URL = 'https://podcasts.apple.com/fr/podcast/id1773287739'

const appName = import.meta.env.VITE_APP_NAME
const albums = ref<AlbumCard[]>([])
const loadError = ref<string | null>(null)

onMounted(async () => {
  const { data, error } = await supabase.from('albums').select('id, title, cover_url').order('position')
  if (error) {
    loadError.value = 'Les albums ne se chargent pas. Vérifie ta connexion et recharge la page.'
    return
  }
  albums.value = data
})
</script>

<template>
  <main class="page">
    <header class="hero">
      <h1 class="neon-title">{{ appName }}</h1>
      <p class="pitch">Classe chaque chanson de Taylor, album par album, et trouve ton TOP 10.</p>
    </header>

    <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>
    <ul v-else class="album-grid">
      <li v-for="album in albums" :key="album.id">
        <RouterLink :to="{ name: 'album', params: { albumId: album.id } }" class="album-card">
          <img :src="album.cover_url" alt="" width="300" height="300" loading="lazy" />
          <span class="album-title">{{ album.title }}</span>
        </RouterLink>
      </li>
    </ul>

    <footer class="credit">
      Un jeu pour les auditrices et auditeurs de
      <a :href="TREIZE_PODCAST_URL" target="_blank" rel="noopener">Treize, le podcast sur Taylor Swift</a>.
    </footer>
  </main>
</template>

<style scoped>
.hero {
  margin: 1.5rem 0 2.5rem;
}

.neon-title {
  color: var(--charcoal);
  font-size: clamp(3.25rem, 14vw, 6.5rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  -webkit-text-stroke: 2px var(--neon);
  text-shadow: var(--neon-glow);
}

.pitch {
  max-width: 32rem;
  margin: 0.75rem 0 0;
  color: var(--muted);
  font-size: 1.125rem;
}

.album-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
  gap: 1.75rem 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.album-card {
  display: grid;
  gap: 0.6rem;
  text-decoration: none;
}

.album-card img {
  width: 100%;
  height: auto;
  border-radius: 0.35rem;
  transition: box-shadow 150ms ease;
}

.album-card:hover img,
.album-card:focus-visible img {
  box-shadow: 0 0 0 2px var(--neon), var(--neon-glow);
}

.album-card:focus-visible {
  outline: none;
}

.album-title {
  font-family: var(--display);
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.25;
}

.credit {
  margin-top: 4rem;
  color: var(--muted);
  font-size: 0.875rem;
}

.credit a {
  color: var(--text);
  text-decoration-color: var(--neon);
  text-underline-offset: 0.2em;
}
</style>
