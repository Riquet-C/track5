<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import ComparedSongRow from '../components/ComparedSongRow.vue'
import RankableSongRow from '../components/RankableSongRow.vue'
import SkeletonList from '../components/SkeletonList.vue'
import SongListItem from '../components/SongListItem.vue'
import { useChallenge, type ChallengeSong } from '../composables/useChallenge'
import { usePreviewPlayer } from '../composables/usePreviewPlayer'
import { formatAverageRank, formatFanCount } from '../lib/format'

const DRAG_ANIMATION_MS = 150
const MOVE_BUTTONS_STORAGE_KEY = 'track5:move-buttons'

const props = defineProps<{ slug: string }>()

const {
  challenge,
  orderedSongs,
  community,
  loadError,
  saveError,
  isSaving,
  hasSavedRanking,
  hasUnsavedChanges,
  communityVoterCount,
  averageRankByTrack,
  load,
  move,
  save,
  restoreSavedOrder,
} = useChallenge(props.slug)
const player = usePreviewPlayer()

const isEditing = ref(false)
const showsMoveButtons = ref(localStorage.getItem(MOVE_BUTTONS_STORAGE_KEY) === 'true')
const grabbedTrackId = ref<number | null>(null)
const liveMessage = ref('')

const COUNT_IN_WORDS: Record<number, string> = { 10: 'dix', 11: 'onze', 12: 'douze', 13: 'treize', 14: 'quatorze', 15: 'quinze' }
const DECORATIVE_RAIL_POSITIONS = [12, 49, 81]

const isComparing = computed(() => hasSavedRanking.value && !isEditing.value)
const songCount = computed(() => orderedSongs.value.length)
const instruction = computed(() => {
  const subject = challenge.value?.title.replace(/^Les /, '') ?? ''
  const count = COUNT_IN_WORDS[songCount.value] ?? String(songCount.value)
  return `Classe les ${count} ${subject}, de ta préférée à celle que tu écoutes le moins.`
})

// "pistes-5" becomes the cubes P I S T E S, then a neon 5.
const titleCubes = computed(() => {
  const [word = '', number = ''] = props.slug.split('-')
  return { letters: [...word.toUpperCase()], number }
})

const comparisons = computed(() =>
  orderedSongs.value.map((song, index) => {
    const myRank = index + 1
    const averageRank = averageRankByTrack.value.get(song.trackId) ?? myRank
    return { song, myRank, averageRank, gap: Math.abs(averageRank - myRank) }
  }),
)
const closestMatch = computed(() => [...comparisons.value].sort((first, second) => first.gap - second.gap)[0])
const biggestGap = computed(() => [...comparisons.value].sort((first, second) => second.gap - first.gap)[0])

function toggleMoveButtons(): void {
  showsMoveButtons.value = !showsMoveButtons.value
  localStorage.setItem(MOVE_BUTTONS_STORAGE_KEY, String(showsMoveButtons.value))
}

async function focusHandle(trackId: number): Promise<void> {
  await nextTick()
  document.querySelector<HTMLButtonElement>(`[data-track-id="${trackId}"] .drag-handle`)?.focus()
}

function rankLabel(song: ChallengeSong): string {
  const rank = orderedSongs.value.findIndex((candidate) => candidate.trackId === song.trackId) + 1
  return `rang ${rank} sur ${songCount.value}`
}

function moveSong(fromIndex: number, toIndex: number): void {
  if (toIndex < 0 || toIndex >= songCount.value) {
    return
  }
  const song = orderedSongs.value[fromIndex]!
  move(fromIndex, toIndex)
  liveMessage.value = `${song.title}, ${rankLabel(song)}.`
  void focusHandle(song.trackId)
}

function onHandleKeydown(event: KeyboardEvent, song: ChallengeSong, index: number): void {
  const isGrabbed = grabbedTrackId.value === song.trackId
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault()
    grabbedTrackId.value = isGrabbed ? null : song.trackId
    liveMessage.value = isGrabbed ? `${song.title} posée, ${rankLabel(song)}.` : `${song.title} saisie, ${rankLabel(song)}.`
    return
  }
  if (!isGrabbed) {
    return
  }
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault()
    moveSong(index, event.key === 'ArrowUp' ? index - 1 : index + 1)
  } else if (event.key === 'Escape') {
    grabbedTrackId.value = null
    liveMessage.value = `${song.title} posée, ${rankLabel(song)}.`
  }
}

async function saveRanking(): Promise<void> {
  grabbedTrackId.value = null
  await save()
  if (!saveError.value) {
    isEditing.value = false
  }
}

function cancelEditing(): void {
  restoreSavedOrder()
  isEditing.value = false
}

onMounted(load)
onBeforeUnmount(player.stop)
</script>

<template>
  <main class="page">
    <RouterLink :to="{ name: 'challenges' }" class="back-link">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 18l-6-6 6-6" /></svg>
      Défis Treize
    </RouterLink>

    <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>
    <template v-else-if="!challenge">
      <div class="challenge-header" role="status" aria-label="Chargement du défi">
        <span class="skeleton" style="width: min(100%, 22rem); height: 2.75rem" aria-hidden="true" />
        <span class="skeleton" style="width: min(100%, 30rem); height: 1rem" aria-hidden="true" />
      </div>
      <SkeletonList :count="8" label="Chargement des chansons" />
    </template>

    <template v-else-if="challenge">
      <header class="challenge-header" :class="{ 'is-comparing': isComparing }">
        <h1 class="cubes" :aria-label="challenge.title">
          <span v-for="(letter, index) in titleCubes.letters" :key="index" class="cube" aria-hidden="true">{{ letter }}</span>
          <template v-if="titleCubes.number">
            <span class="cube-link" aria-hidden="true" />
            <span class="cube is-neon" aria-hidden="true">{{ titleCubes.number }}</span>
          </template>
        </h1>
        <p class="description">
          {{ instruction }}
          <a :href="challenge.episodeUrl" target="_blank" rel="noopener">Épisode {{ challenge.episodeNumber }} de Treize.</a>
        </p>
        <p v-if="isComparing" class="legend">
          <span><span class="legend-dot mine" />Toi</span>
          <span><span class="legend-dot community" />Moyenne de la commu ({{ communityVoterCount }} classements)</span>
        </p>
      </header>

      <div class="layout">
        <div class="main-column">
          <template v-if="isComparing">
            <section v-if="closestMatch && biggestGap" class="highlights" aria-label="Toi face à la commu">
              <div class="highlight card">
                <span class="highlight-label">Raccord avec la commu</span>
                <span class="highlight-title">{{ closestMatch.song.title }}</span>
                <span class="highlight-detail">toi {{ closestMatch.myRank }} · commu {{ formatAverageRank(closestMatch.averageRank) }}</span>
              </div>
              <div class="highlight card is-contrary">
                <span class="highlight-label">Ton avis à contre-courant</span>
                <span class="highlight-title">{{ biggestGap.song.title }}</span>
                <span class="highlight-detail">toi {{ biggestGap.myRank }} · commu {{ formatAverageRank(biggestGap.averageRank) }}</span>
              </div>
            </section>
            <VueDraggable v-model="orderedSongs" tag="ol" class="plain-list" handle=".drag-handle" :animation="DRAG_ANIMATION_MS" ghost-class="is-ghost">
              <ComparedSongRow
                v-for="(entry, index) in comparisons"
                :key="entry.song.trackId"
                :song="entry.song"
                :my-rank="entry.myRank"
                :average-rank="entry.averageRank"
                :song-count="songCount"
                :is-grabbed="grabbedTrackId === entry.song.trackId"
                @handle-keydown="(event) => onHandleKeydown(event, entry.song, index)"
              />
            </VueDraggable>
            <details class="community-details">
              <summary>Voir le classement de la commu</summary>
              <ol class="plain-list">
                <SongListItem
                  v-for="(entry, index) in community"
                  :key="entry.song.trackId"
                  :song="entry.song"
                  :rank="index + 1"
                  :detail="`Rang moyen ${formatAverageRank(entry.averageRank)}`"
                />
              </ol>
            </details>
          </template>

          <template v-else>
            <div class="edit-toolbar">
              <p class="hint">Glisse les lignes, ou au clavier : <strong>Espace</strong> pour saisir, <strong>↑ ↓</strong> pour déplacer.</p>
              <button type="button" role="switch" class="switch" :aria-checked="showsMoveButtons" @click="toggleMoveButtons">
                <span class="switch-track" aria-hidden="true"><span class="switch-thumb" /></span>
                Boutons ↑ ↓
              </button>
            </div>
            <VueDraggable v-model="orderedSongs" tag="ol" class="plain-list" handle=".drag-handle" :animation="DRAG_ANIMATION_MS" ghost-class="is-ghost">
              <RankableSongRow
                v-for="(song, index) in orderedSongs"
                :key="song.trackId"
                :song="song"
                :rank="index + 1"
                :is-first="index === 0"
                :is-last="index === orderedSongs.length - 1"
                :is-grabbed="grabbedTrackId === song.trackId"
                :shows-move-buttons="showsMoveButtons"
                @move-up="moveSong(index, index - 1)"
                @move-down="moveSong(index, index + 1)"
                @handle-keydown="(event) => onHandleKeydown(event, song, index)"
              />
            </VueDraggable>
          </template>
          <p class="live-message" aria-live="assertive">{{ liveMessage }}</p>
        </div>

        <aside v-if="!hasSavedRanking && communityVoterCount > 0" class="locked-panel">
          <p class="locked-title">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
            La commu attend ton avis
          </p>
          <p>
            {{ formatFanCount(communityVoterCount) }} ont déjà classé ces chansons. Leur classement s'affiche à côté du tien dès que
            tu enregistres, pas avant : on ne veut pas t'influencer.
          </p>
          <span class="decorative-rails" aria-hidden="true">
            <span v-for="position in DECORATIVE_RAIL_POSITIONS" :key="position" class="rail"><span :style="{ left: `${position}%` }" /></span>
          </span>
        </aside>
      </div>

      <div class="save-bar">
        <p class="save-status" aria-live="polite">
          <span v-if="saveError" class="error">{{ saveError }}</span>
          <span v-else-if="isComparing && !hasUnsavedChanges" class="saved">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
            Classement enregistré
          </span>
          <span v-else-if="hasUnsavedChanges && hasSavedRanking">Ordre modifié · pas encore enregistré</span>
          <span v-else-if="!hasSavedRanking">Pas encore enregistré</span>
          <span v-else-if="player.playbackError.value" class="error">{{ player.playbackError.value }}</span>
        </p>
        <div class="save-actions">
          <button v-if="isComparing && !hasUnsavedChanges" type="button" class="outline-button" @click="isEditing = true">Modifier</button>
          <template v-else>
            <button v-if="hasSavedRanking" type="button" class="ghost-button" @click="cancelEditing">Annuler</button>
            <button type="button" class="pill-button" :disabled="isSaving" @click="saveRanking">
              {{ hasSavedRanking ? 'Enregistrer' : 'Enregistrer et voir la commu' }}
            </button>
          </template>
        </div>
      </div>
    </template>
  </main>
</template>

<style scoped>
.challenge-header {
  display: grid;
  gap: 0.75rem;
  margin: 0.5rem 0 1.25rem;
}

.challenge-header.is-comparing {
  margin-inline: calc(50% - 50vw);
  padding: 0 calc(50vw - 50%) 1rem;
  border-bottom: 1px solid var(--line);
}

.cubes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  align-items: center;
}

.cube {
  display: grid;
  place-items: center;
  width: 2.1rem;
  height: 2.25rem;
  border-radius: 0.45rem;
  background: var(--text);
  color: var(--charcoal);
  font-family: var(--display);
  font-size: 1.25rem;
  font-weight: 600;
}

.cube.is-neon {
  background: var(--neon);
  box-shadow: 0 0 8px rgb(255 79 168 / 80%), 0 0 20px rgb(255 79 168 / 45%);
}

.cube-link {
  width: 0.65rem;
  height: 2px;
  border-radius: 1px;
  background: var(--bead-lilac);
}

.description {
  max-width: 40rem;
  margin: 0;
  line-height: 1.45;
}

.description a {
  color: inherit;
  text-decoration-color: var(--neon);
  text-underline-offset: 0.2em;
}

.live-message {
  min-height: 1.25rem;
  margin: 0.5rem 0 0;
  color: var(--muted);
  font-size: 0.8125rem;
}

.decorative-rails {
  display: grid;
  gap: 0.75rem;
  margin-top: 1rem;
}

.rail {
  position: relative;
  height: 2px;
  background: var(--line);
}

.rail span {
  position: absolute;
  top: -0.3rem;
  width: 0.75rem;
  height: 0.75rem;
  margin-left: -0.375rem;
  box-sizing: border-box;
  border: 2px solid color-mix(in srgb, var(--bead-lilac) 70%, transparent);
  border-radius: 999px;
  background: var(--charcoal);
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  margin: 0;
  color: var(--muted);
  font-size: 0.8125rem;
}

.legend > span {
  display: inline-flex;
  gap: 0.4rem;
  align-items: center;
}

.legend-dot {
  width: 0.75rem;
  height: 0.75rem;
  box-sizing: border-box;
  border-radius: 999px;
}

.legend-dot.mine {
  background: var(--neon);
}

.legend-dot.community {
  border: 2px solid var(--bead-lilac);
}

.layout {
  display: grid;
  gap: 1.5rem;
}

.highlights {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
  margin-bottom: 0.5rem;
}

.highlight {
  display: grid;
  gap: 0.2rem;
  background: var(--surface);
}

.highlight.is-contrary {
  border-color: var(--neon);
}

.highlight-label {
  color: var(--muted);
  font-size: 0.75rem;
  font-weight: 600;
}

.is-contrary .highlight-label {
  color: var(--neon-text);
}

.highlight-title {
  font-weight: 700;
  line-height: 1.3;
}

.highlight-detail {
  color: var(--muted);
  font-size: 0.8125rem;
}

.community-details {
  margin-top: 1.5rem;
}

.community-details summary {
  min-height: var(--tap-size);
  font-weight: 600;
  line-height: var(--tap-size);
  cursor: pointer;
}

.edit-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.edit-toolbar .hint {
  margin: 0;
  font-size: 0.875rem;
}

.switch {
  display: inline-flex;
  gap: 0.5rem;
  align-items: center;
  min-height: var(--tap-size);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
}

.switch-track {
  position: relative;
  width: 2.4rem;
  height: 1.4rem;
  border-radius: 999px;
  background: var(--line);
  transition: background 150ms ease;
}

.switch-thumb {
  position: absolute;
  top: 0.15rem;
  left: 0.15rem;
  width: 1.1rem;
  height: 1.1rem;
  border-radius: 999px;
  background: var(--text);
  transition: transform 150ms ease;
}

.switch[aria-checked='true'] {
  color: var(--text);
}

.switch[aria-checked='true'] .switch-track {
  background: var(--neon);
}

.switch[aria-checked='true'] .switch-thumb {
  transform: translateX(1rem);
}

.plain-list :deep(.is-ghost) {
  opacity: 0.4;
}

.locked-panel {
  align-self: start;
  padding: 1rem 1.1rem;
  border: 1.5px dashed var(--line);
  border-radius: var(--radius-card);
  font-size: 0.9375rem;
}

.locked-panel p {
  margin: 0;
}

.locked-title {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 0.5rem !important;
  font-family: var(--display);
  font-size: 1.15rem;
  font-weight: 600;
}

.locked-title svg {
  flex: none;
  width: 1.1rem;
  height: 1.1rem;
  color: var(--bead-lilac);
}

.save-bar {
  position: sticky;
  bottom: var(--bottom-nav-height, 0px);
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  align-items: center;
  justify-content: space-between;
  margin: 1rem calc(50% - 50vw) 0;
  padding: 0.75rem calc(50vw - 50%);
  border-top: 1px solid var(--line);
  background: var(--surface-raised);
}

.save-status {
  margin: 0;
  color: var(--muted);
  font-size: 0.9375rem;
}

.saved {
  display: inline-flex;
  gap: 0.4rem;
  align-items: center;
  color: var(--text);
  font-weight: 700;
}

.saved svg {
  width: 1.1rem;
  height: 1.1rem;
  color: var(--neon);
}

.save-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

@media (min-width: 52rem) {
  .cube {
    width: 2.75rem;
    height: 3rem;
    font-size: 1.6rem;
  }

  .layout:has(.locked-panel) {
    grid-template-columns: 1fr 16rem;
  }
}
</style>
