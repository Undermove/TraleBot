import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'fs'
import { dirname, resolve } from 'path'
import { fileURLToPath } from 'url'

// «Сегодня» целиком в окно мини-аппа на iPhone внутри Telegram: без прокрутки, ничего не уезжает под вкладки —
// во всех состояниях карточки, с баннером акции и без. TODAY_FIT_SHOTS=<папка> — снять скриншоты.

const here = dirname(fileURLToPath(import.meta.url))
const TODAY = JSON.parse(readFileSync(resolve(here, 'fixtures/daily/today.json'), 'utf8'))
const SHOTS = process.env.TODAY_FIT_SHOTS

const NOW = '2026-12-13T15:00:00Z'
const PROMO = {
  active: true, endsAtUtc: '2027-01-07T20:00:00Z', newYearUtc: '2026-12-31T20:00:00Z', canOpenAtNewYear: true,
  serverNowUtc: NOW, bonusDays: 30, maxWishLength: 140,
  plans: [{ id: 'HalfYear', title: 'Полгода', days: 180, stars: 549 }, { id: 'Year', title: 'Год', days: 365, stars: 999 }],
}

function gift({ ready = false, opened = false, ready1 = false, opened1 = false } = {}) {
  return {
    day: TODAY.day, streak: 18, odds: [0.565, 0.292, 0.115, 0.028], guaranteedIn: 4, freezes: 1, boostToday: false,
    burnsAtUtc: new Date(Date.now() + 6 * 3600_000).toISOString(), invite: { link: 'https://t.me/TraleBot?start=ref_1', friendDays: 60, myDays: 7 },
    boxes: [
      { box: 0, ready, opened, rarity: opened ? 1 : null, prize: opened ? 'freeze' : null, days: null },
      { box: 1, ready: ready1, opened: opened1, rarity: opened1 ? 1 : null, prize: opened1 ? 'freeze' : null, days: null },
    ],
  }
}

const DONE = { ...TODAY, done: true, offerTaken: true, result: { errors: 0, xpEarned: 20, streak: 18 }, offer: TODAY.next }

interface State { name: string; task: any; gift: any; promo: boolean }
const STATES: State[] = [
  { name: 'before', task: TODAY, gift: gift(), promo: true },
  { name: 'ready', task: DONE, gift: gift({ ready: true }), promo: true },
  { name: 'done', task: DONE, gift: gift({ ready: true, opened: true, ready1: true, opened1: true }), promo: true },
  { name: 'more', task: { ...DONE, offer: null }, gift: gift({ ready: true, opened: true }), promo: true },
  { name: 'nogift', task: TODAY, gift: null, promo: true },
  { name: 'lesson-only', task: null, gift: null, promo: true },
  { name: 'before-nopromo', task: TODAY, gift: gift(), promo: false },
  { name: 'done-nopromo', task: DONE, gift: gift({ ready: true, opened: true, ready1: true, opened1: true }), promo: false },
]

async function setup(page: Page, s: State) {
  await page.addInitScript(() => {
    localStorage.setItem('today-intro-v3', '1')
    ;(window as any).Telegram = { WebApp: {
      initData: 'user=%7B%22id%22%3A123456%7D', isVersionAtLeast: () => true,
      BackButton: { show() {}, hide() {}, onClick() {}, offClick() {} }, MainButton: { show() {}, hide() {} },
      HapticFeedback: { impactOccurred() {}, notificationOccurred() {}, selectionChanged() {} },
      openTelegramLink() {}, onEvent() {}, offEvent() {},
    } }
  })
  const catalog = {
    botUsername: 'TraleBot', miniAppEnabled: true,
    modules: [
      { id: 'alphabet-progressive', title: 'Алфавит', emoji: '', description: '', lessons: Array.from({ length: 31 }, (_, i) => ({ id: i + 1, title: `Буквы ${i + 1}`, short: '' })) },
      { id: 'intro', title: 'Знакомство', emoji: '', description: '', lessons: Array.from({ length: 33 }, (_, i) => ({ id: i + 1, title: `Знакомство ${i + 1}`, short: '' })) },
    ],
  }
  const progress = { xp: 43, streak: 18, lastPlayedAtUtc: null, completedLessons: { 'alphabet-progressive': Array.from({ length: 31 }, (_, i) => i + 1), intro: [1, 2, 3] },
    xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null }
  await page.route('https://telegram.org/**', r => r.fulfill({ body: '', contentType: 'text/javascript' }))
  await page.route('**/api/miniapp/**', (route) => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname).replace('/api/miniapp/', '')
    if (path === 'content') return route.fulfill({ json: catalog })
    if (path === 'me') return route.fulfill({ json: { authenticated: true, isPro: true, isTrialActive: false, trialDaysLeft: 0, hasAccess: true, level: 'beginner', vocabularyCount: 10, uiHintsSeen: [], progress } })
    if (path === 'daily-task') return s.task ? route.fulfill({ json: { ...s.task, dev: false } }) : route.fulfill({ status: 404, json: {} })
    if (path === 'daily-gift') return s.gift ? route.fulfill({ json: s.gift }) : route.fulfill({ status: 404, json: {} })
    if (path === 'gifts/promo') return route.fulfill({ json: s.promo ? PROMO : { ...PROMO, active: false } })
    if (path.startsWith('activity-days')) return route.fulfill({ json: { dates: [] } })
    if (path === 'vocabulary') return route.fulfill({ json: { items: [], verbs: [], starterItems: [] } })
    return route.fulfill({ status: 204 })
  })
}

const SIZES = [{ width: 390, height: 664 }, { width: 375, height: 600 }, { width: 390, height: 844 }]

for (const size of SIZES) {
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size })
    for (const s of STATES) {
      test(`«Сегодня» без прокрутки: ${s.name}`, async ({ page }) => {
        await page.clock.setFixedTime(new Date(NOW))
        await setup(page, s)
        await page.goto('/?playwright=1')
        await expect(page.getByTestId('dashboard-today')).toBeVisible()
        if (s.promo) await expect(page.getByTestId('gift-banner-home')).toBeVisible()
        await page.waitForTimeout(600)
        if (SHOTS) await page.screenshot({ path: `${SHOTS}/today-${s.name}-${size.width}x${size.height}.png` })
        const m = await page.evaluate(() => {
          const r = (id: string) => document.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect() ?? null
          const scrollers = [...document.querySelectorAll('*')].filter((e) => {
            const st = getComputedStyle(e)
            return /(auto|scroll)/.test(st.overflowY) && e.scrollHeight > e.clientHeight + 1
          }).map((e) => e.className.toString().slice(0, 60))
          return { docH: document.documentElement.scrollHeight, vh: window.innerHeight, scrollers,
            today: r('dashboard-today'), tabs: r('home-tabs'), say: r('today-say'), bombora: r('today-bombora'), rank: r('today-toward-rank') }
        })
        expect(m.docH).toBeLessThanOrEqual(m.vh)
        expect(m.scrollers).toEqual([])
        expect(m.today!.bottom).toBeLessThanOrEqual(m.tabs!.top)
        // реплика не наезжает на Бомбору
        expect(m.say!.bottom).toBeLessThanOrEqual(m.bombora!.top + 8)
        expect(m.rank).not.toBeNull()
      })
    }
  })
}
