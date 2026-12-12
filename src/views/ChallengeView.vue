<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import RankableSongRow from '../components/RankableSongRow.vue'
import SongListItem from '../components/SongListItem.vue'
import { useChallenge } from '../composables/useChallenge'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'
import { formatAverageRank } from '../lib/format'

const DRAG_ANIMATION_MS = 150

const props = defineProps<{ slug: string }>()

const {
  challenge,
  orderedSongs,
  savedRanks,
  community,
  loadError,
  saveError,
  isSaving,
  hasSavedRanking,
  hasUnsavedChanges,
  load,
  move,
  save,
} = useChallenge(props.slug)
const player = usePreviewPlayer()

function communityDetail(trackId: number, averageRank: number): string {
  return `Rang moyen ${formatAverageRank(averageRank)}, toi ${savedRanks.value.get(trackId)}`
}

onMounted(load)
onBeforeUnmount(player.stop)
</script>

<template>
  <main class="page">
    <RouterLink :to="{ name: 'challenges' }" class="back-link">Tous les défis</RouterLink>

    <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>

    <template v-else-if="challenge">
      <header class="challenge-header">
        <a :href="challenge.episodeUrl" target="_blank" rel="noopener" class="episode-link">
          Écouter l'épisode {{ challenge.episodeNumber }} de Treize
        </a>
        <h1>{{ challenge.title }}</h1>
        <p class="description">{{ challenge.description }}</p>
        <p class="hint">Glisse les chansons ou utilise les flèches, de ta préférée à celle que tu aimes le moins.</p>
      </header>

      <VueDraggable
        v-model="orderedSongs"
        tag="ol"
        class="rankable-list"
        handle=".drag-handle"
        :animation="DRAG_ANIMATION_MS"
        ghost-class="is-ghost"
      >
        <RankableSongRow
          v-for="(song, index) in orderedSongs"
          :key="song.trackId"
          :song="song"
          :rank="index + 1"
          :is-first="index === 0"
          :is-last="index === orderedSongs.length - 1"
          @move-up="move(index, index - 1)"
          @move-down="move(index, index + 1)"
        />
      </VueDraggable>

      <div class="save-bar">
        <button type="button" class="save-button" :disabled="isSaving || !hasUnsavedChanges" @click="save">
          {{ hasSavedRanking ? 'Mettre à jour mon classement' : 'Enregistrer mon classement' }}
        </button>
        <p class="save-status" aria-live="polite">
          <span v-if="saveError" class="error">{{ saveError }}</span>
          <span v-else-if="hasSavedRanking && !hasUnsavedChanges">Classement enregistré.</span>
          <span v-else-if="player.playbackError.value" class="error">{{ player.playbackError.value }}</span>
        </p>
      </div>

      <section v-if="hasSavedRanking && community.length > 0" aria-labelledby="community-heading" class="community">
        <h2 id="community-heading">Le classement de la communauté</h2>
        <p class="hint">Établi à partir de {{ community[0]!.voterCount }} classements, par rang moyen.</p>
        <ol class="plain-list">
          <SongListItem
            v-for="(entry, index) in community"
            :key="entry.song.trackId"
            :song="entry.song"
            :rank="index + 1"
            :detail="communityDetail(entry.song.trackId, entry.averageRank)"
          />
        </ol>
      </section>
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

.challenge-header {
  display: grid;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.episode-link {
  justify-self: start;
  color: var(--neon);
  font-weight: 600;
  text-underline-offset: 0.2em;
}

h1 {
  font-size: clamp(2.2rem, 7vw, 3.5rem);
}

.description {
  max-width: 36rem;
  margin: 0;
  font-size: 1.125rem;
}

.hint {
  margin: 0;
}

.rankable-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.rankable-list :deep(.is-ghost) {
  opacity: 0.4;
}

.save-bar {
  position: sticky;
  bottom: var(--bottom-nav-height, 0px);
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  align-items: center;
  padding: 1rem 0;
  background: var(--charcoal);
}

.save-button {
  padding: 0.75rem 1.5rem;
  border: 0;
  border-radius: 999px;
  background: var(--neon);
  box-shadow: var(--neon-glow);
  color: var(--charcoal);
  font-family: var(--display);
  font-size: 1.05rem;
  font-weight: 600;
  cursor: pointer;
}

.save-button:disabled {
  background: var(--line);
  box-shadow: none;
  color: var(--muted);
  cursor: default;
}

.save-status {
  margin: 0;
  color: var(--muted);
}

.community {
  margin-top: 3rem;
}
</style>
