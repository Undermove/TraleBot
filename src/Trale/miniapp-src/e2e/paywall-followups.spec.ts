import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'fs'
import { resolve } from 'path'

// После «Что смутило?» ответ ведёт дальше: «Дорого» — разовая скидка 30% на 48 часов с отсчётом и зачёркнутыми ценами,
// «Непонятно, что я получу» — что даёт Pro и «Задать вопрос» (экран «Написать автору»), «Пока не нужно» —
// «Когда Pro станет нужен?». Каждый экран — на телефоне 390×700 и на маленьком 320×600, без прокрутки.
// API подменяется. PAYWALL_SHOTS=<папка> — сохранить снимки экранов.

const shotsDir = process.env.PAYWALL_SHOTS
async function shot(page: Page, name: string) {
  if (!shotsDir) return
  mkdirSync(shotsDir, { recursive: true })
  await page.waitForTimeout(450) // шторка выезжает
  const { width, height } = page.viewportSize()!
  await page.screenshot({ path: resolve(shotsDir, `${width}x${height}-${name}.png`) })
}

const me = {
  authenticated: true, telegramId: 123456, isPro: false, isTrialActive: false, trialDaysLeft: 0, hasAccess: false,
  isOwner: false, level: 'intermediate', vocabularyCount: 12, notificationsEnabled: true,
  progress: {
    xp: 200, streak: 2, lastPlayedAtUtc: null, completedLessons: { 'alphabet-progressive': [1] },
    xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null,
  },
}
const lesson = { id: 1, title: 'L1', short: 'L1', theory: { title: 'L1', goal: 'g', blocks: [] } }
const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [
    { id: 'alphabet-progressive', title: 'Алфавит', emoji: '', description: 'Грузинский алфавит', lessons: [lesson] },
    { id: 'adjectives', title: 'Падежи', emoji: '', description: 'Падежи грузинского', lessons: [lesson] },
  ],
}

const PLANS: [string, string, number, number][] = [
  ['Month', '1 месяц', 149, 30], ['Quarter', '3 месяца', 349, 90], ['HalfYear', '6 месяцев', 649, 180], ['Year', '1 год', 1199, 365],
]
const discounted = (stars: number) => Math.round(stars * 0.7)
function plans(discountEndsAtUtc: string | null) {
  return {
    plans: PLANS.map(([id, title, stars, days]) => ({
      id, payloadId: `Stars_Pro_${id}`, title, description: title, durationDays: days,
      stars: discountEndsAtUtc ? discounted(stars) : stars, regularStars: stars, fullStars: stars,
    })),
    pricesRiseAtUtc: null, keepsOldPrices: false, offerEndsAtUtc: null,
    discountEndsAtUtc, discountPercent: 30,
  }
}

interface Calls { answers: any[]; claims: number; messages: any[]; events: any[] }

async function setup(page: Page, followUp: object | null): Promise<Calls> {
  const calls: Calls = { answers: [], claims: 0, messages: [], events: [] }
  await page.addInitScript(() => {
    ;(window as any).Telegram = {
      WebApp: {
        initData: 'user=%7B%22id%22%3A123456%7D', initDataUnsafe: { user: { id: 123456 } },
        BackButton: { show: () => {}, hide: () => {}, onClick: () => {}, offClick: () => {} },
        MainButton: { show: () => {}, hide: () => {} },
        HapticFeedback: { impactOccurred: () => {}, notificationOccurred: () => {} },
        openTelegramLink: () => {}, onEvent: () => {}, offEvent: () => {},
      },
    }
    ;(window as any).__appEventsOn = true
    try { localStorage.clear() } catch {}
  })
  const endsAt = new Date(Date.now() + 48 * 3600_000 - 5_000).toISOString()
  let discount: string | null = null
  const json = (body: object) => (route: any) => route.fulfill({ json: body })
  await page.route('**/api/miniapp/content', json(catalog))
  await page.route('**/api/miniapp/me', json(me))
  await page.route('**/api/miniapp/activity-days*', json({ dates: [] }))
  await page.route('**/api/miniapp/plans', (route) => route.fulfill({ json: plans(discount) }))
  await page.route('**/api/miniapp/feedback/thread', json({ items: [] }))
  await page.route('**/api/miniapp/feedback/paywall-question', (route) =>
    route.fulfill({ json: route.request().method() === 'GET' ? { due: true } : { show: true, id: '7b0e3f0a-0000-4000-8000-000000000001' } }))
  await page.route('**/api/miniapp/feedback/paywall-answer', (route) => {
    calls.answers.push(route.request().postDataJSON())
    const f: any = followUp
    if (f?.kind === 'discount') { discount = endsAt; f.endsAtUtc = endsAt }
    // The second question («Когда Pro станет нужен?») is the last step — nothing follows it.
    return route.fulfill({ json: { ok: true, followUp: calls.answers.length > 1 ? null : f } })
  })
  await page.route('**/api/miniapp/feedback/paywall-discount', (route) => {
    calls.claims += 1
    discount = endsAt
    return route.fulfill({ json: { ok: true, endsAtUtc: endsAt } })
  })
  await page.route('**/api/miniapp/feedback', (route) => {
    calls.messages.push(route.request().postDataJSON())
    return route.fulfill({ json: { ok: true } })
  })
  await page.route('**/api/miniapp/app-events', (route) => {
    calls.events.push(...(route.request().postDataJSON().events ?? []))
    return route.fulfill({ json: { ok: true } })
  })
  return calls
}

async function answer(page: Page, option: string) {
  await page.goto('/?playwright=1&coursemap=0')
  await page.getByTestId('home-tab-course').click()
  await page.getByTestId('module-tile-adjectives').click()
  await expect(page.getByRole('dialog', { name: 'Про-доступ' }).getByText('1 месяц')).toBeVisible()
  await page.getByRole('button', { name: 'Нет, пока нет' }).click()
  await expect(page.getByTestId('paywall-question')).toBeVisible()
  await page.getByRole('radio', { name: option }).click()
  await page.getByRole('button', { name: 'Отправить' }).click()
}

/** Шторка целиком на экране и не прокручивается. */
async function fitsWithoutScroll(page: Page) {
  const dialog = page.getByRole('dialog')
  await page.waitForTimeout(400)
  const box = (await dialog.boundingBox())!
  expect(box.y).toBeGreaterThanOrEqual(0)
  const { scrollHeight, clientHeight } = await dialog.evaluate((el) => ({ scrollHeight: el.scrollHeight, clientHeight: el.clientHeight }))
  expect(scrollHeight).toBeLessThanOrEqual(clientHeight + 1)
}

async function tapTargets(page: Page) {
  for (const b of await page.getByRole('dialog').getByRole('button').all()) {
    expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  }
}

for (const viewport of [{ width: 390, height: 700 }, { width: 320, height: 600 }]) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport })

    test('«Дорого» → −30% for 48 hours with a countdown, then the plans at the discounted price, crossed-out full price', async ({ page }) => {
      const calls = await setup(page, { kind: 'discount', percent: 30 })
      await answer(page, 'Дорого')

      const offer = page.getByTestId('paywall-discount-offer')
      await expect(offer).toBeVisible()
      await expect(offer).toContainText('Минус 30% — для тебя')
      await expect(offer).toContainText('48 часов')
      await expect(page.getByTestId('paywall-discount-countdown')).toHaveText(/^47:59:\d\d$/)
      await fitsWithoutScroll(page)
      await tapTargets(page)
      await shot(page, '1-discount-offer')

      await page.getByRole('button', { name: 'Выбрать тариф со скидкой' }).click()

      const paywall = page.getByRole('dialog', { name: 'Про-доступ' })
      await expect(paywall.getByTestId('paywall-discount')).toContainText(/Скидка 30% для тебя — ещё 47:59:\d\d/)
      await expect(paywall.getByTestId('paywall-full-price')).toHaveText(['149 ⭐', '349 ⭐', '649 ⭐', '1199 ⭐'])
      await expect(paywall.getByRole('button', { name: /Купить за 839 ⭐/ })).toBeVisible()
      await fitsWithoutScroll(page)
      await tapTargets(page)
      await shot(page, '2-paywall-with-discount')
      expect(calls.answers).toEqual([{ id: '7b0e3f0a-0000-4000-8000-000000000001', option: 'expensive', text: '' }])

      // Закрыли — вопрос второй раз не задаётся, шторка просто закрывается.
      await page.getByRole('button', { name: 'Нет, пока нет' }).click()
      await expect(page.getByRole('dialog')).toBeHidden()

      // Открыли снова в окне скидки — она на месте, с отсчётом.
      await page.getByTestId('module-tile-adjectives').click()
      await expect(page.getByTestId('paywall-discount')).toBeVisible()
      await expect(page.getByTestId('paywall-full-price').first()).toHaveText('149 ⭐')
    })

    test('«Непонятно, что я получу» → what Pro gives in three lines and «Задать вопрос» into «Написать автору»', async ({ page }) => {
      const calls = await setup(page, { kind: 'unclear' })
      await answer(page, 'Непонятно, что я получу')

      const sheet = page.getByTestId('paywall-unclear')
      await expect(sheet).toBeVisible()
      await expect(sheet.getByRole('listitem')).toHaveText([
        /Вся грамматика — местоимения, падежи, глаголы/,
        /Лексика по темам — кафе, такси, врач и ещё/,
        /Мой словарь без ограничений/,
      ])
      await fitsWithoutScroll(page)
      await tapTargets(page)
      await shot(page, '3-unclear')

      await page.getByRole('button', { name: 'Задать вопрос' }).click()

      await expect(page.getByTestId('feedback-screen')).toBeVisible()
      await expect(page.getByTestId('feedback-screen')).toContainText('Что осталось непонятным про Pro?')
      await page.getByLabel('Твоё сообщение').fill('А аорист входит в Pro?')
      await shot(page, '4-question')
      await page.getByRole('button', { name: 'Отправить' }).click()
      await expect(page.getByTestId('feedback-sent')).toBeVisible()
      expect(calls.messages).toEqual([{ text: 'А аорист входит в Pro?', campaign: null }])

      await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
      await expect.poll(() => calls.events.filter((e) => e.event === 'paywall_followup').map((e) => e.target))
        .toEqual(['unclear_shown', 'question_sent'])
    })

    test('«Пока не нужно» → «Когда Pro станет нужен?», the reason goes to the same question', async ({ page }) => {
      const calls = await setup(page, { kind: 'ask' })
      await answer(page, 'Пока не нужно')

      const ask = page.getByTestId('paywall-ask')
      await expect(ask).toBeVisible()
      await expect(ask).toContainText('Когда Pro станет нужен?')
      await expect(ask).not.toContainText('Напомнить')
      await fitsWithoutScroll(page)
      await tapTargets(page)
      await shot(page, '5-ask')

      await page.getByRole('radio', { name: 'Нет нужных мне тем' }).click()
      await page.getByRole('textbox', { name: 'Своими словами' }).fill('хочу про рынок')
      await page.getByRole('button', { name: 'Отправить' }).click()

      await expect(page.getByTestId('paywall-ask-thanks')).toBeVisible()
      await shot(page, '6-ask-thanks')
      await expect(page.getByRole('dialog')).toBeHidden()
      expect(calls.answers.map((a) => a.option)).toEqual(['not_now', 'not_now_topics'])
      expect(calls.answers[1].text).toBe('хочу про рынок')
      expect(calls.answers[1].id).toBe(calls.answers[0].id)
    })

    test('«Закрыть» leaves the first answer as it is', async ({ page }) => {
      const calls = await setup(page, { kind: 'ask' })
      await answer(page, 'Пока не нужно')
      await page.getByTestId('paywall-ask').getByRole('button', { name: 'Закрыть' }).click()
      await expect(page.getByRole('dialog')).toBeHidden()
      expect(calls.answers.map((a) => a.option)).toEqual(['not_now'])
    })
  })
}

test('the reminder button opens the paywall and is counted as opened', async ({ page }) => {
  const calls = await setup(page, null)
  await page.goto('/?paywall=1&src=push_paywall_reminder&playwright=1&coursemap=0')
  await expect(page.getByRole('dialog', { name: 'Про-доступ' }).getByText('1 месяц')).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  await expect.poll(() => calls.events.some((e) => e.event === 'paywall_followup' && e.target === 'reminder_opened')).toBe(true)
})

test('the button of the «даю скидку» message turns the discount on and opens the plans with it', async ({ page }) => {
  const calls = await setup(page, null)
  await page.goto('/?paywall=1&src=push_paywall_discount&offer=discount&playwright=1&coursemap=0')
  const paywall = page.getByRole('dialog', { name: 'Про-доступ' })
  await expect(paywall.getByTestId('paywall-discount')).toContainText(/Скидка 30% для тебя — ещё 47:59:\d\d/)
  await expect(paywall.getByRole('button', { name: /Купить за 839 ⭐/ })).toBeVisible()
  expect(calls.claims).toBe(1)
  expect(new URL(page.url()).searchParams.get('offer')).toBeNull()
})

test('the last-call button opens the plans without asking for a second discount', async ({ page }) => {
  const calls = await setup(page, null)
  await page.goto('/?paywall=1&src=push_paywall_discount_last&playwright=1&coursemap=0')
  await expect(page.getByRole('dialog', { name: 'Про-доступ' }).getByText('1 месяц')).toBeVisible()
  expect(calls.claims).toBe(0)
})
