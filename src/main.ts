import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { ensureSession } from './lib/supabase'
import { router } from './router'

await ensureSession()

createApp(App).use(router).mount('#app')
