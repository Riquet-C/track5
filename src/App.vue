<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const NAV_LINKS = [
  { name: 'home', label: 'Albums' },
  { name: 'challenges', label: 'Défis Treize' },
  { name: 'ranking', label: 'Mon classement' },
  { name: 'global-ranking', label: 'Classement général' },
]

// Detail pages light up the section they belong to.
const SECTION_BY_ROUTE: Record<string, string> = { album: 'home', challenge: 'challenges' }

const route = useRoute()
const currentSection = computed(() => {
  const routeName = String(route.name ?? '')
  return SECTION_BY_ROUTE[routeName] ?? routeName
})
</script>

<template>
  <nav class="main-nav" aria-label="Navigation principale">
    <RouterLink
      v-for="link in NAV_LINKS"
      :key="link.name"
      :to="{ name: link.name }"
      :class="{ 'is-current': currentSection === link.name }"
    >
      {{ link.label }}
    </RouterLink>
  </nav>
  <RouterView />
</template>

<style scoped>
.main-nav {
  display: flex;
  gap: 1.5rem;
  justify-content: flex-end;
  max-width: 62rem;
  margin: 0 auto;
  padding: 1.25rem 1.25rem 0;
}

.main-nav a {
  color: var(--muted);
  font-family: var(--display);
  font-weight: 500;
  text-decoration: none;
}

.main-nav a.is-current {
  color: var(--neon);
  text-shadow: var(--neon-glow);
}

@media (max-width: 40rem) {
  .main-nav {
    position: fixed;
    inset: auto 0 0;
    z-index: 1;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0;
    height: var(--bottom-nav-height);
    box-sizing: border-box;
    padding: 0 0 env(safe-area-inset-bottom);
    border-top: 1px solid var(--line);
    background: var(--charcoal);
  }

  .main-nav a {
    display: grid;
    place-items: center;
    padding: 0 0.25rem;
    font-size: 0.8rem;
    line-height: 1.2;
    text-align: center;
  }
}
</style>
