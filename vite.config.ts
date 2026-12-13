import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const THEME_COLOR = '#2b2b2d'
const DEEZER_COVER_HOST_PATTERN = /^https:\/\/[a-z0-9-]+\.dzcdn\.net\/images\//
const MAX_CACHED_COVERS = 200
const ONE_YEAR_IN_SECONDS = 365 * 24 * 60 * 60

export default defineConfig(({ mode }) => {
  const { VITE_APP_NAME: appName } = loadEnv(mode, process.cwd())

  return {
    plugins: [
      vue(),
      VitePWA({
        registerType: 'autoUpdate',
        pwaAssets: { config: true, overrideManifestIcons: true },
        manifest: {
          id: '/',
          name: appName,
          short_name: appName,
          description: 'Classe les albums de Taylor, morceau par morceau.',
          lang: 'fr',
          display: 'standalone',
          theme_color: THEME_COLOR,
          background_color: THEME_COLOR,
        },
        workbox: {
          runtimeCaching: [
            {
              urlPattern: DEEZER_COVER_HOST_PATTERN,
              handler: 'CacheFirst',
              options: {
                cacheName: 'album-covers',
                expiration: { maxEntries: MAX_CACHED_COVERS, maxAgeSeconds: ONE_YEAR_IN_SECONDS },
              },
            },
          ],
        },
      }),
    ],
  }
})
