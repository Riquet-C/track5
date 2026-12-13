<script setup lang="ts">
import { computed, ref } from 'vue'
import type { AlbumProgress } from '../composables/useHomeProgress'
import { formatShortScore } from '../lib/format'

const props = defineProps<{ album: AlbumProgress }>()

const PERCENT = 100

const isCoverLoaded = ref(false)

const badge = computed(() => {
  if (props.album.status === 'done' && props.album.score !== null) {
    return `${formatShortScore(props.album.score)} pts`
  }
  return props.album.status === 'in-progress' ? 'En cours' : 'À découvrir'
})
const meta = computed(() => {
  const { status, ratedCount, trackCount } = props.album
  if (status === 'done') {
    return `Terminé · ${trackCount} chansons`
  }
  return status === 'in-progress' ? `${ratedCount} / ${trackCount} notées` : `${trackCount} chansons`
})
const progressPercent = computed(() => (props.album.ratedCount / props.album.trackCount) * PERCENT)
</script>

<template>
  <RouterLink :to="{ name: 'album', params: { albumId: album.albumId } }" class="album-tile" :class="`is-${album.status}`">
    <span class="cover">
      <img
        :src="album.coverUrl"
        alt=""
        width="300"
        height="300"
        loading="lazy"
        :class="{ 'is-loaded': isCoverLoaded }"
        @load="isCoverLoaded = true"
      />
      <span class="badge">{{ badge }}</span>
    </span>
    <span class="title">{{ album.title }}</span>
    <span class="progress" aria-hidden="true"><span :style="{ width: `${progressPercent}%` }" /></span>
    <span class="meta">{{ meta }}</span>
  </RouterLink>
</template>

<style scoped>
/* Shares the grid rows of its line of tiles, so covers, titles and progress bars line up. */
.album-tile {
  display: grid;
  grid-row: span 4;
  grid-template-rows: subgrid;
  text-decoration: none;
}

.cover {
  position: relative;
  display: block;
  aspect-ratio: 1;
  border-radius: 0.75rem;
  background: rgb(255 255 255 / 6%);
}

.cover img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 0.75rem;
  opacity: 0;
  transition: opacity 250ms ease, transform 150ms ease, box-shadow 150ms ease;
}

.cover img.is-loaded {
  opacity: 1;
}

.album-tile:hover .cover img {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgb(0 0 0 / 35%);
}

.album-tile:focus-visible {
  outline: none;
}

.album-tile:focus-visible .cover img {
  outline: 2px solid var(--text);
  outline-offset: 2px;
}

.badge {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: rgb(38 38 40 / 88%);
  font-size: 0.75rem;
  font-weight: 700;
}

.is-done .badge {
  color: var(--neon-text);
}

.title {
  align-self: start;
  font-family: var(--display);
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.25;
}

.progress {
  height: 0.3rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--line);
}

.progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--text);
}

.is-done .progress span {
  background: var(--neon);
}

.meta {
  padding-bottom: 1.25rem;
  color: var(--muted);
  font-size: 0.8125rem;
}
</style>
