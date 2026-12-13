<script setup lang="ts">
import { computed, onMounted } from 'vue'
import AlbumTile from '../components/AlbumTile.vue'
import InstallButton from '../components/InstallButton.vue'
import TopTenBracelet from '../components/TopTenBracelet.vue'
import { useHomeProgress } from '../composables/useHomeProgress'
import { TOP10_LIMIT } from '../lib/tiers'

const TREIZE_PODCAST_URL = 'https://podcasts.apple.com/fr/podcast/id1773287739'
const PERCENT = 100

const appName = import.meta.env.VITE_APP_NAME
const { albums, top10Count, totals, nextAlbum, isLoaded, loadError, load } = useHomeProgress()
const SKELETON_TILE_COUNT = 8

const ratedPercent = computed(() => (totals.value.tracks === 0 ? 0 : (totals.value.rated / totals.value.tracks) * PERCENT))
const nextAlbumLabel = computed(() => {
  if (!nextAlbum.value) {
    return null
  }
  const remaining = nextAlbum.value.trackCount - nextAlbum.value.ratedCount
  const verb = nextAlbum.value.status === 'new' ? 'Commencer' : 'Reprendre'
  return { title: `${verb} ${nextAlbum.value.title}`, detail: `${remaining} chansons à noter` }
})

onMounted(load)
</script>

<template>
  <main class="page">
    <section class="hero">
      <div>
        <h1 class="neon-title">{{ appName }}</h1>
        <p class="pitch">Le classement des auditeurs de Treize. Note chaque chanson, album par album.</p>
        <InstallButton class="install" />
      </div>

      <div v-if="!isLoaded && !loadError" class="progress-card card" role="status" aria-label="Chargement de ta progression">
        <span class="skeleton" style="width: 60%; height: 1.5rem" />
        <span class="skeleton" style="height: 0.4rem" />
        <span class="skeleton" style="height: 1.25rem" />
        <span class="skeleton" style="height: 3.5rem; border-radius: 999px" />
      </div>
      <div v-else-if="albums.length > 0" class="progress-card card">
        <p class="progress-header">
          <span><strong class="rated-count">{{ totals.rated }}</strong> / {{ totals.tracks }} chansons notées</span>
          <span class="muted">{{ totals.done }} albums finis</span>
        </p>
        <span class="progress-bar" aria-hidden="true"><span :style="{ width: `${ratedPercent}%` }" /></span>
        <TopTenBracelet :used="top10Count" :limit="TOP10_LIMIT" is-bare />
        <RouterLink v-if="nextAlbum && nextAlbumLabel" :to="{ name: 'album', params: { albumId: nextAlbum.albumId } }" class="resume">
          <img :src="nextAlbum.coverUrl" alt="" width="40" height="40" />
          <span class="resume-text">
            <span class="resume-title">{{ nextAlbumLabel.title }}</span>
            <span class="resume-detail">{{ nextAlbumLabel.detail }}</span>
          </span>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M9 6l6 6-6 6" /></svg>
        </RouterLink>
      </div>
    </section>

    <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>

    <section v-else aria-labelledby="albums-heading">
      <div class="section-header">
        <h2 id="albums-heading">Albums</h2>
        <p v-if="isLoaded" class="muted">{{ totals.done }} finis · {{ totals.inProgress }} en cours · {{ totals.new }} à découvrir</p>
      </div>
      <ul v-if="!isLoaded" class="album-grid" role="status" aria-label="Chargement des albums">
        <li v-for="index in SKELETON_TILE_COUNT" :key="index" class="tile-skeleton" aria-hidden="true">
          <span class="skeleton" style="aspect-ratio: 1; border-radius: 0.75rem" />
          <span class="skeleton" style="width: 70%; height: 1rem" />
          <span class="skeleton" style="height: 0.3rem" />
          <span class="skeleton" style="width: 45%; height: 0.8rem" />
        </li>
      </ul>
      <ul v-else class="album-grid">
        <li v-for="album in albums" :key="album.albumId" class="tile-cell">
          <AlbumTile :album="album" />
        </li>
      </ul>
    </section>

    <footer class="credit">
      Un jeu pour les auditrices et auditeurs de
      <a :href="TREIZE_PODCAST_URL" target="_blank" rel="noopener">Treize, le podcast sur Taylor Swift</a>.
    </footer>
  </main>
</template>

<style scoped>
.hero {
  display: grid;
  gap: 1.5rem;
  align-items: center;
  margin: 0.5rem 0 2.5rem;
}

.neon-title {
  color: var(--charcoal);
  font-size: clamp(3.5rem, 14vw, 6rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  -webkit-text-stroke: 2px var(--neon);
  text-shadow: var(--neon-glow);
}

.pitch {
  max-width: 28rem;
  margin: 0.5rem 0 0;
  color: var(--muted);
  font-size: 1.0625rem;
}

.install {
  margin-top: 1.5rem;
}

.progress-card {
  display: grid;
  gap: 0.85rem;
  padding: 1rem 1.1rem 1.1rem;
  background: var(--surface);
}

.progress-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.25rem 1rem;
  margin: 0;
  font-weight: 600;
}

.rated-count {
  font-family: var(--display);
  font-size: 1.5rem;
}

.muted {
  color: var(--muted);
  font-size: 0.8125rem;
  font-weight: 500;
}

.progress-bar {
  height: 0.4rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--line);
}

.progress-bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--text);
}

.resume {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  min-height: 3.5rem;
  padding: 0 1.1rem 0 0.5rem;
  border-radius: 999px;
  background: var(--neon);
  color: var(--charcoal);
  text-decoration: none;
}

.resume img {
  border-radius: 999px;
}

.resume-text {
  display: grid;
  flex: 1;
  line-height: 1.25;
}

.resume-title {
  font-family: var(--display);
  font-size: 1.05rem;
  font-weight: 600;
}

.resume-detail {
  font-size: 0.8125rem;
  font-weight: 600;
}

.resume svg {
  width: 1.25rem;
  height: 1.25rem;
}

.section-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 0 1rem;
}

.section-header p {
  margin: 0 0 1rem;
}

.album-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
  gap: 0.5rem 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* The grid's row gap is the spacing inside a tile; the meta line's padding separates rows of tiles. */
.tile-cell,
.tile-skeleton {
  display: grid;
  grid-row: span 4;
  grid-template-rows: subgrid;
}

.tile-skeleton > :last-child {
  margin-bottom: 1.25rem;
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

@media (min-width: 52rem) {
  .hero {
    grid-template-columns: 1fr 30rem;
  }

  .album-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: 0.5rem 1.5rem;
  }
}
</style>
