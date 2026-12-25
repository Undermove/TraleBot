import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'fs'
import { dirname, resolve } from 'path'
import { fileURLToPath } from 'url'

// Подарок дня с редкостями (сервер — DailyGiftService): на главной коробка, таймер сгорания, что может выпасть
// и шансы от серии; одна кнопка «Забрать подарок» ведёт в занятие. Распаковка — три тапа, каждый может поднять
// редкость; потом приз и «что завтра»: неделя до гарантированного эпического и вторая коробка за ещё один раунд.
// GIFT_VIDEO=1 — записать видео.

const here = dirname(fileURLToPath(import.meta.url))
const TODAY = JSON.parse(readFileSync(resolve(here, 'fixtures/daily/today.json'), 'utf8'))

test.use({ viewport: { width: 375, height: 667 }, ...(process.env.GIFT_VIDEO ? { video: { mode: 'on' as const, size: { width: 375, height: 667 } }, launchOptions: { slowMo: 350 } } : {}) })

async function setup(page: Page, { task = TODAY as any, progressPatch = {} as any, gift = GIFT() as any, prize = { rarity: 2, prize: 'boost', days: null as number | null } } = {}) {
  const calls: string[] = []
  await page.addInitScript(() => {
    const handlers: Record<string, (() => void)[]> = {}
    const accel = { x: 0, y: 0, z: 9.8, started: false, start() { this.started = true }, stop() { this.started = false } }
    const w = window as any
    w.__accel = accel
    w.__fire = (ev: string) => (handlers[ev] ?? []).forEach(h => h())
    w.__haptics = [] as string[]
    w.Telegram = {
      WebApp: {
        initData: 'user=%7B%22id%22%3A123456%7D',
        isVersionAtLeast: () => true,
        Accelerometer: accel,
        DeviceOrientation: { start() {}, stop() {}, alpha: 0, beta: 0, gamma: 0 },
        BackButton: { show: () => {}, hide: () => {}, onClick: () => {}, offClick: () => {} },
        MainButton: { show: () => {}, hide: () => {} },
        HapticFeedback: {
          impactOccurred: (s: string) => w.__haptics.push(`impact:${s}`),
          notificationOccurred: (s: string) => w.__haptics.push(`note:${s}`),
          selectionChanged: () => w.__haptics.push('tick')
        },
        openTelegramLink: () => {},
        onEvent: (ev: string, h: () => void) => { (handlers[ev] ??= []).push(h) },
        offEvent: (ev: string, h: () => void) => { handlers[ev] = (handlers[ev] ?? []).filter(x => x !== h) }
      }
    }
  })
  const catalog = {
    botUsername: 'TraleBot', miniAppEnabled: true,
    modules: [
      { id: 'alphabet-progressive', title: 'Алфавит', emoji: '', description: '', lessons: [{ id: 1, title: 'Первые буквы', short: '' }] },
      { id: 'adjectives', title: 'Падежи', emoji: '', description: '', lessons: Array.from({ length: 10 }, (_, i) => ({ id: i + 1, title: `Урок ${i + 1}`, short: '' })) }
    ]
  }
  const progress = { ...{ xp: 2173, streak: 2, lastPlayedAtUtc: '2026-11-16T09:31:43Z', completedLessons: { 'alphabet-progressive': [1], adjectives: [1, 2, 3] }, xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null }, ...progressPatch }
  await page.route('https://telegram.org/**', r => r.fulfill({ body: '', contentType: 'text/javascript' }))
  await page.route('**/api/miniapp/**', (route: any) => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname).replace('/api/miniapp/', '')
    if (path === 'content') return route.fulfill({ json: catalog })
    if (path === 'me') return route.fulfill({ json: { authenticated: true, isPro: true, isTrialActive: false, trialDaysLeft: 0, hasAccess: true, level: 'beginner', vocabularyCount: 10, uiHintsSeen: [], progress } })
    if (path === 'daily-task') return task ? route.fulfill({ json: { ...task, dev: false } }) : route.fulfill({ status: 404, json: {} })
    if (path === 'daily-gift') return route.fulfill({ json: gift })
    if (path === 'daily-gift/open') {
      calls.push('open')
      const box = JSON.parse(route.request().postData() ?? '{}').box ?? 0
      gift = { ...gift, boxes: gift.boxes.map((b: any) => b.box === box ? { ...b, opened: true, ...prize } : b) }
      return route.fulfill({ json: { gift, box: gift.boxes.find((b: any) => b.box === box) } })
    }
    if (path === 'daily-task/extra') { calls.push('extra'); return route.fulfill({ json: { extra: null } }) }
    if (path.startsWith('activity-days')) return route.fulfill({ json: { dates: [] } })
    if (path === 'vocabulary') return route.fulfill({ json: { items: [], verbs: [], starterItems: [] } })
    return route.fulfill({ status: 204 })
  })
  return calls
}


function GIFT({ ready = false, opened = false, ready1 = false, streak = 3, guaranteedIn = 4 } = {}) {
  return {
    day: '2026-11-20', streak, odds: [0.565, 0.292, 0.115, 0.028], guaranteedIn, freezes: 1, boostToday: false,
    burnsAtUtc: new Date(Date.now() + 6 * 3600_000).toISOString(), invite: { link: 'https://t.me/TraleBot?start=ref_123456', friendDays: 60, myDays: 7 },
    boxes: [
      { box: 0, ready, opened, rarity: opened ? 1 : null, prize: opened ? 'freeze' : null, days: null },
      { box: 1, ready: ready1, opened: false, rarity: null, prize: null, days: null }
    ]
  }
}
const DONE = { ...TODAY, done: true, offerTaken: true, result: { errors: 0, xpEarned: 20, streak: 3 }, offer: null }
const haptics = (page: Page) => page.evaluate(() => (window as any).__haptics as string[])

test('до занятия: подарок на замке, Бомбора зовёт в задание; ни таймера, ни «недельного»', async ({ page }) => {
  await setup(page)
  await page.goto('/?playwright=1')
  await expect(page.getByTestId('gift-button')).toHaveAttribute('data-gift', 'locked')
  await expect(page.getByTestId('gift-lock')).toBeVisible()
  await expect(page.getByTestId('today-say')).toHaveText('Пройди задание дня и получи подарок!')
  await expect(page.getByTestId('gift-timer')).toHaveCount(0)
  await expect(page.getByTestId('gift-strip')).toHaveCount(0)
  const sizes = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, vh: window.innerHeight }))
  expect(sizes.h).toBeLessThanOrEqual(sizes.vh)
})

test('тап по подарку: он вылетает в центр, замок трясётся, волна — и экран задания', async ({ page }) => {
  await setup(page)
  await page.goto('/?playwright=1')
  await page.getByTestId('gift-button').click()
  const warp = page.getByTestId('gift-warp')
  await expect(warp).toBeVisible()
  await expect(warp).toContainText('Ключ лежит в задании дня!')
  await expect(page.getByTestId('daily-steps')).toBeVisible()
  await expect(page.getByTestId('daily-intro')).toHaveCount(0)
  await expect(page.getByTestId('gift-iris')).toHaveCount(0, { timeout: 2000 })
  const h = await haptics(page)
  expect(h).toContain('impact:rigid')
  expect(h).toContain('impact:heavy')
})

test('распаковка: на тапах подарок превращается в сундук получше (без надписей), приз, потом неделя и вторая коробка за раунд', async ({ page }) => {
  const calls = await setup(page, { task: DONE, gift: GIFT({ ready: true }) })
  await page.goto('/?playwright=1')
  await expect(page.getByTestId('gift-button')).toHaveAttribute('data-gift', 'ready')
  await page.getByTestId('dashboard-gift-cta').getByRole('button').click()
  const reveal = page.getByTestId('gift-reveal')
  const level = page.getByTestId('gift-reveal').getByTestId('lootbox')
  await expect(level).toHaveAttribute('data-level', '0')
  await expect(page.getByTestId('gift-rarity')).toHaveCount(0)
  await expect(page.getByTestId('gift-title')).toHaveText('Тапай по подарку!')
  await expect.poll(() => calls.includes('open')).toBe(true)

  const box = page.getByTestId('gift-reveal-box')
  await box.click()
  await expect(level).toHaveAttribute('data-level', '1')
  await expect(page.getByTestId('gift-reveal').getByTestId('chest3d')).toHaveAttribute('data-model', 'wood')
  await expect(page.getByTestId('gift-title')).toHaveText('Ого, сундучок!')
  await box.click()
  await expect(level).toHaveAttribute('data-level', '2')
  await expect(page.getByTestId('gift-reveal').getByTestId('chest3d')).toHaveAttribute('data-model', 'ruby')
  await expect(page.getByTestId('gift-title')).toHaveText('Ещё лучше!')
  await expect(reveal).toHaveAttribute('data-rarity', '2')
  await box.click()
  await expect(page.getByTestId('gift-prize')).toHaveAttribute('data-prize', 'boost')
  await expect(page.getByTestId('gift-prize')).toContainText('×2 опыта на завтра')
  expect(await haptics(page)).toContain('note:success')

  await page.getByTestId('gift-reveal-close').click()
  await expect(page.getByTestId('gift-week-line')).toHaveText('Ещё 4 дня, и тебе точно выпадет сундук!')
  await expect(page.getByTestId('gift-week').locator('span')).toHaveCount(7)
  await expect(page.getByTestId('gift-second-title')).toHaveText('Пройди новое и получи второй подарок')
  await expect(page.getByTestId('gift-more')).toHaveText('Пройти урок')
  await page.getByTestId('gift-more').click()
  await expect(page.getByTestId('gift-reveal')).toHaveCount(0)
  expect(calls).not.toContain('extra')
})

test('без подъёма: обычный приз — чурчхела для Бомборы', async ({ page }) => {
  await setup(page, { task: DONE, gift: GIFT({ ready: true }), prize: { rarity: 0, prize: 'churchkhela', days: null } })
  await page.goto('/?playwright=1')
  await page.getByTestId('dashboard-gift-cta').getByRole('button').click()
  const box = page.getByTestId('gift-reveal-box')
  await page.waitForTimeout(300)
  await box.click()
  await expect(page.getByTestId('gift-title')).toHaveText('Тапни ещё!')
  await box.click()
  await box.click()
  await expect(page.getByTestId('gift-prize')).toContainText('Чурчхела для Бомборы')
  await expect(page.getByTestId('gift-reveal').getByTestId('lootbox')).toHaveAttribute('data-level', '0')
  // Еду не забирают, а угощают: Бомбора съедает её на глазах, потом — итог дня
  await expect(page.getByTestId('gift-reveal-close')).toHaveText('Угостить Бомбору')
  await page.getByTestId('gift-reveal-close').click()
  await expect(page.getByText('ჩურჩხელა')).toBeVisible()
  await expect(page.getByTestId('gift-week-line')).toBeVisible({ timeout: 6000 })
  await expect(page.getByText('ჩურჩხელა')).toHaveCount(0)
})

test('позови друга: обычная реферальная ссылка через «переслать», без одноразовых кодов', async ({ page }) => {
  await setup(page, { task: DONE, gift: GIFT({ ready: true }), prize: { rarity: 2, prize: 'friend', days: null } })
  await page.addInitScript(() => { (window as any).__links = [] })
  await page.goto('/?playwright=1')
  await page.evaluate(() => { (window as any).Telegram.WebApp.openTelegramLink = (u: string) => (window as any).__links.push(u) })
  await page.getByTestId('dashboard-gift-cta').getByRole('button').click()
  const box = page.getByTestId('gift-reveal-box')
  await page.waitForTimeout(300)
  for (let i = 0; i < 3; i++) await box.click()
  await expect(page.getByTestId('gift-prize')).toContainText('Позови друга')
  await expect(page.getByTestId('gift-prize')).toContainText('Друг получит 60 дней бесплатно, а ты неделю')
  await page.getByTestId('gift-friend-share').click()
  const links = await page.evaluate(() => (window as any).__links as string[])
  expect(decodeURIComponent(links[0])).toContain('start=ref_123456')
})

test('первый сундук: золотой, +3 дня бесплатно', async ({ page }) => {
  await setup(page, { task: DONE, gift: GIFT({ ready: true }), prize: { rarity: 3, prize: 'days', days: 3 } })
  await page.goto('/?playwright=1')
  await page.getByTestId('dashboard-gift-cta').getByRole('button').click()
  const box = page.getByTestId('gift-reveal-box')
  await page.waitForTimeout(300)
  for (let i = 0; i < 3; i++) await box.click()
  await expect(page.getByTestId('gift-reveal').getByTestId('chest3d')).toHaveAttribute('data-model', 'gold')
  await expect(page.getByTestId('gift-prize')).toHaveAttribute('data-prize', 'days')
  await expect(page.getByTestId('gift-prize')).toContainText('+3 дня бесплатно')
})

test('первая коробка открыта: на главной стоит открытым то, что выпало (сундучок), кнопка зовёт на урок за вторым подарком', async ({ page }) => {
  await setup(page, { task: DONE, gift: GIFT({ ready: true, opened: true }) })
  await page.goto('/?playwright=1')
  await expect(page.getByTestId('gift-button')).toHaveAttribute('data-gift', 'claimed')
  await expect(page.getByTestId('gift-button').getByTestId('chest3d')).toHaveAttribute('data-model', 'wood')
  await expect(page.getByTestId('today-say')).toHaveText('Пройди новое и получи второй подарок!')
  await expect(page.getByTestId('dashboard-gift-more')).toBeVisible()
})

test('урок пройден: второй подарок готов к открытию', async ({ page }) => {
  await setup(page, { task: { ...DONE, extras: 1 }, gift: GIFT({ ready: true, opened: true, ready1: true }) })
  await page.goto('/?playwright=1')
  await expect(page.getByTestId('gift-button')).toHaveAttribute('data-gift', 'ready')
  await expect(page.getByTestId('dashboard-gift-cta').getByRole('button')).toHaveText('Открыть второй подарок')
})

test('кнопка на главной зовёт в задание и говорит, что оно подобрано лично', async ({ page }) => {
  await setup(page)
  await page.goto('/?playwright=1')
  const cta = page.getByTestId('dashboard-suggestion').getByRole('button')
  await expect(cta).toContainText('Пройди задание дня')
  await expect(page.getByTestId('dashboard-gift-sub')).toHaveText('Подобрано специально для тебя · 2 мин')
})

test('новичок без задания дня: урок пройден — подарок открывается, после него на сегодня всё', async ({ page }) => {
  const g = GIFT({ ready1: true })
  await setup(page, { task: null as any, gift: g })
  await page.goto('/?playwright=1')
  await expect(page.getByTestId('gift-button')).toHaveAttribute('data-gift', 'ready')
  await expect(page.getByTestId('dashboard-gift-cta').getByRole('button')).toHaveText('Открыть подарок')
  await page.unrouteAll()
  await setup(page, { task: null as any, gift: { ...g, boxes: [g.boxes[0], { ...g.boxes[1], opened: true, rarity: 1, prize: 'freeze' }] } })
  await page.goto('/?playwright=1')
  await expect(page.getByTestId('gift-button')).toHaveAttribute('data-gift', 'claimed')
})

test('что нового: задания под уровень → ценные призы → каждый день; последняя кнопка ведёт в задание', async ({ page }) => {
  await setup(page, { gift: { ...GIFT(), canGetDays: true, firstGiftDays: 3 } })
  await page.goto('/?playwright=1&intro=1')
  const intro = page.getByTestId('today-intro')
  await expect(intro).toContainText('Теперь задания подбираются под твой уровень')
  await page.getByTestId('today-intro-next').click()
  await expect(intro).toContainText('Проходи задания каждый день и получай ценные призы')
  await expect(intro).toContainText('Бесплатные дни подписки')
  await expect(intro).toContainText('3 дня подписки бесплатно')
  await page.getByTestId('today-intro-next').click()
  await expect(intro).toContainText('На седьмой день подряд тебе точно выпадет сундук')
  const fits = await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)
  expect(fits).toBe(true)
  await page.getByTestId('today-intro-next').click()
  await expect(page.getByTestId('daily-steps')).toBeVisible()
  await page.goto('/?playwright=1&intro=1')
  await expect(page.getByTestId('gift-button')).toBeVisible()
  await expect(page.getByTestId('today-intro')).toHaveCount(0)
})

test('что нового: бессрочному доступу не обещаем бесплатные дни', async ({ page }) => {
  await setup(page, { gift: { ...GIFT(), canGetDays: false, firstGiftDays: 0 } })
  await page.goto('/?playwright=1&intro=1')
  await page.getByTestId('today-intro-next').click()
  const intro = page.getByTestId('today-intro')
  await expect(intro).toContainText('Подарки для друзей')
  await expect(intro).not.toContainText('подписки')
})

test('в занятии коробка ждёт в конце полоски', async ({ page }) => {
  await setup(page)
  await page.goto('/?playwright=1')
  await page.getByTestId('dashboard-suggestion').getByRole('button').click()
  await expect(page.getByTestId('daily-steps-gift')).toBeVisible()
})

// GIFT_SHOTS=<папка> — снять экраны флоу для показа (не тест).
test('скриншоты флоу', async ({ page }) => {
  test.skip(!process.env.GIFT_SHOTS, 'только по запросу')
  const dir = process.env.GIFT_SHOTS!
  const shot = (n: string) => page.screenshot({ path: `${dir}/${n}.png` })
  let calls = await setup(page)
  await page.goto('/?playwright=1')
  await page.waitForTimeout(900)
  await shot('1-home-locked')
  await page.getByTestId('dashboard-suggestion').getByRole('button').click()
  await page.waitForTimeout(600)
  await shot('2-lesson-gift-at-end')

  await page.unrouteAll()
  calls = await setup(page, { task: DONE, gift: GIFT({ ready: true }) })
  await page.goto('/?playwright=1')
  await page.waitForTimeout(900)
  await shot('3-home-ready')
  await page.getByTestId('dashboard-gift-cta').getByRole('button').click()
  await page.waitForTimeout(450)
  await shot('4a-unlock')
  await page.waitForTimeout(800)
  await shot('4-unbox-start')
  const box = page.getByTestId('gift-reveal-box')
  await box.click(); await page.waitForTimeout(500)
  await shot('5-unbox-upgrade-rare')
  await box.click(); await page.waitForTimeout(500)
  await shot('6-unbox-upgrade-epic')
  await box.click(); await page.waitForTimeout(2200)
  await shot('7-prize')
  await page.getByTestId('gift-reveal-close').click(); await page.waitForTimeout(600)
  await shot('8-after-week')
  await page.getByTestId('gift-done').click(); await page.waitForTimeout(900)
  await shot('9-home-claimed')

  await page.unrouteAll()
  await setup(page, { task: DONE, gift: GIFT({ ready: true }), prize: { rarity: 3, prize: 'days', days: 3 } })
  await page.goto('/?playwright=1')
  await page.waitForTimeout(800)
  await page.getByTestId('dashboard-gift-cta').getByRole('button').click()
  await page.waitForTimeout(1200)
  for (let i = 0; i < 3; i++) { await page.getByTestId('gift-reveal-box').click(); await page.waitForTimeout(500) }
  await page.waitForTimeout(1800)
  await shot('10-prize-friend')
  void calls
})
