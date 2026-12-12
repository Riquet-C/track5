<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { supabase } from '../lib/supabase'

interface Album {
  id: number
  title: string
  cover_url: string
}

const appName = import.meta.env.VITE_APP_NAME
const albums = ref<Album[]>([])
const loadError = ref<string | null>(null)

onMounted(async () => {
  const { data, error } = await supabase
    .from('albums')
    .select('id, title, cover_url')
    .order('position')

  if (error) {
    loadError.value = error.message
    return
  }
  albums.value = data
})
</script>

<template>
  <main>
    <h1>{{ appName }}</h1>
    <p v-if="loadError" role="alert">{{ loadError }}</p>
    <p v-else-if="albums.length === 0">Aucun album importé pour l'instant.</p>
    <ul v-else>
      <li v-for="album in albums" :key="album.id">
        <img :src="album.cover_url" :alt="`Pochette de ${album.title}`" width="64" height="64" />
        {{ album.title }}
      </li>
    </ul>
  </main>
</template>
