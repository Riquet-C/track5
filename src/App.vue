<template>
  <nav class="main-nav" aria-label="Navigation principale">
    <RouterLink :to="{ name: 'home' }">Albums</RouterLink>
    <RouterLink :to="{ name: 'ranking' }">Mon classement</RouterLink>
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

.main-nav a.router-link-exact-active {
  color: var(--neon);
  text-shadow: var(--neon-glow);
}
</style>
