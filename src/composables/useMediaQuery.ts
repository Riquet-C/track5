import { onBeforeUnmount, ref } from 'vue'

export function useMediaQuery(query: string) {
  const mediaQueryList = window.matchMedia(query)
  const matches = ref(mediaQueryList.matches)
  const update = (event: MediaQueryListEvent) => {
    matches.value = event.matches
  }
  mediaQueryList.addEventListener('change', update)
  onBeforeUnmount(() => mediaQueryList.removeEventListener('change', update))
  return matches
}
