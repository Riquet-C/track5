import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

const CHARCOAL = '#2b2b2d'
// The logo already carries its own charcoal square, so a thin charcoal padding reads as full bleed.
const FULL_BLEED_PADDING = 0.06

// Icons are generated once with `pnpm icons` and committed, so hosted builds never depend on image tooling.
export default defineConfig({
  preset: {
    ...minimal2023Preset,
    maskable: {
      ...minimal2023Preset.maskable,
      padding: FULL_BLEED_PADDING,
      resizeOptions: { background: CHARCOAL },
    },
    apple: {
      ...minimal2023Preset.apple,
      padding: FULL_BLEED_PADDING,
      resizeOptions: { background: CHARCOAL },
    },
  },
  images: ['public/logo.svg'],
})
