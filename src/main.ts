import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import './composables/useInstallPrompt'
import { setUpAppUpdates } from './lib/appUpdates'
import { requireUserId } from './lib/session'
import { router } from './router'

// Sign-in starts right away but does not hold the first paint; pages wait for it themselves.
void requireUserId().catch(() => undefined)

setUpAppUpdates(router)

createApp(App).use(router).mount('#app')
