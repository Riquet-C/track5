<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted } from 'vue'
import TopTenBracelet from '../components/TopTenBracelet.vue'
import TrackRow from '../components/TrackRow.vue'
import { useAlbumRatings } from '../composables/useAlbumRatings'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'
import { formatScore } from '../lib/format'
import { USER_ID_KEY } from '../lib/supabase'
import { TOP10_LIMIT } from '../lib/tiers'

const props = defineProps<{ albumId: string }>()

const userId = inject(USER_ID_KEY)!
const { album, ratings, top10Count, loadError, saveError, ratedCount, albumScore, load, rate } = useAlbumRatings(
  Number(props.albumId),
  userId,
)
const player = usePreviewPlayer()

const isTop10Full = computed(() => top10Count.value >= TOP10_LIMIT)

onMounted(load)
onBeforeUnmount(player.stop)
</script>

<template>
  <main class="page">
    <RouterLink :to="{ name: 'home' }" class="back-link">Tous les albums</RouterLink>

    <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>

    <template v-else-if="album">
      <header class="album-header">
        <img :src="album.cover_url" alt="" width="200" height="200" />
        <div class="album-summary">
          <h1>{{ album.title }}</h1>
          <p class="progress">{{ ratedCount }} sur {{ album.tracks.length }} chansons notées</p>
          <p class="score">
            <template v-if="albumScore !== null">
              <span class="score-value">{{ formatScore(albumScore) }}</span>
              <span class="score-label">note de l'album</span>
            </template>
            <span v-else class="score-label">La note de l'album s'affiche quand tout est noté.</span>
          </p>
          <TopTenBracelet :used="top10Count" :limit="TOP10_LIMIT" />
        </div>
      </header>

      <div aria-live="polite">
        <p v-if="saveError" class="error">{{ saveError }}</p>
        <p v-if="player.playbackError.value" class="error">{{ player.playbackError.value }}</p>
      </div>

      <ol class="tracks">
        <TrackRow
          v-for="track in album.tracks"
          :key="track.id"
          :track="track"
          :tier="ratings[track.id] ?? null"
          :is-top10-full="isTop10Full"
          :is-playing="player.playingTrackId.value === track.deezer_id"
          @rate="(tier) => rate(track.id, tier)"
          @toggle-preview="player.toggle(track.deezer_id)"
        />
      </ol>
    </template>
  </main>
</template>

<style scoped>
.back-link {
  display: inline-block;
  margin-bottom: 2rem;
  color: var(--muted);
  text-decoration-color: var(--neon);
  text-underline-offset: 0.2em;
}

.album-header {
  display: grid;
  grid-template-columns: minmax(7rem, 12.5rem) 1fr;
  gap: 1.5rem;
  align-items: end;
  margin-bottom: 2rem;
}

.album-header img {
  width: 100%;
  height: auto;
  border-radius: 0.35rem;
}

.album-summary {
  display: grid;
  gap: 0.6rem;
}

h1 {
  font-size: clamp(1.9rem, 6vw, 3.25rem);
}

.progress {
  margin: 0;
  color: var(--muted);
}

.score {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
  margin: 0;
}

.score-value {
  font-family: var(--display);
  font-size: 2rem;
  font-weight: 600;
  color: var(--neon);
  text-shadow: var(--neon-glow);
}

.score-label {
  color: var(--muted);
  font-size: 0.875rem;
}

.tracks {
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (max-width: 40rem) {
  .album-header {
    grid-template-columns: 1fr;
  }

  .album-header img {
    width: 9rem;
  }
}
</style>
