import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { reportCampaignOpenFromUrl } from './campaignOpen'
import { appEvents } from './analytics/appEvents'
import './index.css'

// Apply Telegram safe-area insets as CSS variables so content doesn't overlap
// with the device notch or Telegram's close/reload buttons in fullscreen mode.
function applySafeAreaInsets() {
  const tg = (window as any).Telegram?.WebApp
  if (!tg) return

  const root = document.documentElement
  const device = tg.safeAreaInset || {}
  const content = tg.contentSafeAreaInset || {}

  const safeTop = (device.top || 0) + (content.top || 0)
  const safeBottom = (device.bottom || 0) + (content.bottom || 0)

  root.style.setProperty('--safe-t', `${safeTop}px`)
  root.style.setProperty('--safe-b', `${safeBottom}px`)
  // Копия для экранов вкладок: они переопределяют --safe-b у себя и должны видеть свежий отступ телефона.
  root.style.setProperty('--safe-b-root', `${safeBottom}px`)
}

// The landing as plain HTML (index.html, for readers that run no scripts) gives way to the app.
document.getElementById('static-home')?.remove()

const tg = (window as any).Telegram?.WebApp
if (tg) {
  try {
    tg.ready?.()
  } catch {}
  try {
    tg.expand?.()
  } catch {}

  // Fullscreen only on mobile — desktop Telegram has its own chrome
  const isMobile = ['ios', 'android'].includes(tg.platform || '')
  if (isMobile) {
    try {
      tg.requestFullscreen?.()
    } catch {}
  }

  // Prevent accidental mini-app closure when scrolling lesson content
  try {
    tg.disableVerticalSwipes?.()
  } catch {}

  // Match app palette
  try {
    tg.setHeaderColor?.('#FFF6E5')
  } catch {}
  try {
    tg.setBackgroundColor?.('#FFF6E5')
  } catch {}
  try {
    tg.setBottomBarColor?.('#FFF6E5')
  } catch {}

  applySafeAreaInsets()
  try {
    tg.onEvent?.('safeAreaChanged', applySafeAreaInsets)
    tg.onEvent?.('contentSafeAreaChanged', applySafeAreaInsets)
    tg.onEvent?.('viewportChanged', applySafeAreaInsets)
    tg.onEvent?.('fullscreenChanged', applySafeAreaInsets)
  } catch {}
}

// Opened by the button of an owner broadcast (?c=…) — tell the server once, before routing
// rewrites the address.
reportCampaignOpenFromUrl()

// Приложение открыто со времён прошлой сборки, а её куски после выката уже удалены — перезагрузиться на новую.
// Один раз за сессию, чтобы не зациклиться, если кусок не грузится по другой причине.
window.addEventListener('vite:preloadError', (event) => {
  try {
    if (sessionStorage.getItem('reloaded-for-new-build')) return
    sessionStorage.setItem('reloaded-for-new-build', '1')
  } catch { return }
  event.preventDefault()
  window.location.reload()
})

// Скрипт запустился — сразу, пока человек не закрыл приложение на загрузке (analytics/appEvents.ts).
appEvents.opened()

// ?alphabet-lab=… — стенд сцен алфавита для проверки вёрстки (e2e/alphabet-fit.spec.ts); отдельный кусок бандла.
const AlphabetLab = React.lazy(() => import('./alphabet/lab/Lab'))
const lab = new URLSearchParams(window.location.search).has('alphabet-lab')
// ?intro-lab — стенд сцен «Знакомства» (intro/IntroLab.tsx).
const IntroLab = React.lazy(() => import('./intro/IntroLab'))
const introLab = new URLSearchParams(window.location.search).has('intro-lab')
// tralebot.com/pay — paying by a Russian card, a plain web page only (screens/PayScreen.tsx). Inside Telegram
// the app is drawn as usual: there Pro is sold for Stars only.
const PayScreen = React.lazy(() => import('./screens/PayScreen'))
const payPage = /^\/pay\/?$/.test(window.location.pathname) && !((window as any).Telegram?.WebApp?.initData)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {lab ? <React.Suspense fallback={null}><AlphabetLab /></React.Suspense>
      : introLab ? <React.Suspense fallback={null}><IntroLab /></React.Suspense>
      : payPage ? <React.Suspense fallback={null}><PayScreen /></React.Suspense>
      : <App />}
  </React.StrictMode>
)
