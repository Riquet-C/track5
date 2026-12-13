import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { requireUserId } from './lib/session'
import { router } from './router'

// The app still opens without a session: browsing works, and rating retries the sign-in.
await requireUserId().catch(() => undefined)

createApp(App).use(router).mount('#app')
