<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import OnboardingSheet from '../components/OnboardingSheet.vue'
import SkeletonList from '../components/SkeletonList.vue'
import TopTenBracelet from '../components/TopTenBracelet.vue'
import TrackRow from '../components/TrackRow.vue'
import { useAlbumRatings } from '../composables/useAlbumRatings'
import { useMediaQuery } from '../composables/useMediaQuery'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'
import { formatScore } from '../lib/format'
import { TIER_OPTIONS, TOP10_LIMIT, tierOption } from '../lib/tiers'

type TrackFilter = 'all' | 'todo'

const props = defineProps<{ albumId: string }>()

const { album, ratings, top10Count, tierPoints, loadError, saveError, ratedCount, albumScore, load, rate } =
  useAlbumRatings(Number(props.albumId))
const player = usePreviewPlayer()
const isWide = useMediaQuery('(min-width: 52rem)')
const onboarding = ref<InstanceType<typeof OnboardingSheet> | null>(null)
const filter = ref<TrackFilter>('all')

const isTop10Full = computed(() => top10Count.value >= TOP10_LIMIT)
const tracks = computed(() => album.value?.tracks ?? [])
const todoCount = computed(() => tracks.value.length - ratedCount.value)
const visibleTracks = computed(() =>
  filter.value === 'todo' ? tracks.value.filter((track) => !ratings.value[track.id]) : tracks.value,
)
const releaseYear = computed(() => album.value?.release_date.slice(0, 4))
const progressTicks = computed(() =>
  tracks.value.map((track) => {
    const tier = ratings.value[track.id]
    return tier ? tierOption(tier).color : 'var(--line)'
  }),
)

onMounted(load)
onBeforeUnmount(player.stop)
</script>

<template>
  <main class="page">
    <div class="era-band" :style="album ? { '--era': album.era_color } : undefined">
      <div class="toolbar">
        <RouterLink :to="{ name: 'home' }" class="back-link">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 18l-6-6 6-6" /></svg>
          Tous les albums
        </RouterLink>
        <button type="button" class="icon-button" aria-label="Comment on note ?" @click="onboarding?.open()">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14" /><path d="M12 17.5v.01" />
          </svg>
        </button>
      </div>

      <template v-if="album">
        <div class="album-top">
          <header class="album-header">
            <img :src="album.cover_url" alt="" width="200" height="200" />
            <div class="album-summary">
              <h1>{{ album.title }}</h1>
              <p class="meta">{{ tracks.length }} chansons · {{ releaseYear }}</p>
              <p class="score">
                <template v-if="albumScore !== null">
                  Note de l'album <strong class="score-value">{{ formatScore(albumScore) }}</strong>
                </template>
                <template v-else>Note de l'album dès que tout est noté</template>
              </p>
            </div>
          </header>

          <div class="progress">
            <p class="progress-header">
              <span>{{ ratedCount }} / {{ tracks.length }} notées</span>
              <span class="muted">{{ todoCount }} à noter</span>
            </p>
            <div class="ticks" role="img" :aria-label="`${ratedCount} chansons notées sur ${tracks.length}`">
              <span v-for="(color, index) in progressTicks" :key="index" :style="{ background: color }" />
            </div>
          </div>

          <TopTenBracelet :used="top10Count" :limit="TOP10_LIMIT" class="album-bracelet" />
        </div>

        <div class="filters" role="group" aria-label="Filtrer les chansons">
          <button type="button" class="filter" :class="{ 'is-current': filter === 'all' }" :aria-pressed="filter === 'all'" @click="filter = 'all'">
            Toutes ({{ tracks.length }})
          </button>
          <button type="button" class="filter" :class="{ 'is-current': filter === 'todo' }" :aria-pressed="filter === 'todo'" @click="filter = 'todo'">
            À noter ({{ todoCount }})
          </button>
        </div>
      </template>
      <div v-else-if="!loadError" class="album-top" role="status" aria-label="Chargement de l'album">
        <div class="album-header" aria-hidden="true">
          <span class="skeleton cover-skeleton" />
          <div class="album-summary">
            <span class="skeleton" style="width: 11rem; height: 2.25rem" />
            <span class="skeleton" style="width: 8rem; height: 0.9rem" />
            <span class="skeleton" style="width: 13rem; height: 0.9rem" />
          </div>
        </div>
        <span class="skeleton progress" style="height: 1.6rem" aria-hidden="true" />
        <span class="skeleton album-bracelet" style="height: 5.5rem; border-radius: var(--radius-card)" aria-hidden="true" />
      </div>
    </div>

    <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>
    <SkeletonList v-else-if="!album" :count="8" :has-cover="false" label="Chargement des chansons" />

    <template v-else-if="album">
      <div aria-live="polite">
        <p v-if="saveError" class="error">{{ saveError }}</p>
        <p v-if="player.playbackError.value" class="error">{{ player.playbackError.value }}</p>
      </div>

      <div v-if="isWide" class="column-headers" aria-hidden="true">
        <span class="song-column">Chanson</span>
        <span v-for="option in TIER_OPTIONS" :key="option.tier" :style="{ color: option.color }">{{ option.label }}</span>
      </div>

      <ol class="tracks">
        <TrackRow
          v-for="track in visibleTracks"
          :key="track.id"
          :track="track"
          :tier="ratings[track.id] ?? null"
          :tier-points="tierPoints"
          :is-top10-full="isTop10Full"
          :is-playing="player.playingTrackId.value === track.deezer_id"
          :is-wide="isWide"
          @rate="(tier) => rate(track.id, tier)"
          @toggle-preview="player.toggle(track.deezer_id)"
        />
      </ol>
      <p v-if="filter === 'todo' && todoCount === 0" class="hint">Tout est noté. Bravo !</p>

      <OnboardingSheet ref="onboarding" :tier-points="tierPoints" />
    </template>
  </main>
</template>

<style scoped>
.era-band {
  --era: var(--charcoal);

  margin: -2rem calc(50% - 50vw) 0;
  padding: 1rem calc(50vw - 50%) 0.75rem;
  background: var(--era);
}

/* On an era tint, greys turn into translucent whites so they pick up the hue. */
.era-band {
  --muted: #e6dfe4;
  --line: rgb(255 255 255 / 22%);
  --line-soft: rgb(255 255 255 / 14%);
  --bead-empty: rgb(255 255 255 / 8%);
  --bead-empty-border: rgb(255 255 255 / 30%);
}

.era-band :deep(.card) {
  background: rgb(0 0 0 / 14%);
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.album-top {
  display: grid;
  gap: 1rem;
  margin-bottom: 1rem;
}

.album-header {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.album-header img {
  flex: none;
  width: 6rem;
  height: auto;
  border-radius: 0.6rem;
}

.album-summary {
  display: grid;
  gap: 0.35rem;
  min-width: 0;
}

h1 {
  font-size: clamp(1.75rem, 6vw, 3rem);
  overflow-wrap: anywhere;
}

.meta,
.score {
  margin: 0;
  color: var(--muted);
  font-size: 0.875rem;
}

.score-value {
  color: var(--neon-text);
  font-family: var(--display);
  font-size: 1.25rem;
}

.progress {
  display: grid;
  gap: 0.5rem;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 600;
}

.muted {
  color: var(--muted);
}

.cover-skeleton {
  flex: none;
  width: 6rem;
  aspect-ratio: 1;
  border-radius: 0.6rem;
}

.ticks {
  display: flex;
  gap: 3px;
}

.ticks span {
  flex: 1;
  height: 0.5rem;
  border-radius: 0.25rem;
}

.filters {
  display: flex;
  gap: 0.5rem;
}

.filter {
  min-height: 2.5rem;
  padding: 0 1rem;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--text);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
}

.filter.is-current {
  border-color: var(--text);
  background: var(--text);
  color: var(--charcoal);
}

.column-headers {
  display: grid;
  grid-template-columns: 1fr repeat(5, 4.5rem) 2rem;
  gap: 0.4rem;
  align-items: end;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--line);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1.15;
  text-align: center;
}

.column-headers .song-column {
  padding-left: 2rem;
  color: var(--muted);
  text-align: left;
}

.tracks {
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 52rem) {
  .album-top {
    grid-template-columns: 1fr 19rem;
    grid-template-areas: 'header bracelet' 'progress bracelet';
    gap: 1rem 2rem;
    align-items: start;
    margin-bottom: 1.5rem;
  }

  .album-header {
    grid-area: header;
    gap: 1.75rem;
  }

  .album-header img,
  .cover-skeleton {
    width: 12.5rem;
    border-radius: 1rem;
  }

  .progress {
    grid-area: progress;
  }

  .album-bracelet {
    grid-area: bracelet;
    align-self: end;
  }
}
</style>
