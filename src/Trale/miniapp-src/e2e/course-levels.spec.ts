import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

// «Курс» по уровням A1 → A2 → B1, внутри уровня ступени-умения («Читаю», «Знакомлюсь», «Город»…).
// Порядок фиксированный: пройденные «Числа» не уезжают вниз. На плитке — что человек получит.

const lesson = (id: number) => ({ id, title: `Урок ${id}`, short: `У${id}`, theory: { title: `Урок ${id}`, goal: 'g', blocks: [] } })
const mod = (id: string, title: string, n: number) => ({ id, title, emoji: '', description: '', lessons: Array.from({ length: n }, (_, i) => lesson(i + 1)) })
const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [
    mod('alphabet-progressive', 'Алфавит', 31), mod('numbers', 'Числа', 3), mod('intro', 'Знакомство', 33),
    mod('my-day', 'Мой день', 30), mod('pronouns', 'Местоимения', 6), mod('present-tense', 'Настоящее время', 7),
    mod('cases', 'Падежи', 10), mod('postpositions', 'Послелоги', 7), mod('adjectives', 'Прилагательные', 6),
    mod('cafe', 'В кафе', 7), mod('shopping', 'Магазин', 7), mod('taxi', 'Такси и город', 7),
    mod('doctor', 'У врача', 6), mod('emergency', 'SOS', 6),
    mod('verb-classes', 'Классы глаголов', 7), mod('version-vowels', 'Версионные гласные', 6), mod('preverbs', 'Приставки направления', 6),
    mod('imperfect', 'Имперфект', 6), mod('aorist', 'Аорист', 6), mod('future-tense', 'Будущее время', 5),
    mod('pronoun-declension', 'Склонение местоимений', 6), mod('conditionals', 'Условные предложения', 6),
    mod('imperative', 'Повелительное наклонение', 3), mod('verbs-of-movement', 'Глаголы движения', 12),
    mod('my-vocabulary', 'Мой словарь', 0),
  ]
}
let me: any
const baseMe = {
  authenticated: true, isPro: true, isTrialActive: false, trialDaysLeft: 0, hasAccess: true, level: 'beginner', vocabularyCount: 1,
  progress: {
    xp: 304, streak: 2, lastPlayedAtUtc: null, xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null,
    completedLessons: { 'alphabet-progressive': [1, 2, 3], numbers: [1, 2, 3], intro: [1] }
  }
}

test.beforeEach(() => { me = JSON.parse(JSON.stringify(baseMe)) })

async function setup(page: Page) {
  await page.addInitScript(() => {
    ;(window as any).Telegram = { WebApp: {
      initData: 'user=%7B%22id%22%3A123456%7D',
      BackButton: { show: () => {}, hide: () => {}, onClick: () => {}, offClick: () => {} },
      MainButton: { show: () => {}, hide: () => {} },
      HapticFeedback: { impactOccurred: () => {}, notificationOccurred: () => {} },
      openTelegramLink: () => {}, onEvent: () => {}, offEvent: () => {}
    } }
  })
  await page.route('https://telegram.org/**', r => r.fulfill({ body: '', contentType: 'text/javascript' }))
  await page.route('**/api/miniapp/content', r => r.fulfill({ json: catalog }))
  await page.route('**/api/miniapp/me', r => r.fulfill({ json: me }))
  await page.route('**/api/miniapp/activity-days*', r => r.fulfill({ json: { dates: [] } }))
  await page.route('**/api/miniapp/plans', r => r.fulfill({ json: { plans: [] } }))
  await page.route('**/api/miniapp/vocabulary', r => r.fulfill({ json: { items: [], verbs: [], starterItems: [] } }))
  await page.route('**/api/miniapp/daily-task', r => r.fulfill({ status: 404, json: {} }))
  await page.route('**/api/miniapp/app-events', r => r.fulfill({ status: 204 }))
}

async function shot(page: Page, name: string) {
  if (!process.env.COURSE_SHOTS) return
  const dir = resolve(process.env.COURSE_SHOTS)
  mkdirSync(dir, { recursive: true })
  // Курс длинный, полоса уровня прилипает — снимаем несколько экранов подряд.
  for (let i = 0; i < 5; i++) {
    await page.screenshot({ path: resolve(dir, `${name}-${i}.png`) })
    await page.mouse.move(195, 400)
    await page.mouse.wheel(0, 700)
    await page.waitForTimeout(900)
  }
  await page.evaluate(() => window.scrollTo(0, 0))
}

// Полоса уровня прилипает сверху — перед тапом ставим элемент в середину экрана, как сделал бы человек.
async function tap(page: Page, id: string) {
  const el = page.getByTestId(id)
  await el.evaluate((e) => e.scrollIntoView({ block: 'center' }))
  await el.click()
}

async function openCourse(page: Page) {
  await setup(page)
  await page.goto('/?playwright=1')
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('course-levels')).toBeVisible()
}

test('курс разбит на A1/A2/B1 и ступени, порядок фиксированный, на строке — что получишь', async ({ page }) => {
  await openCourse(page)
  for (const l of ['a1', 'a2', 'b1']) await expect(page.getByTestId(`level-${l}`)).toBeVisible()
  await expect(page.getByTestId('level-a1')).toContainText('Первые шаги')

  const order = await page.locator('[data-testid^="module-tile-"]').evaluateAll(els => els.map(e => e.getAttribute('data-testid')!.replace('module-tile-', '')))
  // A1: Читаю → Знакомлюсь → Мой день; пройденные «Числа» стоят на своём месте, сразу после «Знакомства».
  expect(order.slice(0, 6)).toEqual(['alphabet-progressive', 'intro', 'numbers', 'pronouns', 'my-day', 'present-tense'])
  expect(order).not.toContain('my-vocabulary')
  expect(new Set(order).size).toBe(order.length)
  expect(order.indexOf('taxi')).toBeGreaterThan(order.indexOf('present-tense'))
  expect(order.indexOf('imperfect')).toBeGreaterThan(order.indexOf('emergency'))

  await expect(page.getByTestId('step-Город')).toBeVisible()
  await expect(page.getByTestId('module-tile-aorist')).toContainText('Расскажешь, что сделал вчера')
  await expect(page.getByTestId('step-Моё мнение')).toContainText('скоро')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await shot(page, 'course')
})

test('тап по уровню — путь до A1; тап по ступени — чему учит и какой ранг даст', async ({ page }) => {
  await openCourse(page)
  await tap(page, 'level-a1')
  const sheet = page.getByTestId('course-sheet')
  await expect(sheet).toContainText('ещё')
  await expect(sheet).toContainText('до уровня A1')
  await expect(sheet.getByTestId('level-ladder')).toContainText('A1.1 · Читаю')
  await expect(sheet).toContainText('не сертификат')
  await page.getByTestId('course-sheet-veil').click({ position: { x: 10, y: 10 } })
  await expect(sheet).toHaveCount(0)

  await tap(page, 'step-Знакомлюсь')
  await expect(page.getByTestId('step-becomes')).toContainText('станешь A1.2 · Знакомлюсь')
  await expect(page.getByTestId('course-sheet')).toContainText('საიდან ხარ?')
  await tap(page, 'step-continue')
  await expect(page.getByTestId('course-levels')).toHaveCount(0)
})

test('пройденная ступень свёрнута, последняя ступень уровня обещает уровень', async ({ page }) => {
  me.progress.completedLessons = { 'alphabet-progressive': Array.from({ length: 31 }, (_, i) => i + 1), numbers: [1, 2, 3] }
  await openCourse(page)
  await expect(page.getByTestId('module-tile-alphabet-progressive')).toHaveCount(0)
  await expect(page.getByTestId('step-Читаю')).toContainText('✓ A1.1')
  await tap(page, 'step-Мой день')
  await expect(page.getByTestId('step-becomes')).toContainText('будет уровень A1')
})

test('ранг виден в профиле и на «Сегодня»; новый ранг — праздник один раз', async ({ page }) => {
  me.progress.completedLessons = { 'alphabet-progressive': Array.from({ length: 31 }, (_, i) => i + 1) }
  await page.addInitScript(() => { try { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('course_rank_seen', 'nothing-yet'); sessionStorage.setItem('seeded', '1') } } catch { /* */ } })
  await setup(page)
  await page.goto('/?playwright=1')
  await expect(page.getByTestId('rank-up')).toContainText('A1.1')
  if (process.env.COURSE_SHOTS) { await page.waitForTimeout(1700); await page.screenshot({ path: resolve(process.env.COURSE_SHOTS, 'rank-up.png') }) }
  await page.getByTestId('rank-up-next').click()
  await expect(page.getByTestId('rank-up')).toHaveCount(0)
  await expect(page.getByTestId('course-levels')).toBeVisible()
  await page.reload()
  await expect(page.getByTestId('rank-up')).toHaveCount(0)

  await page.getByTestId('home-tab-today').click()
  await expect(page.getByTestId('today-toward-rank')).toContainText('До A1.2 · Знакомлюсь')
  await expect(page.getByTestId('dashboard-suggestion')).toBeInViewport()
  await page.getByTestId('today-toward-rank').evaluate((e) => e.scrollIntoView({ block: 'center' }))
  if (process.env.COURSE_SHOTS) await page.screenshot({ path: resolve(process.env.COURSE_SHOTS, 'today.png') })
  await page.getByTestId('dashboard-profile').click()
  await expect(page.getByTestId('profile-rank')).toContainText('A1.1 · Читаю')
  await expect(page.getByTestId('profile-rank')).toContainText('Следующий ранг A1.2 · Знакомлюсь')
  if (process.env.COURSE_SHOTS) await page.screenshot({ path: resolve(process.env.COURSE_SHOTS, 'profile.png') })
  await page.getByTestId('profile-rank').click()
  await expect(page.getByTestId('course-levels')).toBeVisible()
})
