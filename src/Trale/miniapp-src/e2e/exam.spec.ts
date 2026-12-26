import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

// Экзамен «Рубеж A1». Открыт всем, без оплаты и без пройденных уроков: 30 заданий в пяти частях,
// ошибиться можно четыре раза, пятая ошибка заканчивает попытку; попыток две в сутки (считает сервер).
// Сдача показывает станции до арки пройденными — и в прежнем списке курса, и на карте — не дописывая уроки.

test.use({ viewport: { width: 375, height: 812 } })

const lesson = (id: number, title: string) => ({ id, title, short: `У${id}`, theory: { title, goal: 'g', blocks: [] } })
const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [
    { id: 'alphabet-progressive', title: 'Алфавит', emoji: '', description: '', lessons: [lesson(1, 'Первые буквы'), lesson(2, 'Ещё буквы')] },
    { id: 'intro', title: 'Знакомство', emoji: '', description: '', lessons: [lesson(1, 'Привет'), lesson(2, 'Как тебя зовут')] },
    { id: 'numbers', title: 'Числа', emoji: '', description: '', lessons: [lesson(91, 'Сколько стоит')] },
    { id: 'my-day', title: 'Мой день', emoji: '', description: '', lessons: [lesson(1, 'Утро'), lesson(2, 'Вечер')] },
    { id: 'adjectives', title: 'Падежи', emoji: '', description: '', lessons: [lesson(1, 'Куда'), lesson(2, 'Где')] },
    { id: 'my-vocabulary', title: 'Мой словарь', emoji: '', description: '', lessons: [] }
  ]
}

const PASSED_AT = '2026-12-09T10:00:00Z'
const NEXT_DAY = '2026-12-10T00:00:00Z'

interface Server {
  attemptsLeft: number
  passedAt: string | null
  last: unknown
  starts: number
  finishes: { attemptId: string; parts: { id: string; correct: number; total: number }[] }[]
  audio: { url: string; status: number }[]
  taps: string[]
}

/** Сервер экзамена в памяти теста: те же правила, что у настоящего (две попытки, четыре ошибки, 30 заданий). */
async function setup(page: Page, opts: { owner?: boolean; pro?: boolean; attemptsLeft?: number; passedAt?: string | null; last?: unknown } = {}) {
  const srv: Server = { attemptsLeft: opts.attemptsLeft ?? 2, passedAt: opts.passedAt ?? null, last: opts.last ?? null, starts: 0, finishes: [], audio: [], taps: [] }
  const progress = () => ({
    xp: srv.passedAt && srv.finishes.length ? 320 : 120, streak: 3, lastPlayedAtUtc: null, xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null,
    completedLessons: { 'alphabet-progressive': [1] } as Record<string, number[]>,
    passedExams: srv.passedAt ? { A1: srv.passedAt } : {}
  })
  const state = () => ({
    code: 'A1', passedAtUtc: srv.passedAt, attemptsLeft: srv.attemptsLeft, attemptsPerDay: 2, nextAttemptAtUtc: NEXT_DAY,
    mistakesAllowed: 4, tasks: 30, passXp: 200, last: srv.last
  })
  await page.addInitScript(() => {
    const back = { visible: false, handler: null as null | (() => void) }
    ;(window as any).__back = back
    ;(window as any).__appEventsOn = true
    ;(window as any).Telegram = {
      WebApp: {
        initData: 'user=%7B%22id%22%3A123456%7D',
        BackButton: {
          show: () => { back.visible = true }, hide: () => { back.visible = false },
          onClick: (h: () => void) => { back.handler = h }, offClick: () => { back.handler = null }
        },
        MainButton: { show: () => {}, hide: () => {} },
        HapticFeedback: { impactOccurred: () => {}, notificationOccurred: () => {} },
        openTelegramLink: () => {}, onEvent: () => {}, offEvent: () => {}
      }
    }
  })
  page.on('response', (r) => { if (new URL(r.url()).pathname.startsWith('/audio/')) srv.audio.push({ url: new URL(r.url()).pathname, status: r.status() }) })
  await page.route('https://telegram.org/**', r => r.fulfill({ body: '', contentType: 'text/javascript' }))
  await page.route('**/api/miniapp/content', r => r.fulfill({ json: catalog }))
  await page.route('**/api/miniapp/me', r => r.fulfill({
    json: {
      authenticated: true, isPro: opts.pro ?? false, isTrialActive: false, trialDaysLeft: 0, hasAccess: opts.pro ?? false, isOwner: opts.owner ?? false,
      level: 'beginner', vocabularyCount: 1, progress: progress()
    }
  }))
  await page.route('**/api/miniapp/activity-days*', r => r.fulfill({ json: { dates: [] } }))
  await page.route('**/api/miniapp/plans', r => r.fulfill({ json: { plans: [{ id: 'Month', payloadId: 'p', stars: 100, durationDays: 30, title: '1 месяц', description: '30 дней' }] } }))
  await page.route('**/api/miniapp/vocabulary', r => r.fulfill({ json: { items: [], verbs: [], starterItems: [] } }))
  await page.route('**/api/miniapp/daily-task', r => r.fulfill({ status: 404, json: {} }))
  await page.route('**/api/miniapp/app-events', r => {
    for (const e of r.request().postDataJSON().events) if (e.event === 'tap') srv.taps.push(e.target)
    return r.fulfill({ status: 204 })
  })
  await page.route('**/api/miniapp/exam/a1', r => r.fulfill({ json: { state: state(), dev: false } }))
  await page.route('**/api/miniapp/exam/a1/start', r => {
    if (srv.passedAt) return r.fulfill({ status: 409, json: { error: 'already_passed', state: state() } })
    if (srv.attemptsLeft <= 0) return r.fulfill({ status: 409, json: { error: 'no_attempts', state: state() } })
    srv.attemptsLeft--; srv.starts++
    return r.fulfill({ json: { attemptId: `attempt-${srv.starts}`, state: state() } })
  })
  await page.route('**/api/miniapp/exam/a1/finish', r => {
    const body = r.request().postDataJSON()
    srv.finishes.push(body)
    const total = body.parts.reduce((s: number, p: any) => s + p.total, 0)
    const mistakes = body.parts.reduce((s: number, p: any) => s + p.total - p.correct, 0)
    const passed = total === 30 && mistakes <= 4
    if (passed) srv.passedAt = PASSED_AT
    srv.last = { passed, mistakes, failedPart: null, parts: body.parts, finishedAtUtc: PASSED_AT }
    return r.fulfill({ json: { passed, xpEarned: passed ? 200 : 0, progress: progress(), state: state() } })
  })
  return srv
}

async function shot(page: Page, name: string) {
  if (!process.env.EXAM_SHOTS) return
  const dir = resolve(process.env.EXAM_SHOTS)
  mkdirSync(dir, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: resolve(dir, `${name}.png`) })
}

const current = (page: Page) => page.evaluate(() => (window as any).__exam.task)

/** Ответить на текущее задание настоящими нажатиями: верно или с ошибкой. */
async function answer(page: Page, right: boolean) {
  const t = await current(page)
  if (t.type === 'choice') {
    await page.getByTestId(`exam-option-${right ? t.answer : (t.answer + 1) % t.options.length}`).click()
  } else if (t.type === 'type') {
    const word: string = right ? t.answer : [...t.answer].slice(0, -1).join('') || [...t.answer].reverse().join('')
    for (const ch of [...word]) await page.locator('.geo-keyboard button', { hasText: new RegExp(`^${ch}$`) }).first().click()
  } else if (t.type === 'digits') {
    const digits: string = right ? t.answer : t.answer === '11' ? '12' : '11'
    for (const d of digits) await page.getByTestId(`exam-digit-${d}`).click()
  } else {
    const words: string[] = right ? t.answers[0] : [t.tiles.find((w: string) => !t.answers.some((a: string[]) => a.includes(w))) ?? t.answers[0][0]]
    for (const w of words) await page.locator(`[data-testid="exam-tile"][data-word="${w}"]`).click()
  }
  await page.getByTestId('exam-check').click()
  await expect(page.getByTestId('exam-feedback')).toHaveAttribute('data-right', right ? '1' : '0')
}

const next = (page: Page) => page.getByTestId('exam-next').click()

async function openOldCourse(page: Page) {
  await page.goto('/?playwright=1&coursemap=0')
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('module-tile-intro')).toBeVisible()
}

test('ссылка ?screen=exam (кнопка рассылки «Сдать „Рубеж A1“») открывает экзамен сразу, без оплаты и без уроков', async ({ page }) => {
  await setup(page)
  await page.goto('/?screen=exam&playwright=1&coursemap=0')

  await expect(page.getByTestId('exam-intro')).toBeVisible()
  await expect(page.getByTestId('exam-rules')).toContainText('30 заданий')
  await expect(page.getByTestId('exam-start')).toBeVisible()
})

test('вход из прежнего «Курса»: карточка «Рубеж A1» после «Моего дня», экзамен открыт без оплаты и без уроков', async ({ page }) => {
  test.skip(process.env.VITE_COURSE_LAB === '1', 'в сборке стенда карта включена владельцу сразу')
  const srv = await setup(page)
  await openOldCourse(page)
  const card = page.getByTestId('exam-card-A1')
  await expect(card).toContainText('Рубеж A1')
  await expect(page.getByTestId('exam-card-A1-status')).toContainText('30 заданий')
  expect((await card.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  // карточка стоит ниже плитки «Мой день»
  expect((await card.boundingBox())!.y).toBeGreaterThan((await page.getByTestId('module-tile-my-day').boundingBox())!.y)
  await card.click()

  await expect(page.getByTestId('exam-intro')).toBeVisible()
  await expect(page.getByTestId('exam-rules')).toContainText('30 заданий')
  await expect(page.getByTestId('exam-rules')).toContainText('Можно ошибиться 4 раза')
  await expect(page.getByTestId('exam-attempts-left')).toContainText('две попытки из 2')
  await expect(page.getByRole('dialog', { name: 'Про-доступ' })).toHaveCount(0)
  await shot(page, '01-intro')
  await page.getByTestId('exam-start').click()
  await expect(page.getByTestId('exam-run')).toBeVisible()
  expect(srv.starts).toBe(1)
  await expect(page.getByTestId('exam-counter')).toHaveText('1 / 30')
  await expect(page.getByTestId('exam-part-title')).toHaveText('Читаю')
  await expect(page.getByTestId('exam-mistakes')).toHaveAttribute('data-left', '4')
  await expect(page.getByTestId('exam-mistakes')).toContainText('можно ошибиться ещё 4 раза')

  // «Назад» посреди попытки сначала спрашивает
  await page.evaluate(() => (window as any).__back.handler())
  await expect(page.getByTestId('exam-exit-sheet')).toBeVisible()
  await page.getByTestId('exam-exit-stay').click()
  await expect(page.getByTestId('exam-exit-sheet')).toHaveCount(0)
  await expect(page.getByTestId('exam-run')).toBeVisible()
})

test('сдача: 30 заданий, две ошибки — «У тебя A1», опыт, «Что я умею»; модули до рубежа пройдены «по рубежу»', async ({ page }) => {
  test.skip(process.env.VITE_COURSE_LAB === '1', 'в сборке стенда карта включена владельцу сразу')
  test.setTimeout(120_000)
  const srv = await setup(page)
  await openOldCourse(page)
  await page.getByTestId('exam-card-A1').click()
  await page.getByTestId('exam-start').click()

  const seen = new Set<string>()
  const parts: string[] = []
  for (let i = 0; i < 30; i++) {
    await expect(page.getByTestId('exam-run')).toHaveAttribute('data-index', String(i))
    const t = await current(page)
    if (!parts.includes(t.part)) parts.push(t.part)
    if (!seen.has(t.kind)) { seen.add(t.kind); await shot(page, `task-${String(i + 1).padStart(2, '0')}-${t.kind}`) }
    await answer(page, i !== 3 && i !== 20)
    if (i === 3) {
      await expect(page.getByTestId('exam-feedback')).toContainText('Верно так')
      await expect(page.getByTestId('exam-mistakes')).toHaveAttribute('data-left', '3')
      await shot(page, 'task-mistake-feedback')
    }
    await next(page)
  }
  expect(parts).toEqual(['read', 'meet', 'numbers', 'day', 'talk'])
  expect(seen.size).toBe(14)

  await expect(page.getByTestId('exam-passed')).toBeVisible()
  await expect(page.getByTestId('exam-passed-title')).toHaveText('У тебя A1')
  await expect(page.getByTestId('exam-score')).toHaveText('28 из 30')
  await expect(page.getByTestId('exam-xp')).toHaveText('+200')
  await expect(page.getByTestId('exam-passed-date')).toContainText('2026')
  await expect(page.getByTestId('exam-can-do')).toContainText('33')
  await expect(page.getByTestId('exam-can-do')).toContainText('99')
  await shot(page, '10-passed')
  expect(srv.finishes).toHaveLength(1)
  expect(srv.finishes[0].parts.reduce((s, p) => s + p.total, 0)).toBe(30)
  expect(srv.finishes[0].parts.reduce((s, p) => s + p.correct, 0)).toBe(28)

  // звук заданий запрашивался и нашёлся
  expect(srv.audio.length).toBeGreaterThan(5)
  expect(srv.audio.filter((a) => a.status !== 200 && a.status !== 206)).toEqual([])

  // «Курс»: карточка «сдан» с датой; «по рубежу» сказано один раз на уровень, у модулей до рубежа — галочки
  await page.getByTestId('exam-to-course').click()
  await expect(page.getByTestId('exam-card-A1-status')).toContainText('сдан')
  await expect(page.getByTestId('exam-card-A1-status')).toContainText('2026')
  await expect(page.getByTestId('level-by-exam-A1')).toContainText('по рубежу A1')
  for (const id of ['alphabet-progressive', 'intro', 'numbers', 'my-day']) await expect(page.getByTestId(`module-by-exam-${id}`)).toBeVisible()
  await expect(page.getByTestId('module-by-exam-adjectives')).toHaveCount(0)
  await shot(page, '11-old-course-passed')

  // сданный рубеж заново не сдают: карточка показывает дату и «Что я умею»
  await page.getByTestId('exam-card-A1').click()
  await expect(page.getByTestId('exam-passed-date')).toContainText('Сдан')
  await expect(page.getByTestId('exam-start')).toHaveCount(0)
  await expect(page.getByTestId('exam-can-do')).toBeVisible()
})

test('провал: пятая ошибка сразу заканчивает попытку — счёт по частям и что повторить; после второй попытки — «завтра»', async ({ page }) => {
  test.skip(process.env.VITE_COURSE_LAB === '1', 'в сборке стенда карта включена владельцу сразу')
  test.setTimeout(120_000)
  const srv = await setup(page, { pro: true })
  await openOldCourse(page)
  await page.getByTestId('exam-card-A1').click()
  await page.getByTestId('exam-start').click()

  // два верных, потом пять ошибок: попытка кончается на седьмом задании
  for (let i = 0; i < 7; i++) {
    await expect(page.getByTestId('exam-run')).toHaveAttribute('data-index', String(i))
    await answer(page, i < 2)
    if (i >= 2) await expect(page.getByTestId('exam-mistakes')).toHaveAttribute('data-left', String(Math.max(0, 4 - (i - 1))))
    if (i === 6) {
      await expect(page.getByTestId('exam-feedback')).toContainText('пятая ошибка')
      await expect(page.getByTestId('exam-next')).toHaveText('К итогу')
    }
    await next(page)
  }
  await expect(page.getByTestId('exam-failed')).toBeVisible()
  await expect(page.getByTestId('exam-failed-text')).toContainText('задание 7 из 30')
  await expect(page.getByTestId('exam-part-read')).toContainText('2 из 6')
  await expect(page.getByTestId('exam-part-meet')).toContainText('0 из 1')
  await expect(page.getByTestId('exam-part-talk')).toContainText('не дошли')
  await expect(page.getByTestId('exam-review-alphabet-progressive')).toBeVisible()
  await expect(page.getByTestId('exam-review-intro')).toBeVisible()
  await expect(page.getByTestId('exam-attempts-note')).toContainText('одна попытка')
  await shot(page, '20-failed')
  expect(srv.finishes).toHaveLength(1)
  expect(srv.finishes[0].parts.reduce((s, p) => s + p.total, 0)).toBe(7)

  // вторая попытка: задания набраны заново; выходим — попытка потрачена
  await page.getByTestId('exam-retry').click()
  await expect(page.getByTestId('exam-run')).toHaveAttribute('data-index', '0')
  expect(srv.starts).toBe(2)
  await answer(page, false)
  await page.getByTestId('exam-exit').click()
  await expect(page.getByTestId('exam-exit-sheet')).toContainText('Следующая откроется')
  await page.getByTestId('exam-exit-leave').click()
  await expect(page.getByTestId('exam-card-A1')).toBeVisible()
  await expect.poll(() => srv.finishes.length).toBe(2)

  // попытки кончились: спокойно, когда снова и что повторить; кнопка ведёт к урокам модуля
  await page.getByTestId('exam-card-A1').click()
  await expect(page.getByTestId('exam-no-attempts')).toContainText('На сегодня попытки закончились')
  await expect(page.getByTestId('exam-no-attempts')).toContainText(/(сегодня|завтра) в \d\d:\d\d/)
  await expect(page.getByTestId('exam-start')).toHaveCount(0)
  await shot(page, '21-no-attempts')
  await page.getByTestId('exam-review-alphabet-progressive').click()
  await expect(page.getByTestId('exam-intro')).toHaveCount(0)
  await expect(page.getByText('Первые буквы').first()).toBeVisible()
})

test('«Повторить» платный модуль без подписки ведёт на оплату, сам экзамен — нет', async ({ page }) => {
  test.skip(process.env.VITE_COURSE_LAB === '1', 'в сборке стенда карта включена владельцу сразу')
  await setup(page, {
    attemptsLeft: 0,
    last: { passed: false, mistakes: 5, failedPart: 'meet', finishedAtUtc: PASSED_AT, parts: [{ id: 'read', correct: 6, total: 6 }, { id: 'meet', correct: 0, total: 5 }, { id: 'numbers', correct: 0, total: 0 }, { id: 'day', correct: 0, total: 0 }, { id: 'talk', correct: 0, total: 0 }] }
  })
  await openOldCourse(page)
  await page.getByTestId('exam-card-A1').click()
  await expect(page.getByTestId('exam-no-attempts')).toBeVisible()
  await expect(page.getByTestId('exam-review-alphabet-progressive')).toHaveCount(0)
  await page.getByTestId('exam-review-intro').click()
  await expect(page.getByRole('dialog', { name: 'Про-доступ' })).toBeVisible()
  await expect(page.getByTestId('lesson-btn-1')).toHaveCount(0)
})

// ───────── Новая карта (её видит владелец) ─────────

const map = <T>(page: Page, fn: string, ...args: unknown[]) =>
  page.evaluate(([f, a]) => (window as any).__courseMap.hooks[f as string](...(a as unknown[])), [fn, args]) as Promise<T>
const idle = (page: Page) => expect.poll(() => map<boolean>(page, 'busy'), { timeout: 20_000 }).toBe(false)
const mapState = async (page: Page, id: string) => (await map<any[]>(page, 'state')).find((s) => s.id === id)!

async function openMap(page: Page) {
  await page.goto('/?playwright=1&coursemap=1')
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await idle(page)
}

test('карта: арка A1 открывает экзамен; после сдачи — праздник один раз, станции до арки пройдены', async ({ page }) => {
  test.setTimeout(180_000)
  const srv = await setup(page, { owner: true, pro: true })
  await openMap(page)
  expect((await mapState(page, 'exam-A1')).passed).toBe(false)

  // к арке и тап по ней: карточка рубежа с кнопкой
  await map(page, 'go', 'exam-A1')
  await idle(page)
  const go = page.getByTestId('course-map-go')
  await expect(go).toContainText('Сдать рубеж')
  await expect(go).toBeEnabled()
  await shot(page, '30-map-arch-board')
  await go.click()
  await expect(page.getByTestId('exam-intro')).toBeVisible()
  await expect.poll(() => srv.taps.map((t) => t.toLowerCase())).toContain('cmap-exam-a1')
  await page.getByTestId('exam-start').click()

  for (let i = 0; i < 30; i++) {
    await expect(page.getByTestId('exam-run')).toHaveAttribute('data-index', String(i))
    await answer(page, true)
    await next(page)
  }
  await expect(page.getByTestId('exam-passed')).toBeVisible()
  await expect(page.getByTestId('exam-score')).toHaveText('30 из 30')
  await page.getByTestId('exam-to-course').click()

  // карта: до праздника арка не сдана, потом гирлянды и закрытые станции
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect.poll(async () => (await mapState(page, 'exam-A1')).passed, { timeout: 40_000 }).toBe(true)
  await idle(page)
  expect((await map<{ lit: number }>(page, 'garlands')).lit).toBeGreaterThan(0)
  for (const id of ['read', 'meet', 'day']) { const s = await mapState(page, id); expect(s.done).toBe(s.total) }
  await shot(page, '31-map-after-pass')
  expect(await page.evaluate(() => localStorage.getItem('course-exam-party'))).toBeNull()

  // второй раз праздник не играет: арка сдана сразу
  await openMap(page)
  expect((await mapState(page, 'exam-A1')).passed).toBe(true)
  const s = await mapState(page, 'read'); expect(s.done).toBe(s.total)
})
