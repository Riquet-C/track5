<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ChallengeCommunityPanel from '../components/ChallengeCommunityPanel.vue'
import RankedAlbumList from '../components/RankedAlbumList.vue'
import SkeletonList from '../components/SkeletonList.vue'
import SongListItem from '../components/SongListItem.vue'
import SubTabs, { type SubTab } from '../components/SubTabs.vue'
import { useChallenges } from '../composables/useChallenges'
import { useGlobalRanking } from '../composables/useGlobalRanking'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'
import { formatFanCount } from '../lib/format'

// Mirrors min_voters in the global_album_ranking function.
const MIN_FULL_RATINGS_PER_ALBUM = 3

const { albums, top10Songs, skippedSongs, voterCount, isLoaded, loadError, load } = useGlobalRanking()
const challengeList = useChallenges()
const player = usePreviewPlayer()

onMounted(() => Promise.all([load(), challengeList.load()]))
onBeforeUnmount(player.stop)

const RATING_TABS: SubTab<string>[] = [
  { id: 'albums', label: 'Albums' },
  { id: 'top10', label: 'TOP 10' },
  { id: 'skip', label: 'Les plus skippées' },
]
const DEFAULT_TAB = 'albums'

// Challenge tabs use the challenge slug as id, so ?onglet=pistes-5 opens that challenge.
const tabs = computed<SubTab<string>[]>(() => [
  ...RATING_TABS,
  ...challengeList.challenges.value.map((challenge) => ({ id: challenge.slug, label: challenge.title })),
])
const currentChallenge = computed(() =>
  challengeList.challenges.value.find((challenge) => challenge.slug === currentTab.value),
)
// A failed challenge list only drops its tabs: the rating rankings still show.
const isReady = computed(
  () => isLoaded.value && (challengeList.isLoaded.value || challengeList.loadError.value !== null),
)

// The tab lives in the URL so it can be shared and survives the back button.
const route = useRoute()
const router = useRouter()
const currentTab = computed<string>({
  get: () => tabs.value.find((tab) => tab.id === route.query.onglet)?.id ?? DEFAULT_TAB,
  set: (tab) => void router.replace({ query: { ...route.query, onglet: tab === DEFAULT_TAB ? undefined : tab } }),
})
</script>

<template>
  <main class="page">
    <h1>Classement général</h1>

    <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>
    <SkeletonList v-else-if="!isReady" :count="8" label="Chargement du classement général" />

    <template v-else>
      <p class="intro">
        {{ currentChallenge ? 'Les défis Treize, classés par la commu.' : `Établi à partir des notes de ${formatFanCount(voterCount)}.` }}
      </p>
      <SubTabs v-model="currentTab" :tabs="tabs" label="Classements de la commu" id-prefix="global" />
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

      <section v-else-if="currentTab === 'skip'" id="global-panel-skip" role="tabpanel" aria-labelledby="global-tab-skip" class="panel">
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

      <section
        v-else-if="currentChallenge"
        :id="`global-panel-${currentChallenge.slug}`"
        :key="currentChallenge.slug"
        role="tabpanel"
        :aria-labelledby="`global-tab-${currentChallenge.slug}`"
        class="panel"
      >
        <ChallengeCommunityPanel :slug="currentChallenge.slug" :description="currentChallenge.description" />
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
