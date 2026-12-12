<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import RankedAlbumList from '../components/RankedAlbumList.vue'
import SongListItem from '../components/SongListItem.vue'
import { useGlobalRanking } from '../composables/useGlobalRanking'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'
import { formatFanCount } from '../lib/format'

// Mirrors min_voters in the global_album_ranking function.
const MIN_FULL_RATINGS_PER_ALBUM = 3

const { albums, top10Songs, skippedSongs, voterCount, isLoaded, loadError, load } = useGlobalRanking()
const player = usePreviewPlayer()

onMounted(load)
onBeforeUnmount(player.stop)
</script>

<template>
  <main class="page">
    <h1>Classement général</h1>

    <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>

    <template v-else-if="isLoaded">
      <p class="intro">Établi à partir des notes de {{ formatFanCount(voterCount) }}.</p>
      <p v-if="player.playbackError.value" class="error" aria-live="polite">{{ player.playbackError.value }}</p>

      <section aria-labelledby="albums-heading">
        <h2 id="albums-heading">Les albums</h2>
        <RankedAlbumList v-if="albums.length > 0" :albums="albums" />
        <p class="hint">
          Un album apparaît ici quand au moins {{ MIN_FULL_RATINGS_PER_ALBUM }} personnes l'ont noté en entier. Sa note
          est tirée vers la moyenne générale tant qu'il a peu de votes.
        </p>
      </section>

      <section aria-labelledby="top10-heading">
        <h2 id="top10-heading">Les chansons les plus mises en TOP 10</h2>
        <ul v-if="top10Songs.length > 0" class="plain-list">
          <SongListItem v-for="song in top10Songs" :key="song.trackId" :song="song" :detail="formatFanCount(song.voteCount)" />
        </ul>
        <p v-else class="hint">Personne n'a encore choisi son TOP 10.</p>
      </section>

      <section aria-labelledby="skip-heading">
        <h2 id="skip-heading">Les chansons les plus skippées</h2>
        <ul v-if="skippedSongs.length > 0" class="plain-list">
          <SongListItem v-for="song in skippedSongs" :key="song.trackId" :song="song" :detail="formatFanCount(song.voteCount)" />
        </ul>
        <p v-else class="hint">Aucune chanson skippée pour l'instant.</p>
      </section>
    </template>
  </main>
</template>

<style scoped>
h1 {
  font-size: clamp(2.2rem, 7vw, 3.5rem);
}

.intro {
  margin: 0.5rem 0 2.5rem;
  color: var(--muted);
}

section + section {
  margin-top: 3rem;
}
</style>
