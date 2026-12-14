import { registerSW } from 'virtual:pwa-register'
import type { Router } from 'vue-router'

const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000

let hasPendingUpdate = false

// An installed app on iOS resumes from memory instead of reloading, so the browser never looks for a new
// version on its own: check when the app comes back to the foreground, and hourly while it stays open.
function watchForUpdates(registration: ServiceWorkerRegistration): void {
  const checkForUpdate = () => {
    if (navigator.onLine) {
      void registration.update().catch(() => undefined)
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkForUpdate()
    }
  })
  setInterval(checkForUpdate, UPDATE_CHECK_INTERVAL_MS)
}

// A new version loads on the next page change, never in the middle of one: a challenge order is only kept
// in memory until it is saved.
export function setUpAppUpdates(router: Router): void {
  registerSW({
    immediate: true,
    onNeedReload: () => {
      hasPendingUpdate = true
    },
    onRegisteredSW: (_scriptUrl, registration) => {
      if (registration) {
        watchForUpdates(registration)
      }
    },
  })

  router.beforeEach((to, from) => {
    if (!hasPendingUpdate || from.matched.length === 0) {
      return true
    }
    window.location.assign(to.fullPath)
    return false
  })
}
