<script setup lang="ts" generic="TabId extends string">
import { nextTick, ref } from 'vue'

export interface SubTab<Id extends string> {
  id: Id
  label: string
}

const props = defineProps<{ tabs: SubTab<TabId>[]; label: string; idPrefix: string }>()
const selected = defineModel<TabId>({ required: true })

const tabElements = ref<HTMLButtonElement[]>([])

async function select(index: number): Promise<void> {
  const tab = props.tabs[index]
  if (!tab) {
    return
  }
  selected.value = tab.id
  await nextTick()
  tabElements.value[index]?.focus()
}

// Arrow keys move between tabs, as in the WAI-ARIA tabs pattern.
function onKeydown(event: KeyboardEvent, index: number): void {
  const lastIndex = props.tabs.length - 1
  const targetIndexByKey: Record<string, number> = {
    ArrowRight: index === lastIndex ? 0 : index + 1,
    ArrowLeft: index === 0 ? lastIndex : index - 1,
    Home: 0,
    End: lastIndex,
  }
  const targetIndex = targetIndexByKey[event.key]
  if (targetIndex === undefined) {
    return
  }
  event.preventDefault()
  void select(targetIndex)
}
</script>

<template>
  <div class="sub-tabs" role="tablist" :aria-label="label">
    <button
      v-for="(tab, index) in tabs"
      :id="`${idPrefix}-tab-${tab.id}`"
      ref="tabElements"
      :key="tab.id"
      type="button"
      role="tab"
      class="sub-tab"
      :aria-selected="selected === tab.id"
      :aria-controls="`${idPrefix}-panel-${tab.id}`"
      :tabindex="selected === tab.id ? 0 : -1"
      @click="select(index)"
      @keydown="onKeydown($event, index)"
    >
      {{ tab.label }}
    </button>
  </div>
</template>

<style scoped>
.sub-tabs {
  display: flex;
  gap: 0.5rem;
  overflow-x: auto;
  scrollbar-width: none;
}

.sub-tab {
  flex: none;
  min-height: var(--tap-size);
  padding: 0 1.1rem;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--text);
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
}

.sub-tab:hover {
  border-color: var(--text);
}

.sub-tab[aria-selected='true'] {
  border-color: var(--text);
  background: var(--text);
  color: var(--charcoal);
}

@media (max-width: 30rem) {
  .sub-tab {
    padding: 0 0.85rem;
    font-size: 0.875rem;
  }
}
</style>
