<template>
  <nav class="main-nav" aria-label="Navigation principale">
    <RouterLink :to="{ name: 'home' }">Albums</RouterLink>
    <RouterLink :to="{ name: 'ranking' }">Mon classement</RouterLink>
    <RouterLink :to="{ name: 'global-ranking' }">Classement général</RouterLink>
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
  white-space: nowrap;
  font-family: var(--display);
  font-weight: 500;
  text-decoration: none;
}

.main-nav a.router-link-exact-active {
  color: var(--neon);
  text-shadow: var(--neon-glow);
}

@media (max-width: 30rem) {
  .main-nav {
    gap: 1rem;
    justify-content: flex-start;
    font-size: 0.875rem;
  }
}
</style>
