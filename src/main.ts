import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { ensureSession, USER_ID_KEY } from './lib/supabase'
import { router } from './router'

const userId = await ensureSession()

createApp(App).provide(USER_ID_KEY, userId).use(router).mount('#app')
