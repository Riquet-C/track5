<script setup lang="ts">
withDefaults(defineProps<{ count: number; hasCover?: boolean; hasAction?: boolean; label?: string }>(), {
  hasCover: true,
  hasAction: true,
  label: 'Chargement…',
})

// Varying line widths keeps the placeholder from looking like a grid of identical bars.
const TITLE_WIDTHS = ['62%', '48%', '71%', '55%', '40%', '66%']
</script>

<template>
  <ul class="skeleton-list" role="status" :aria-label="label">
    <li v-for="index in count" :key="index" class="skeleton-row" aria-hidden="true">
      <span v-if="hasCover" class="skeleton cover" />
      <span class="lines">
        <span class="skeleton title" :style="{ width: TITLE_WIDTHS[index % TITLE_WIDTHS.length] }" />
        <span class="skeleton subtitle" />
      </span>
      <span v-if="hasAction" class="skeleton action" />
    </li>
  </ul>
</template>

<style scoped>
.skeleton-list {
  margin: 1.25rem 0 0;
  padding: 0;
  list-style: none;
}

.skeleton-row {
  display: flex;
  gap: 0.85rem;
  align-items: center;
  padding: 0.7rem 0;
  border-bottom: 1px solid var(--line-soft);
}

.cover {
  flex: none;
  width: 3rem;
  height: 3rem;
  border-radius: 0.3rem;
}

.lines {
  display: grid;
  flex: 1;
  gap: 0.4rem;
}

.title {
  height: 0.95rem;
}

.subtitle {
  width: 30%;
  height: 0.75rem;
}

.action {
  flex: none;
  width: var(--tap-size);
  height: var(--tap-size);
  border-radius: 999px;
}
</style>
