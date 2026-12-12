<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import TopTenBracelet from '../components/TopTenBracelet.vue'
import { useMyRanking } from '../composables/useMyRanking'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'
import { formatScore } from '../lib/format'
import { TOP10_LIMIT } from '../lib/tiers'

const { rankedAlbums, albumsInProgress, top10Songs, hasRatings, isLoaded, loadError, load } = useMyRanking()
const player = usePreviewPlayer()

onMounted(load)
onBeforeUnmount(player.stop)
</script>

<template>
  <main class="page">
    <h1>Mon classement</h1>

    <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>

    <p v-else-if="isLoaded && !hasRatings" class="empty">
      Tu n'as encore rien noté.
      <RouterLink :to="{ name: 'home' }">Choisis un album</RouterLink> pour commencer ton classement.
    </p>

    <template v-else-if="isLoaded">
      <section class="top10" aria-labelledby="top10-heading">
        <h2 id="top10-heading">Mon TOP 10</h2>
        <TopTenBracelet :used="top10Songs.length" :limit="TOP10_LIMIT" />
        <ul v-if="top10Songs.length > 0" class="song-list">
          <li v-for="song in top10Songs" :key="song.trackId" :class="{ 'is-playing': player.playingTrackId.value === song.deezerId }">
            <img :src="song.coverUrl" alt="" width="48" height="48" />
            <span class="song-text">
              <span class="song-title">{{ song.title }}</span>
              <span class="song-album">{{ song.albumTitle }}</span>
            </span>
            <button
              type="button"
              class="play-button"
              :aria-label="player.playingTrackId.value === song.deezerId ? `Arrêter l'extrait de ${song.title}` : `Écouter un extrait de ${song.title}`"
              :aria-pressed="player.playingTrackId.value === song.deezerId"
              @click="player.toggle(song.deezerId)"
            >
              <svg v-if="player.playingTrackId.value === song.deezerId" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
              <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
            </button>
          </li>
        </ul>
        <p v-else class="hint">Donne la note TOP 10 à une chanson pour la voir ici.</p>
        <p v-if="player.playbackError.value" class="error" aria-live="polite">{{ player.playbackError.value }}</p>
      </section>

      <section aria-labelledby="albums-heading">
        <h2 id="albums-heading">Mes albums</h2>
        <ol v-if="rankedAlbums.length > 0" class="album-ranking">
          <li v-for="album in rankedAlbums" :key="album.albumId">
            <RouterLink :to="{ name: 'album', params: { albumId: album.albumId } }" class="album-row">
              <img :src="album.coverUrl" alt="" width="56" height="56" />
              <span class="album-title">{{ album.title }}</span>
              <span class="album-score">{{ formatScore(album.score!) }}</span>
            </RouterLink>
          </li>
        </ol>
        <p v-else class="hint">Un album entre dans le classement quand toutes ses chansons sont notées.</p>

        <template v-if="albumsInProgress.length > 0">
          <h3>En cours</h3>
          <ul class="album-progress">
            <li v-for="album in albumsInProgress" :key="album.albumId">
              <RouterLink :to="{ name: 'album', params: { albumId: album.albumId } }" class="album-row">
                <img :src="album.coverUrl" alt="" width="56" height="56" />
                <span class="album-title">{{ album.title }}</span>
                <span class="album-count">{{ album.ratedCount }} sur {{ album.trackCount }}</span>
              </RouterLink>
            </li>
          </ul>
        </template>
      </section>
    </template>
  </main>
</template>

<style scoped>
h1 {
  margin-bottom: 2rem;
  font-size: clamp(2.2rem, 7vw, 3.5rem);
}

h2 {
  margin: 0 0 1rem;
  font-family: var(--display);
  font-size: 1.6rem;
  font-weight: 600;
}

h3 {
  margin: 2rem 0 0.75rem;
  color: var(--muted);
  font-family: var(--display);
  font-size: 1.1rem;
  font-weight: 500;
}

section + section {
  margin-top: 3rem;
}

.empty a,
.hint a {
  color: var(--text);
  text-decoration-color: var(--neon);
  text-underline-offset: 0.2em;
}

.hint,
.empty {
  color: var(--muted);
}

.song-list,
.album-ranking,
.album-progress {
  margin: 1.25rem 0 0;
  padding: 0;
  list-style: none;
}

.song-list li {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.85rem;
  align-items: center;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--line);
}

.song-list img,
.album-row img {
  border-radius: 0.25rem;
}

.song-text {
  display: grid;
  min-width: 0;
}

.song-title {
  font-family: var(--display);
  font-size: 1.0625rem;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.is-playing .song-title {
  color: var(--neon);
}

.song-album {
  color: var(--muted);
  font-size: 0.875rem;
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

.album-ranking {
  counter-reset: album-rank;
}

.album-ranking li {
  counter-increment: album-rank;
}

.album-row {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 1rem;
  align-items: center;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--line);
  text-decoration: none;
}

.album-ranking .album-row {
  grid-template-columns: 2rem auto 1fr auto;
}

.album-ranking .album-row::before {
  content: counter(album-rank);
  color: var(--muted);
  font-family: var(--display);
  font-size: 1.25rem;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.album-title {
  font-family: var(--display);
  font-size: 1.0625rem;
  font-weight: 500;
}

.album-score {
  font-family: var(--display);
  font-size: 1.4rem;
  font-weight: 600;
  color: var(--neon);
  font-variant-numeric: tabular-nums;
}

.album-count {
  color: var(--muted);
  font-size: 0.875rem;
}

.album-row:hover .album-title {
  color: var(--neon);
}
</style>
