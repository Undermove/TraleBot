import { test, expect, type Page } from '@playwright/test'

// Акция «Подари грузинский»: баннер на главной → покупка подарка → экран «отправь»; получатель по ссылке →
// конверт с открыткой → «Начать первый урок». Сервер — заглушка через page.route.

const SHOTS = process.env.GIFT_SHOTS_DIR

const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [
    { id: 'alphabet-progressive', title: 'Алфавит', emoji: '', description: '33 буквы',
      lessons: [{ id: 1, title: 'Урок 1', short: 'L1', theory: { title: 'Урок 1', goal: 'g', blocks: [] } }] },
  ],
}

const progress = (xp: number) => ({ xp, streak: 0, lastPlayedAtUtc: null, completedLessons: xp ? { 'alphabet-progressive': [1] } : {},
  xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null })

const NOW = '2026-12-20T10:00:00Z'
const promo = {
  active: true, endsAtUtc: '2027-01-07T20:00:00Z', newYearUtc: '2026-12-31T20:00:00Z', canOpenAtNewYear: true,
  serverNowUtc: NOW, bonusDays: 30, maxWishLength: 140,
  plans: [{ id: 'HalfYear', title: 'Полгода', days: 180, stars: 549 }, { id: 'Year', title: 'Год', days: 365, stars: 999 }],
}

interface Calls { purchase: any[]; redeem: any[]; shared: string[] }

async function setup(page: Page, { me, query = '', redeem, reduced = false }: { me: any; query?: string; redeem?: any; reduced?: boolean }): Promise<Calls> {
  const calls: Calls = { purchase: [], redeem: [], shared: [] }
  // Настоящий telegram-web-app.js подменил бы заглушку window.Telegram (окно оплаты, «переслать»).
  await page.route('https://telegram.org/**', (route) => route.abort())
  if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.exposeFunction('__shared', (url: string) => { calls.shared.push(url) })
  await page.addInitScript(() => {
    ;(window as any).Telegram = { WebApp: {
      initData: 'user=%7B%22id%22%3A123456%2C%22first_name%22%3A%22%D0%90%D0%BD%D1%8F%22%7D',
      initDataUnsafe: {},
      BackButton: { show: () => {}, hide: () => {}, onClick: () => {}, offClick: () => {} },
      MainButton: { show: () => {}, hide: () => {} },
      HapticFeedback: { impactOccurred: () => {}, notificationOccurred: () => {}, selectionChanged: () => {} },
      openTelegramLink: (url: string) => (window as any).__shared(url),
      // Окно оплаты звёздами: сразу «оплачено».
      openInvoice: (_url: string, cb: (s: string) => void) => setTimeout(() => cb('paid'), 50),
      onEvent: () => {}, offEvent: () => {},
    } }
  })
  let paidGift: any = null
  await page.route('**/api/miniapp/**', (route) => {
    const url = new URL(route.request().url())
    const path = url.pathname.replace('/api/miniapp/', '')
    switch (path) {
      case 'content': return route.fulfill({ json: catalog })
      case 'me': return route.fulfill({ json: me })
      case 'gifts/promo': return route.fulfill({ json: promo })
      case 'gifts/purchase': {
        calls.purchase.push(route.request().postDataJSON())
        paidGift = { id: 'g-1', code: 'AB3K9MZQ', link: 'https://t.me/trale_bot?start=gift_AB3K9MZQ', plan: 'Year', title: 'Год', days: 365,
          wish: 'С Новым годом!', opensAtUtc: '2026-12-31T20:00:00Z', paidAtUtc: NOW, redeemed: false }
        return route.fulfill({ json: { ok: true, invoiceLink: 'https://t.me/$invoice', giftId: 'g-1' } })
      }
      case 'gifts/mine': return route.fulfill({ json: { shareText: 'Тебе подарили грузинский! გილოცავთ ახალ წელს! (гилоцавт ахал целс!)', gifts: paidGift ? [paidGift] : [] } })
      case 'gifts/redeem': calls.redeem.push(route.request().postDataJSON()); return route.fulfill({ json: redeem })
      case 'plans': return route.fulfill({ json: { plans: [], giftPromoEndsAtUtc: promo.endsAtUtc, serverNowUtc: NOW } })
      case 'activity-days': return route.fulfill({ json: { dates: [] } })
      // Остальное приложению сейчас не нужно: «нет такого» — как у сервера без данных.
      default: return route.fulfill({ status: 404, json: {} })
    }
  })
  await page.goto(`/?playwright=1${query}`)
  return calls
}

const proMe = { authenticated: true, isPro: true, isTrialActive: false, hasAccess: true, level: 'intermediate', vocabularyCount: 3, progress: progress(20) }
const newcomerMe = { authenticated: true, isPro: false, isTrialActive: true, trialDaysLeft: 30, hasAccess: true, level: null, vocabularyCount: 0, progress: progress(0) }

const redeemed = {
  status: 'redeemed', serverNowUtc: NOW, accessUntilUtc: '2027-12-20T10:00:00Z',
  gift: { fromName: 'Аня', plan: 'Year', title: 'Год', days: 365, wish: 'С Новым годом! Летом проверим твой грузинский в Тбилиси.', opensAtUtc: null, link: null },
}

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

test('home banner → gift purchase → share screen', async ({ page }) => {
  // Часы сервера — 20 декабря; отсчёт считаем от них, а не от часов машины.
  await page.clock.setFixedTime(new Date(NOW))
  const calls = await setup(page, { me: proMe })

  const banner = page.getByTestId('gift-banner-home')
  await expect(banner).toBeVisible()
  await expect(banner).toContainText('Подари грузинский к Новому году')
  await expect(banner).toContainText('до 7 января')
  await expect(page.getByTestId('gift-banner-left')).toHaveText('18 д 10 ч')
  await shot(page, '01-home-banner')
  await banner.click()

  await expect(page.getByTestId('gift-deadline')).toContainText('До 7 января')
  await page.getByTestId('gift-plan-Year').click()
  await page.getByTestId('gift-wish').fill('С Новым годом!')
  await page.getByTestId('gift-newyear').click()
  await expect(page.getByTestId('gift-buy')).toHaveText('Подарить за 999 ⭐')
  await shot(page, '02-gift-form')
  await page.getByTestId('gift-buy').click()

  await expect(page.getByTestId('gift-ready')).toBeVisible({ timeout: 10_000 })
  expect(calls.purchase[0]).toEqual({ plan: 'Year', wish: 'С Новым годом!', openAtNewYear: true })
  await expect(page.getByTestId('gift-link')).toHaveText('https://t.me/trale_bot?start=gift_AB3K9MZQ')
  await shot(page, '03-gift-ready')
  await page.getByTestId('gift-share').click()
  await expect.poll(() => calls.shared.length).toBe(1)
  const shared = new URL(calls.shared[0])
  expect(shared.searchParams.get('url')).toBe('https://t.me/trale_bot?start=gift_AB3K9MZQ')
  expect(shared.searchParams.get('text')).toBe('Тебе подарили грузинский! გილოცავთ ახალ წელს! (гилоцавт ахал целс!)')
})

test('broadcast button ?screen=gift opens the purchase', async ({ page }) => {
  await setup(page, { me: proMe, query: '&screen=gift' })
  await expect(page.getByTestId('gift-buy')).toBeVisible()
})

test('receiver: envelope → card → «Начать первый урок» leads a newcomer to the first step', async ({ page }) => {
  const calls = await setup(page, { me: newcomerMe, query: '&screen=gift-open&code=ab3k9mzq', redeem: redeemed })

  await expect(page.getByTestId('gift-stage')).toBeVisible()
  expect(calls.redeem[0]).toEqual({ code: 'AB3K9MZQ' })
  await expect(page.getByTestId('gift-hint')).toHaveClass(/(^|\s)in(\s|$)/, { timeout: 5000 })
  await shot(page, '04-envelope')
  await page.getByTestId('gift-tap').click()
  await page.waitForTimeout(1300)
  await shot(page, '05-card-coming-out')
  await page.waitForTimeout(1600)
  await shot(page, '06-popup-open')
  await expect(page.getByTestId('gift-sheet')).toHaveClass(/(^|\s)in(\s|$)/, { timeout: 8000 })
  await page.waitForTimeout(900)
  await expect(page.getByTestId('gift-sheet')).toContainText('Аня дарит тебе')
  await expect(page.getByTestId('gift-sheet')).toContainText('Год грузинского')
  await expect(page.getByTestId('gift-wish-text')).toHaveText('С Новым годом! Летом проверим твой грузинский в Тбилиси.')
  await expect(page.getByTestId('gift-sheet')).toContainText('Pro открыт на 12 месяцев')
  await shot(page, '07-gift-sheet')

  await page.getByTestId('gift-start').click()
  await expect(page.getByTestId('gift-stage')).toBeHidden()
  // Новичок без уровня попадает в обычное знакомство, как после /start.
  await expect(page.getByText('Бомбора', { exact: false }).first()).toBeVisible()
  await shot(page, '08-after-start')
})

test('receiver with reduced motion sees the opened card at once', async ({ page }) => {
  await setup(page, { me: proMe, query: '&screen=gift-open&code=AB3K9MZQ', redeem: redeemed, reduced: true })
  await expect(page.getByTestId('gift-sheet')).toHaveClass(/(^|\s)in(\s|$)/)
  await expect(page.getByTestId('gift-start')).toBeVisible()
  await shot(page, '09-reduced-motion')
})

test('a gift set for New Year shows a sealed envelope with a countdown', async ({ page }) => {
  await page.clock.setFixedTime(new Date(NOW))
  await setup(page, { me: proMe, query: '&screen=gift-open&code=AB3K9MZQ', redeem: {
    status: 'not-yet', serverNowUtc: NOW, accessUntilUtc: null,
    gift: { fromName: 'Аня', plan: 'Year', title: 'Год', days: 365, wish: null, opensAtUtc: '2026-12-31T20:00:00Z', link: null },
  } })
  await expect(page.getByTestId('gift-teaser')).toContainText('Подарок откроется в полночь 31 декабря')
  await expect(page.getByTestId('gift-teaser-countdown')).toContainText('11')
  await shot(page, '10-teaser')
})

test('a used or unknown code gets a friendly message', async ({ page }) => {
  await setup(page, { me: proMe, query: '&screen=gift-open&code=ZZZZ', redeem: { status: 'used', gift: null, accessUntilUtc: null, serverNowUtc: NOW } })
  await expect(page.getByTestId('gift-plain')).toContainText('Этот подарок уже открыли')
})
