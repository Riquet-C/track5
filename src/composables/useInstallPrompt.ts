import { ref } from 'vue'

export type InstallPlatform = 'ios' | 'mac-safari' | 'android-firefox' | 'desktop-firefox' | 'other'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const IPAD_TOUCH_POINTS = 1

function detectPlatform(): InstallPlatform {
  const userAgent = navigator.userAgent
  const isIpadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > IPAD_TOUCH_POINTS
  if (/iPhone|iPad|iPod/.test(userAgent) || isIpadOs) {
    return 'ios'
  }
  if (/Firefox/.test(userAgent)) {
    return /Android/.test(userAgent) ? 'android-firefox' : 'desktop-firefox'
  }
  if (/Macintosh/.test(userAgent) && /Safari/.test(userAgent) && !/Chrome|Chromium|Edg/.test(userAgent)) {
    return 'mac-safari'
  }
  return 'other'
}

function isRunningInstalled(): boolean {
  const isIosHomeScreenApp = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return window.matchMedia('(display-mode: standalone)').matches || isIosHomeScreenApp
}

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const isInstalled = ref(isRunningInstalled())
const platform = detectPlatform()

// Chromium browsers fire this once the app is installable; keeping it lets our own button trigger the prompt.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  deferredPrompt.value = event as BeforeInstallPromptEvent
})

window.addEventListener('appinstalled', () => {
  isInstalled.value = true
  deferredPrompt.value = null
})

// Returns true when the browser showed its own install prompt; false means the caller should show instructions.
async function promptInstall(): Promise<boolean> {
  const prompt = deferredPrompt.value
  if (!prompt) {
    return false
  }
  deferredPrompt.value = null
  await prompt.prompt()
  const { outcome } = await prompt.userChoice
  isInstalled.value = outcome === 'accepted'
  return true
}

export function useInstallPrompt() {
  return { isInstalled, platform, promptInstall }
}
