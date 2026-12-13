<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import RankedAlbumList from '../components/RankedAlbumList.vue'
import SkeletonList from '../components/SkeletonList.vue'
import SongListItem from '../components/SongListItem.vue'
import TopTenBracelet from '../components/TopTenBracelet.vue'
import { useMyRanking } from '../composables/useMyRanking'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'
import { TOP10_LIMIT } from '../lib/tiers'

const { rankedAlbums, albumsInProgress, top10Songs, hasRatings, isLoaded, loadError, load } = useMyRanking()
const player = usePreviewPlayer()

const rankedAlbumRows = computed(() => rankedAlbums.value.map((album) => ({ ...album, score: album.score! })))

onMounted(load)
onBeforeUnmount(player.stop)
</script>

<template>
  <main class="page">
    <h1>Mon classement</h1>

    <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>
    <SkeletonList v-else-if="!isLoaded" :count="6" label="Chargement de ton classement" />

    <p v-else-if="isLoaded && !hasRatings" class="hint">
      Tu n'as encore rien noté.
      <RouterLink :to="{ name: 'home' }">Choisis un album</RouterLink> pour commencer ton classement.
    </p>

    <template v-else-if="isLoaded">
      <section aria-labelledby="top10-heading">
        <h2 id="top10-heading">Mon TOP 10</h2>
        <TopTenBracelet :used="top10Songs.length" :limit="TOP10_LIMIT" is-bare />
        <ul v-if="top10Songs.length > 0" class="plain-list">
          <SongListItem v-for="song in top10Songs" :key="song.trackId" :song="song" />
        </ul>
        <p v-else class="hint">Donne la note TOP 10 à une chanson pour la voir ici.</p>
        <p v-if="player.playbackError.value" class="error" aria-live="polite">{{ player.playbackError.value }}</p>
      </section>

      <section aria-labelledby="albums-heading">
        <h2 id="albums-heading">Mes albums</h2>
        <RankedAlbumList v-if="rankedAlbumRows.length > 0" :albums="rankedAlbumRows" />
        <p v-else class="hint">Un album entre dans le classement quand toutes ses chansons sont notées.</p>

        <template v-if="albumsInProgress.length > 0">
          <h3>En cours</h3>
          <ul class="plain-list">
            <li v-for="album in albumsInProgress" :key="album.albumId">
              <RouterLink :to="{ name: 'album', params: { albumId: album.albumId } }" class="progress-row">
                <img :src="album.coverUrl" alt="" width="56" height="56" />
                <span class="progress-title">{{ album.title }}</span>
                <span class="progress-count">{{ album.ratedCount }} sur {{ album.trackCount }}</span>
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

section + section {
  margin-top: 3rem;
}

.progress-row {
  display: grid;
  grid-template-columns: 2rem auto 1fr auto;
  gap: 1rem;
  align-items: center;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--line);
  text-decoration: none;
}

.progress-row img {
  grid-column: 2;
  border-radius: 0.25rem;
}

.progress-title {
  font-family: var(--display);
  font-size: 1.0625rem;
  font-weight: 500;
}

.progress-row:hover .progress-title {
  color: var(--neon);
}

.progress-count {
  color: var(--muted);
  font-size: 0.875rem;
}
</style>
