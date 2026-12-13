<script setup lang="ts">
import { onMounted } from 'vue'
import { useChallenges } from '../composables/useChallenges'

const { challenges, isLoaded, loadError, load } = useChallenges()
const SKELETON_CARD_COUNT = 3

onMounted(load)
</script>

<template>
  <main class="page">
    <h1>Défis Treize</h1>
    <p class="intro">Les classements des épisodes de Treize. Fais le tien, puis compare-le à celui de la communauté.</p>

    <p v-if="loadError" role="alert" class="error">{{ loadError }}</p>
    <ul v-else-if="!isLoaded" class="challenge-list" role="status" aria-label="Chargement des défis">
      <li v-for="index in SKELETON_CARD_COUNT" :key="index" aria-hidden="true">
        <span class="skeleton" style="height: 11rem; border-radius: 1rem" />
      </li>
    </ul>
    <ul v-else class="challenge-list">
      <li v-for="challenge in challenges" :key="challenge.slug">
        <RouterLink :to="{ name: 'challenge', params: { slug: challenge.slug } }" class="challenge-card">
          <span class="episode">Épisode {{ challenge.episodeNumber }}</span>
          <span class="challenge-title">{{ challenge.title }}</span>
          <span class="challenge-description">{{ challenge.description }}</span>
          <span class="challenge-status" :class="{ 'is-ranked': challenge.isRanked }">
            {{ challenge.isRanked ? 'Classé' : `${challenge.songCount} chansons à classer` }}
          </span>
        </RouterLink>
      </li>
    </ul>
  </main>
</template>

<style scoped>
h1 {
  font-size: clamp(2.2rem, 7vw, 3.5rem);
}

.intro {
  max-width: 34rem;
  margin: 0.5rem 0 2.5rem;
  color: var(--muted);
}

.challenge-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.challenge-card {
  display: grid;
  gap: 0.4rem;
  height: 100%;
  box-sizing: border-box;
  padding: 1.25rem;
  border: 1.5px solid var(--line);
  border-radius: 1rem;
  text-decoration: none;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.challenge-card:hover,
.challenge-card:focus-visible {
  border-color: var(--neon);
  box-shadow: var(--neon-glow);
  outline: none;
}

.episode {
  color: var(--neon);
  font-size: 0.875rem;
  font-weight: 600;
}

.challenge-title {
  font-family: var(--display);
  font-size: 1.5rem;
  font-weight: 600;
}

.challenge-description {
  color: var(--muted);
}

.challenge-status {
  align-self: end;
  margin-top: 0.5rem;
  font-size: 0.875rem;
}

.challenge-status.is-ranked {
  color: var(--bead-butter);
  font-weight: 600;
}
</style>
