<script setup lang="ts">
import { onMounted, ref } from 'vue'
import SkeletonList from './SkeletonList.vue'
import SongListItem from './SongListItem.vue'
import { useChallenge } from '../composables/useChallenge'
import { formatAverageRank, formatFanCount } from '../lib/format'

const props = defineProps<{ slug: string; description: string }>()

const { community, savedRanks, hasSavedRanking, communityVoterCount, loadError, load } = useChallenge(props.slug)
const isLoaded = ref(false)

onMounted(async () => {
  await load()
  isLoaded.value = true
})

function rankDetail(trackId: number, averageRank: number): string {
  const myRank = savedRanks.value.get(trackId)
  const communityRank = `moy. ${formatAverageRank(averageRank)}`
  return myRank === undefined ? communityRank : `${communityRank}\ntoi ${myRank}`
}
</script>

<template>
  <p class="panel-intro">{{ description }}</p>
  <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>
  <SkeletonList v-else-if="!isLoaded" :count="6" label="Chargement du défi" />

  <!-- Same rule as the challenge page: the community order stays hidden until the user ranked, so it cannot sway them. -->
  <div v-else-if="!hasSavedRanking" class="locked-panel">
    <p v-if="communityVoterCount > 0">
      {{ formatFanCount(communityVoterCount) }} ont déjà classé ces chansons. Fais le défi pour voir leur classement à côté
      du tien.
    </p>
    <p v-else>Personne n'a encore fait ce défi.</p>
    <RouterLink :to="{ name: 'challenge', params: { slug } }" class="pill-button">Faire le défi</RouterLink>
  </div>

  <template v-else>
    <ol class="plain-list">
      <SongListItem
        v-for="(entry, index) in community"
        :key="entry.song.trackId"
        :song="entry.song"
        :rank="index + 1"
        :detail="rankDetail(entry.song.trackId, entry.averageRank)"
      />
    </ol>
    <p class="hint">
      Établi à partir de {{ formatFanCount(communityVoterCount) }}.
      <RouterLink :to="{ name: 'challenge', params: { slug } }">Comparer avec mon classement</RouterLink>
    </p>
  </template>
</template>

<style scoped>
.panel-intro {
  margin: 0;
  color: var(--muted);
}

.locked-panel {
  display: grid;
  gap: 1rem;
  justify-items: start;
  margin-top: 1rem;
  padding: 1rem 1.1rem;
  border: 1.5px dashed var(--line);
  border-radius: var(--radius-card);
}

.locked-panel p {
  margin: 0;
}

.hint a {
  color: var(--neon-text);
}
</style>
