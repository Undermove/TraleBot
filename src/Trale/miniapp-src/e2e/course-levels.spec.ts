import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

// «Курс» по уровням A1 → A2 → B1 → B2, внутри уровня ступени-умения («Читаю», «Знакомлюсь», «Город»…).
// Порядок фиксированный: пройденные «Числа» не уезжают вниз. На плитке — что человек получит.

const lesson = (id: number) => ({ id, title: `Урок ${id}`, short: `У${id}`, theory: { title: `Урок ${id}`, goal: 'g', blocks: [] } })
const mod = (id: string, title: string, n: number) => ({ id, title, emoji: '', description: '', lessons: Array.from({ length: n }, (_, i) => lesson(i + 1)) })
const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [
    mod('alphabet-progressive', 'Алфавит', 31), mod('numbers', 'Числа', 3), mod('intro', 'Знакомство', 33),
    mod('my-day', 'Мой день', 30), mod('pronouns', 'Местоимения', 6), mod('present-tense', 'Настоящее время', 7),
    mod('city', 'По городу', 15), mod('city-food', 'Кафе и рынок', 15),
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

test('курс разбит на A1/A2/B1/B2 и ступени, порядок фиксированный, на строке — что получишь', async ({ page }) => {
  await openCourse(page)
  for (const l of ['a1', 'a2', 'b1', 'b2']) await expect(page.getByTestId(`level-${l}`)).toBeVisible()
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
  await expect(page.getByTestId('step-Читаю настоящее')).toBeVisible()
  await expect(page.getByTestId('step-Моё мнение')).toBeVisible()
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

test('пройденная ступень свёрнута; последняя ступень A1 обещает ранг A1.3 и рубеж, а уровня без экзамена — уровень', async ({ page }) => {
  me.progress.completedLessons = { 'alphabet-progressive': Array.from({ length: 31 }, (_, i) => i + 1), numbers: [1, 2, 3] }
  await openCourse(page)
  await expect(page.getByTestId('module-tile-alphabet-progressive')).toHaveCount(0)
  await expect(page.getByTestId('step-Читаю')).toContainText('✓ A1.1')
  await tap(page, 'step-Мой день')
  await expect(page.getByTestId('step-becomes')).toContainText('станешь A1.3 · Мой день, дальше рубеж A1')
  await expect(page.getByTestId('step-becomes')).not.toContainText('уровень A1')
  await page.getByTestId('course-sheet-veil').click({ position: { x: 10, y: 10 } })
  await tap(page, 'step-Планы и просьбы')
  // у A2 теперь свой рубеж — последняя ступень обещает его так же, как у A1
  await expect(page.getByTestId('step-becomes')).toContainText('станешь A2.3 · Планы и просьбы, дальше рубеж A2')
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

// ── Согласование с тем, что уже на проде: экзамен «Рубеж A1» и карта курса ──

const top = async (page: Page, id: string) => (await page.getByTestId(id).evaluate((e) => e.getBoundingClientRect().top + window.scrollY))

test('граница A1: «до A1» считает четыре модуля экзамена; «Местоимения» и «Настоящее время» открыты, но в счёт не идут', async ({ page }) => {
  // всё, что проверяет рубеж, пройдено уроками: Алфавит 31, Знакомство 33, Числа 3, Мой день 30
  const all = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
  me.progress.completedLessons = { 'alphabet-progressive': all(31), intro: all(33), numbers: all(3), 'my-day': all(30) }
  await openCourse(page)
  // уровень даёт только рубеж: уроками — «ступени пройдены — сдай рубеж»
  await expect(page.getByTestId('level-a1')).not.toContainText('уровень пройден')
  await expect(page.getByTestId('level-awaits-exam-A1')).toHaveText('ступени пройдены —сдай рубеж')
  for (const code of ['A1.1', 'A1.2', 'A1.3']) await expect(page.getByTestId(`step-done-${code}`)).toContainText('пройдено')
  // прежние модули ступеней на месте и открываются
  await expect(page.getByTestId('step-more-A1.2')).toHaveText('ещё по теме')
  await expect(page.getByTestId('module-tile-pronouns')).toContainText('0/6')
  // «Город» — уже A2 и следующая ступень
  expect(await top(page, 'step-Город')).toBeGreaterThan(await top(page, 'level-a2'))
  await expect(page.getByTestId('module-tile-city')).toContainText('Продолжить · урок 1')
  await tap(page, 'module-tile-pronouns')
  await expect(page.getByTestId('course-levels')).toHaveCount(0)
  await expect(page.getByTestId('lesson-btn-1')).toBeVisible()
})

test('у новичка «до A1» — 97 уроков четырёх модулей экзамена', async ({ page }) => {
  me.progress.completedLessons = {}
  await openCourse(page)
  await expect(page.getByTestId('level-a1')).toContainText('97 уроков')
  await tap(page, 'level-a1')
  const sheet = page.getByTestId('course-sheet')
  for (const t of ['Алфавит', 'Знакомство', 'Числа', 'Мой день']) await expect(sheet).toContainText(t)
  await expect(sheet).not.toContainText('Местоимения')
  await expect(sheet).not.toContainText('По городу')
})

test('карточка «Рубеж A1» стоит на границе A1 → A2 и открывает экзамен без условий', async ({ page }) => {
  me.progress.completedLessons = {}
  await setup(page)
  await page.route('**/api/miniapp/exam/a1', r => r.fulfill({ json: { dev: false, state: { code: 'A1', passedAtUtc: null, attemptsLeft: 2, attemptsPerDay: 2, nextAttemptAtUtc: '2026-12-11T00:00:00Z', mistakesAllowed: 4, tasks: 30, passXp: 200, last: null } } }))
  await page.goto('/?playwright=1')
  await page.getByTestId('home-tab-course').click()
  const card = page.getByTestId('exam-card-A1')
  await expect(card).toContainText('Рубеж A1')
  await expect(page.getByTestId('exam-card-A1-status')).toContainText('30 заданий')
  expect((await card.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  // ниже последней ступени A1 со всеми её модулями, выше полосы A2
  const y = await top(page, 'exam-card-A1')
  expect(y).toBeGreaterThan(await top(page, 'step-Мой день'))
  expect(y).toBeGreaterThan(await top(page, 'module-tile-present-tense'))
  expect(y).toBeLessThan(await top(page, 'level-a2'))
  // рубежей три: A1, A2 и B1 (у B2 экзамена пока нет)
  await expect(page.locator('button[data-testid^="exam-card-"]')).toHaveCount(3)
  await tap(page, 'exam-card-A1')
  await expect(page.getByTestId('course-levels')).toHaveCount(0)
  await expect(page.getByTestId('exam-start')).toBeVisible()
})

test('рубеж сдан: «по рубежу» один раз на уровень, уровень пройден, ранг в профиле A1; уроки по-прежнему открываются', async ({ page }) => {
  me.progress.completedLessons = { intro: [1] }
  me.progress.passedExams = { A1: '2026-12-09T10:00:00Z' }
  await openCourse(page)
  await expect(page.getByTestId('exam-card-A1-status')).toContainText('сдан')
  await expect(page.getByTestId('level-a1')).toContainText('уровень пройден')
  for (const id of ['alphabet-progressive', 'intro', 'numbers', 'my-day']) await expect(page.getByTestId(`module-by-exam-${id}`)).toBeVisible()
  await expect(page.getByTestId('course-levels').getByText(/по рубежу/)).toHaveCount(1)
  await expect(page.getByTestId('level-by-exam-A1')).toContainText('Пройдено по рубежу A1')
  await expect(page.locator('[data-testid^="module-by-exam-"]')).toHaveCount(4)
  await expect(page.getByTestId('step-Мой день')).toContainText('✓ A1.3')
  await expect(page.getByTestId('module-tile-city')).toContainText('Продолжить')
  await tap(page, 'module-tile-my-day')
  await expect(page.getByTestId('lesson-btn-1')).toBeVisible()

  await page.goto('/?playwright=1')
  await page.getByTestId('dashboard-profile').click()
  await expect(page.getByTestId('profile-rank')).toContainText('A1 · Первые шаги')
  await expect(page.getByTestId('profile-rank')).toContainText('Следующий ранг A2.1 · Город')
})

test('«Город»: «По городу» и «Кафе и рынок» первыми, прежние темы ниже; замков по порядку нет', async ({ page }) => {
  me.progress.completedLessons = {}
  await openCourse(page)
  const order = await page.locator('[data-testid^="module-tile-"]').evaluateAll(els => els.map(e => e.getAttribute('data-testid')!.replace('module-tile-', '')))
  const from = order.indexOf('city')
  expect(order.slice(from, from + 8)).toEqual(['city', 'city-food', 'taxi', 'cafe', 'shopping', 'postpositions', 'cases', 'adjectives'])
  expect(order[from - 1]).toBe('present-tense')
  await expect(page.getByTestId('step-Город')).toContainText('0/30')
  await expect(page.getByTestId('module-tile-city')).toContainText('Научишься спросить дорогу до банка')
  await expect(page.getByTestId('module-tile-city-food')).toContainText('заказать еду и попросить счёт')
  await shot(page, 'z-city-list')
  // ни одна строка модуля не выключена: всё открывается с нуля, без экзамена и без предыдущих ступеней
  expect(await page.locator('button[data-testid^="module-tile-"]:disabled, [data-testid^="module-tile-"][aria-disabled="true"]').count()).toBe(0)
  await tap(page, 'module-tile-city-food')
  await expect(page.getByTestId('module-skills')).toContainText('Ты научишься')
  await shot(page, 'z-city-food-header')
  await expect(page.getByTestId('module-part-1')).toContainText('Кафе')
  await page.goto('/?playwright=1&moduleId=conditionals')
  await expect(page.getByTestId('lesson-btn-1')).toBeVisible()
})

test('пройденная ступень: её модуль открывается из шторки ступени', async ({ page }) => {
  me.progress.completedLessons = { 'alphabet-progressive': Array.from({ length: 31 }, (_, i) => i + 1) }
  await openCourse(page)
  await tap(page, 'step-done-A1.1')
  await expect(page.getByTestId('sheet-module-alphabet-progressive').locator('svg')).toBeVisible()
  await page.getByTestId('sheet-module-alphabet-progressive').click()
  await expect(page.getByTestId('course-levels')).toHaveCount(0)
  await expect(page.getByTestId('lesson-btn-1')).toBeVisible()
})

// Правило владельца: раздел есть — и есть. Никаких «скоро», «строим», «в разработке», «готовится».
const NO_PROMISES = /скоро|строим|строит|в разработке|готовится|готовим/i

test('на экране уровней и в шторках нет «скоро» и других обещаний; ступень без модулей — без пометок', async ({ page }) => {
  me.progress.completedLessons = {}
  await openCourse(page)
  await expect(page.getByTestId('course-levels')).not.toContainText(NO_PROMISES)
  // «Читаю настоящее» и «Моё мнение» — ступени без модулей: заголовок без счёта и без строки-дубля названия
  await expect(page.getByTestId('step-Читаю настоящее')).toContainText('читать объявления и новости')
  await expect(page.getByTestId('step-Читаю настоящее')).not.toContainText('/')
  await expect(page.getByTestId('course-levels').getByText('Читаю настоящее', { exact: true })).toHaveCount(1)
  const empty = page.getByTestId('step-Моё мнение')
  await expect(empty).toContainText('спорить и соглашаться')
  await expect(empty).not.toContainText('/')
  await expect(page.getByTestId('course-levels').getByText('Моё мнение', { exact: true })).toHaveCount(1)
  // ступень без своих модулей показывает прежние как обычные
  await expect(page.getByTestId('step-Говорят, что…')).toContainText('0/6')
  await expect(page.getByTestId('module-tile-pronoun-declension')).toContainText('0/6')
  await expect(page.getByTestId('course-levels').getByText('Говорят, что…', { exact: true })).toHaveCount(1)
  for (const id of ['level-b2', 'step-Читаю настоящее', 'step-Моё мнение', 'step-Говорят, что…', 'step-Что было']) {
    await tap(page, id)
    await expect(page.getByTestId('course-sheet')).toBeVisible()
    await expect(page.getByTestId('course-sheet')).not.toContainText(NO_PROMISES)
    await page.getByTestId('course-sheet-veil').click({ position: { x: 10, y: 10 } })
    await expect(page.getByTestId('course-sheet')).toHaveCount(0)
  }
})

test('шторка ступени: свои модули отдельно от прежних, у каждой строки шеврон', async ({ page }) => {
  me.progress.completedLessons = {}
  await openCourse(page)
  await tap(page, 'step-Город')
  const own = page.getByTestId('sheet-modules-own'), more = page.getByTestId('sheet-modules-more')
  await expect(own).toContainText('Модули ступени')
  await expect(own.locator('button')).toHaveCount(2)
  await expect(own.getByTestId('sheet-module-city')).toBeVisible()
  await expect(own.getByTestId('sheet-module-city-food')).toBeVisible()
  await expect(more).toContainText('Ещё по теме')
  await expect(more.locator('button')).toHaveCount(6)
  await expect(more.getByTestId('sheet-module-taxi')).toBeVisible()
  expect(await page.locator('[data-testid^="sheet-module-"]:not(:has(svg))').count()).toBe(0)
  for (const b of await page.locator('[data-testid^="sheet-module-"]').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44)
})

// ── Уровень с экзаменом даётся только рубежом ──
const allOf = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
const A1_BY_LESSONS = { 'alphabet-progressive': allOf(31), intro: allOf(33), numbers: allOf(3), 'my-day': allOf(30) }
const seedSeen = (page: Page, code: string) => page.addInitScript((c) => { try { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('course_rank_seen', c); sessionStorage.setItem('seeded', '1') } } catch { /* */ } }, code)

test('все ступени A1 пройдены уроками: праздник про A1.3 зовёт на рубеж, в профиле A1.3, уровня A1 нет', async ({ page }) => {
  me.progress.completedLessons = A1_BY_LESSONS
  me.progress.passedExams = {}
  await seedSeen(page, 'A1.2')
  await setup(page)
  await page.route('**/api/miniapp/exam/a1', r => r.fulfill({ json: { dev: false, state: { code: 'A1', passedAtUtc: null, attemptsLeft: 2, attemptsPerDay: 2, nextAttemptAtUtc: '2026-12-11T00:00:00Z', mistakesAllowed: 4, tasks: 30, passXp: 200, last: null } } }))
  await page.goto('/?playwright=1')
  const party = page.getByTestId('rank-up')
  await expect(party).toContainText('Ты на A1.3 · Мой день')
  await expect(party).toContainText('Сдай рубеж A1, и уровень твой')
  await expect(party).not.toContainText('Уровень A1!')
  // «Дальше» никуда не запирает: рубеж — приглашение, а не условие
  await expect(page.getByTestId('rank-up-next')).toContainText('Дальше: Город')
  expect((await page.getByTestId('rank-up-next').boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await page.getByTestId('rank-up-exam').click()
  await expect(page.getByTestId('exam-start')).toBeVisible()

  await page.goto('/?playwright=1')
  await expect(page.getByTestId('rank-up')).toHaveCount(0)
  await page.getByTestId('dashboard-profile').click()
  await expect(page.getByTestId('profile-rank')).toContainText('A1.3 · Мой день')
  await expect(page.getByTestId('profile-rank')).not.toContainText('A1 · Первые шаги')
  await expect(page.getByTestId('profile-rank-exam')).toContainText('сдай рубеж A1')
})

test('уровень получен рубежом: второго праздника на «Курсе» нет, ранг в профиле — A1', async ({ page }) => {
  // до экзамена человек видел праздник A1.1; рубеж сдан — экран «У тебя A1» уже был на экзамене
  me.progress.completedLessons = { 'alphabet-progressive': allOf(31) }
  me.progress.passedExams = { A1: '2026-12-10T10:00:00Z' }
  await seedSeen(page, 'A1.1')
  await setup(page)
  await page.goto('/?playwright=1')
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('course-levels')).toBeVisible()
  await expect(page.getByTestId('level-a1')).toContainText('уровень пройден')
  await page.waitForTimeout(600)
  await expect(page.getByTestId('rank-up')).toHaveCount(0)
  // ранг запомнен: праздник не всплывёт и при следующем заходе
  expect(await page.evaluate(() => localStorage.getItem('course_rank_seen'))).toBe('A1')
  await page.reload()
  await page.waitForTimeout(600)
  await expect(page.getByTestId('rank-up')).toHaveCount(0)
  await page.getByTestId('dashboard-profile').click()
  await expect(page.getByTestId('profile-rank')).toContainText('A1 · Первые шаги')
})

