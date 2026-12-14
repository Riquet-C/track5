<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import SessionBanner from './components/SessionBanner.vue'

const NAV_LINKS = [
  { name: 'home', label: 'Albums', icon: 'grid' },
  { name: 'challenges', label: 'Défis Treize', icon: 'mic' },
  { name: 'ranking', label: 'Mon classement', icon: 'heart' },
  { name: 'global-ranking', label: 'Classement général', icon: 'bars' },
] as const

// Detail pages light up the section they belong to.
const SECTION_BY_ROUTE: Record<string, string> = { album: 'home', challenge: 'challenges' }

const appName = import.meta.env.VITE_APP_NAME
const route = useRoute()
const currentSection = computed(() => {
  const routeName = String(route.name ?? '')
  return SECTION_BY_ROUTE[routeName] ?? routeName
})
const isHome = computed(() => route.name === 'home')
</script>

<template>
  <SessionBanner />
  <header class="top-bar">
    <RouterLink v-if="!isHome" :to="{ name: 'home' }" class="logo">{{ appName }}</RouterLink>
    <nav class="main-nav" aria-label="Navigation principale">
      <RouterLink
        v-for="link in NAV_LINKS"
        :key="link.name"
        :to="{ name: link.name }"
        class="tab"
        :class="{ 'is-current': currentSection === link.name }"
      >
        <svg v-if="link.icon === 'grid'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" />
          <rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" />
        </svg>
        <svg v-else-if="link.icon === 'mic'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
        </svg>
        <svg v-else-if="link.icon === 'heart'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
        </svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M6 20V11M12 20V5M18 20v-6" />
        </svg>
        <span>{{ link.label }}</span>
      </RouterLink>
    </nav>
  </header>
  <RouterView />
  <!-- Deezer's API terms ask for visible attribution. The official logo needs their written approval first. -->
  <footer class="credits">
    <p>
      Extraits de 30 secondes et pochettes fournis par
      <a href="https://www.deezer.com/fr/" target="_blank" rel="noopener">Deezer</a>. Application de fans, gratuite et
      sans lien avec l'artiste ni sa maison de disques.
    </p>
  </footer>
</template>

<style scoped>
.top-bar {
  display: flex;
  align-items: center;
  max-width: 62rem;
  margin: 0 auto;
  padding: 1rem 1.25rem;
}

.logo {
  color: var(--charcoal);
  font-family: var(--display);
  font-size: 1.75rem;
  font-weight: 600;
  text-decoration: none;
  -webkit-text-stroke: 1.5px var(--neon);
  text-shadow: var(--neon-glow);
}

.main-nav {
  display: flex;
  gap: 1.75rem;
  margin-left: auto;
}

.tab {
  color: var(--muted);
  font-family: var(--display);
  font-weight: 500;
  text-decoration: none;
}

.tab svg {
  display: none;
}

.tab:hover {
  color: var(--text);
}

.tab.is-current {
  color: var(--neon);
}

@media (min-width: 40.0625rem) {
  .top-bar {
    border-bottom: 1px solid var(--line);
    max-width: none;
    padding-inline: max(1.25rem, calc((100% - 62rem) / 2 + 1.25rem));
  }
}

@media (max-width: 40rem) {
  .top-bar {
    padding: 0;
  }

  .logo {
    display: none;
  }

  .main-nav {
    position: fixed;
    inset: auto 0 0;
    z-index: 2;
    display: flex;
    gap: 0;
    height: var(--bottom-nav-height);
    box-sizing: border-box;
    padding: 0 0.25rem env(safe-area-inset-bottom);
    border-top: 1px solid var(--line);
    background: var(--nav);
  }

  .tab {
    display: flex;
    flex: 1 1 0;
    flex-direction: column;
    gap: 0.25rem;
    align-items: center;
    min-height: 3.5rem;
    padding-top: 0.5rem;
    font-family: var(--body);
    font-size: 0.6875rem;
    font-weight: 600;
    line-height: 1.15;
    text-align: center;
  }

  .tab svg {
    display: block;
    width: 1.375rem;
    height: 1.375rem;
  }
}
</style>
