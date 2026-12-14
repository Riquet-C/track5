const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
// A blocked challenge frame (ad blocker, company network) never calls back: give up and let the app open.
const CHALLENGE_TIMEOUT_MS = 10_000

interface TurnstileOptions {
  sitekey: string
  callback: (token: string) => void
  'error-callback': (errorCode: string) => void
  'timeout-callback': () => void
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileOptions) => string
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY

// Carries a short code shown to the visitor, so a support message tells us why the check failed.
export class CaptchaError extends Error {
  readonly code: string

  constructor(code: string) {
    super(`Turnstile failed: ${code}`)
    this.code = code
  }
}

let scriptLoading: Promise<TurnstileApi> | null = null

function loadTurnstile(): Promise<TurnstileApi> {
  scriptLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new CaptchaError('no-api')))
    script.onerror = () => {
      scriptLoading = null
      reject(new CaptchaError('script-blocked'))
    }
    document.head.append(script)
  })
  return scriptLoading
}

// Returns undefined when no site key is configured, so sign-in runs without a captcha.
// The widget is set to "Invisible" in the Cloudflare dashboard: visitors never see it.
export async function getCaptchaToken(): Promise<string | undefined> {
  if (!siteKey) {
    return undefined
  }
  const turnstile = await loadTurnstile()
  const container = document.createElement('div')
  container.className = 'visually-hidden'
  document.body.append(container)

  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      cleanUp()
      reject(new CaptchaError('no-answer'))
    }, CHALLENGE_TIMEOUT_MS)
    const cleanUp = () => {
      clearTimeout(timeoutId)
      turnstile.remove(widgetId)
      container.remove()
    }
    const widgetId = turnstile.render(container, {
      sitekey: siteKey,
      callback: (token) => {
        cleanUp()
        resolve(token)
      },
      'error-callback': (errorCode) => {
        cleanUp()
        reject(new CaptchaError(errorCode))
      },
      'timeout-callback': () => {
        cleanUp()
        reject(new CaptchaError('timeout'))
      },
    })
  })
}
