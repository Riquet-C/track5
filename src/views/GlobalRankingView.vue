<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import RankedAlbumList from '../components/RankedAlbumList.vue'
import SkeletonList from '../components/SkeletonList.vue'
import SongListItem from '../components/SongListItem.vue'
import SubTabs, { type SubTab } from '../components/SubTabs.vue'
import { useGlobalRanking } from '../composables/useGlobalRanking'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'
import { formatFanCount } from '../lib/format'

// Mirrors min_voters in the global_album_ranking function.
const MIN_FULL_RATINGS_PER_ALBUM = 3

const { albums, top10Songs, skippedSongs, voterCount, isLoaded, loadError, load } = useGlobalRanking()
const player = usePreviewPlayer()

onMounted(load)
onBeforeUnmount(player.stop)

type GlobalTab = 'albums' | 'top10' | 'skip'

const TABS: SubTab<GlobalTab>[] = [
  { id: 'albums', label: 'Albums' },
  { id: 'top10', label: 'TOP 10' },
  { id: 'skip', label: 'Les plus skippées' },
]
const DEFAULT_TAB: GlobalTab = 'albums'

// The tab lives in the URL so it can be shared and survives the back button.
const route = useRoute()
const router = useRouter()
const currentTab = computed<GlobalTab>({
  get: () => TABS.find((tab) => tab.id === route.query.onglet)?.id ?? DEFAULT_TAB,
  set: (tab) => void router.replace({ query: { ...route.query, onglet: tab === DEFAULT_TAB ? undefined : tab } }),
})
</script>

<template>
  <main class="page">
    <h1>Classement général</h1>

    <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>
    <SkeletonList v-else-if="!isLoaded" :count="8" label="Chargement du classement général" />

    <template v-else-if="isLoaded">
      <p class="intro">Établi à partir des notes de {{ formatFanCount(voterCount) }}.</p>
      <SubTabs v-model="currentTab" :tabs="TABS" label="Classements de la commu" id-prefix="global" />
      <p v-if="player.playbackError.value" class="error" aria-live="polite">{{ player.playbackError.value }}</p>

      <section v-if="currentTab === 'albums'" id="global-panel-albums" role="tabpanel" aria-labelledby="global-tab-albums" class="panel">
        <p class="panel-intro">Les albums classés par note moyenne de la commu.</p>
        <RankedAlbumList v-if="albums.length > 0" :albums="albums" />
        <p class="hint">
          Un album apparaît ici quand au moins {{ MIN_FULL_RATINGS_PER_ALBUM }} personnes l'ont noté en entier. Sa note
          est tirée vers la moyenne générale tant qu'il a peu de votes.
        </p>
      </section>

      <section v-else-if="currentTab === 'top10'" id="global-panel-top10" role="tabpanel" aria-labelledby="global-tab-top10" class="panel">
        <p class="panel-intro">Les chansons que la commu met le plus souvent dans son TOP 10.</p>
        <ol v-if="top10Songs.length > 0" class="plain-list">
          <SongListItem
            v-for="(song, index) in top10Songs"
            :key="song.trackId"
            :song="song"
            :rank="index + 1"
            :detail="formatFanCount(song.voteCount)"
          />
        </ol>
        <p v-else class="hint">Personne n'a encore choisi son TOP 10.</p>
      </section>

      <section v-else id="global-panel-skip" role="tabpanel" aria-labelledby="global-tab-skip" class="panel">
        <p class="panel-intro">Les chansons que la commu zappe le plus souvent.</p>
        <ol v-if="skippedSongs.length > 0" class="plain-list">
          <SongListItem
            v-for="(song, index) in skippedSongs"
            :key="song.trackId"
            :song="song"
            :rank="index + 1"
            :detail="formatFanCount(song.voteCount)"
          />
        </ol>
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
  margin: 0.5rem 0 1.25rem;
  color: var(--muted);
}

.panel {
  margin-top: 1.5rem;
}

.panel-intro {
  margin: 0;
  color: var(--muted);
}
</style>
