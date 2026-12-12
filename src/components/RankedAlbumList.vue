<script setup lang="ts">
import { formatScore } from '../lib/format'

export interface RankedAlbum {
  albumId: number
  title: string
  coverUrl: string
  score: number
  detail?: string
}

defineProps<{ albums: RankedAlbum[] }>()
</script>

<template>
  <ol class="album-ranking">
    <li v-for="album in albums" :key="album.albumId">
      <RouterLink :to="{ name: 'album', params: { albumId: album.albumId } }" class="album-row">
        <img :src="album.coverUrl" alt="" width="56" height="56" />
        <span class="album-text">
          <span class="album-title">{{ album.title }}</span>
          <span v-if="album.detail" class="album-detail">{{ album.detail }}</span>
        </span>
        <span class="album-score">{{ formatScore(album.score) }}</span>
      </RouterLink>
    </li>
  </ol>
</template>

<style scoped>
.album-ranking {
  margin: 1.25rem 0 0;
  padding: 0;
  list-style: none;
  counter-reset: album-rank;
}

li {
  counter-increment: album-rank;
}

.album-row {
  display: grid;
  grid-template-columns: 2rem auto 1fr auto;
  gap: 1rem;
  align-items: center;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--line);
  text-decoration: none;
}

.album-row::before {
  content: counter(album-rank);
  color: var(--muted);
  font-family: var(--display);
  font-size: 1.25rem;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

img {
  border-radius: 0.25rem;
}

.album-text {
  display: grid;
}

.album-title {
  font-family: var(--display);
  font-size: 1.0625rem;
  font-weight: 500;
}

.album-row:hover .album-title {
  color: var(--neon);
}

.album-detail {
  color: var(--muted);
  font-size: 0.875rem;
}

.album-score {
  font-family: var(--display);
  font-size: 1.4rem;
  font-weight: 600;
  color: var(--neon);
  font-variant-numeric: tabular-nums;
}
</style>
