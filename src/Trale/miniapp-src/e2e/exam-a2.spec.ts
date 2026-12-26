import { test, expect, type Page } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Экзамен «Рубеж A2». Четыре части по 14 заданий («Слушаю», «Читаю», «Пишу», «Говорю»), у каждой свой порог:
// 10 из 14 в части и 45 из 56 всего. Ответы сохраняются по ходу — попытку можно бросить и продолжить.
// Сданная часть хранится, пересдаётся только несданное. Экран задания не прокручивается ни на одном размере.
// Сервер экзамена — в памяти теста, с теми же правилами, что у настоящего (CourseExamRules.A2Spec).

const lesson = (id: number, title: string) => ({ id, title, short: `У${id}`, theory: { title, goal: 'g', blocks: [] } })
const mod = (id: string, title: string) => ({ id, title, emoji: '', description: '', lessons: [lesson(1, 'Первый'), lesson(2, 'Второй')] })
const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [
    mod('alphabet-progressive', 'Алфавит'), mod('intro', 'Знакомство'), mod('numbers', 'Числа'), mod('my-day', 'Мой день'),
    mod('city', 'По городу'), mod('city-food', 'Кафе и рынок'), mod('past-yesterday', 'Вчера'), mod('past-who', 'Кто это сделал'), mod('past-weekend', 'Выходные'), mod('plans-tomorrow', 'Завтра'),
    mod('plans-requests', 'Сделай, пожалуйста'), mod('plans-directions', 'Туда и обратно'), mod('plans-doctor', 'Врач и срочное'), mod('plans-yard', 'Наш двор'),
    mod('adjectives', 'Падежи'), { id: 'my-vocabulary', title: 'Мой словарь', emoji: '', description: '', lessons: [] },
  ],
}

const PARTS = ['listen', 'read', 'write', 'speak'] as const
const PART_TASKS = 14, MIN_PART = 10, MIN_TOTAL = 45
const PASSED_AT = '2026-12-11T10:00:00Z'
const NEXT_DAY = '2026-12-12T00:00:00Z'
const RESUME_UNTIL = '2026-12-12T09:30:00Z'

interface OpenPart { id: string; marks: boolean[]; done: boolean }
interface Server {
  attemptsLeft: number
  passedAt: string | null
  best: Record<string, number | null>
  open: { attemptId: string; round: number; parts: OpenPart[] } | null
  rounds: number
  starts: number
  saves: number
  xp: number
  dev: boolean
  failSaves: number
  audio: string[]
  taps: string[]
}

const done = (marks: boolean[]) => marks.length >= PART_TASKS || marks.filter((m) => !m).length > PART_TASKS - MIN_PART

async function setup(page: Page, opts: Partial<Pick<Server, 'attemptsLeft' | 'passedAt' | 'best' | 'dev'>> & { owner?: boolean; pro?: boolean } = {}) {
  const srv: Server = {
    attemptsLeft: opts.attemptsLeft ?? 2, passedAt: opts.passedAt ?? null, best: { listen: null, read: null, write: null, speak: null, ...opts.best },
    open: null, rounds: 0, starts: 0, saves: 0, xp: 120, dev: opts.dev ?? false, failSaves: 0, audio: [], taps: [],
  }
  const standing = () => PARTS.map((id) => ({ id, best: srv.best[id], passed: (srv.best[id] ?? 0) >= MIN_PART, keptUntilUtc: srv.best[id] === null ? null : '2026-12-18T10:00:00Z' }))
  const total = () => PARTS.reduce((n, id) => n + (srv.best[id] ?? 0), 0)
  const isPassed = () => standing().every((p) => p.passed) && total() >= MIN_TOTAL
  const nextParts = () => {
    const failed = standing().filter((p) => !p.passed).map((p) => p.id)
    return failed.length || isPassed() ? failed : standing().filter((p) => (p.best ?? 0) < 12).map((p) => p.id)
  }
  const progress = () => ({
    xp: srv.xp, streak: 3, lastPlayedAtUtc: null, xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null,
    completedLessons: { 'alphabet-progressive': [1] } as Record<string, number[]>,
    passedExams: srv.passedAt ? { A2: srv.passedAt } : {},
  })
  const state = () => ({
    code: 'A2', passedAtUtc: srv.passedAt, attemptsLeft: srv.attemptsLeft, attemptsPerDay: 2, nextAttemptAtUtc: NEXT_DAY,
    mistakesAllowed: PART_TASKS - MIN_PART, tasks: 56, passXp: 400, last: null,
    byParts: {
      partTasks: PART_TASKS, minPerPart: MIN_PART, minTotal: MIN_TOTAL, keepDays: 7, resumeHours: 24, parts: standing(), total: total(),
      open: srv.open && { attemptId: srv.open.attemptId, seed: 777, round: srv.open.round, startedAtUtc: '2026-12-11T09:30:00Z', resumeUntilUtc: RESUME_UNTIL, parts: srv.open.parts },
      next: nextParts(),
    },
  })
  /** Часть закончена: её результат остаётся; закончены все — попытка закрыта. */
  const settle = () => {
    if (!srv.open) return { finished: false, passed: false, xp: 0 }
    for (const p of srv.open.parts) if (p.done) srv.best[p.id] = Math.max(srv.best[p.id] ?? 0, p.marks.filter(Boolean).length)
    if (srv.open.parts.some((p) => !p.done)) return { finished: false, passed: false, xp: 0 }
    srv.open = null
    const passed = isPassed()
    let xp = 0
    if (passed && !srv.passedAt) { srv.passedAt = PASSED_AT; xp = 400; srv.xp += 400 }
    return { finished: true, passed, xp }
  }
  await page.addInitScript(() => {
    const back = { visible: false, handler: null as null | (() => void) }
    ;(window as any).__back = back
    ;(window as any).__appEventsOn = true
    ;(window as any).Telegram = {
      WebApp: {
        initData: 'user=%7B%22id%22%3A123456%7D',
        BackButton: {
          show: () => { back.visible = true }, hide: () => { back.visible = false },
          onClick: (h: () => void) => { back.handler = h }, offClick: () => { back.handler = null },
        },
        MainButton: { show: () => {}, hide: () => {} },
        HapticFeedback: { impactOccurred: () => {}, notificationOccurred: () => {} },
        openTelegramLink: () => {}, onEvent: () => {}, offEvent: () => {},
      },
    }
  })
  page.on('response', (r) => { const p = new URL(r.url()).pathname; if (p.startsWith('/audio/') && r.status() < 400) srv.audio.push(p) })
  await page.route('https://telegram.org/**', (r) => r.fulfill({ body: '', contentType: 'text/javascript' }))
  await page.route('**/api/miniapp/content', (r) => r.fulfill({ json: catalog }))
  await page.route('**/api/miniapp/me', (r) => r.fulfill({
    json: {
      authenticated: true, isPro: opts.pro ?? false, isTrialActive: false, trialDaysLeft: 0, hasAccess: opts.pro ?? false, isOwner: opts.owner ?? false,
      level: 'beginner', vocabularyCount: 1, progress: progress(),
    },
  }))
  await page.route('**/api/miniapp/activity-days*', (r) => r.fulfill({ json: { dates: [] } }))
  await page.route('**/api/miniapp/plans', (r) => r.fulfill({ json: { plans: [{ id: 'Month', payloadId: 'p', stars: 100, durationDays: 30, title: '1 месяц', description: '30 дней' }] } }))
  await page.route('**/api/miniapp/vocabulary', (r) => r.fulfill({ json: { items: [], verbs: [], starterItems: [] } }))
  await page.route('**/api/miniapp/daily-task', (r) => r.fulfill({ status: 404, json: {} }))
  await page.route('**/api/miniapp/app-events', (r) => {
    for (const e of r.request().postDataJSON().events) if (e.event === 'tap') srv.taps.push(e.target)
    return r.fulfill({ status: 204 })
  })
  await page.route('**/api/miniapp/exam/a1', (r) => r.fulfill({ json: { state: { code: 'A1', passedAtUtc: null, attemptsLeft: 2, attemptsPerDay: 2, nextAttemptAtUtc: NEXT_DAY, mistakesAllowed: 4, tasks: 30, passXp: 200, last: null }, dev: false } }))
  await page.route('**/api/miniapp/exam/a2', (r) => r.fulfill({ json: { state: state(), dev: srv.dev } }))
  await page.route('**/api/miniapp/exam/a2/start', (r) => {
    if (srv.passedAt) return r.fulfill({ status: 409, json: { error: 'already_passed', state: state() } })
    if (srv.open) return r.fulfill({ json: { attemptId: srv.open.attemptId, state: state() } })
    if (srv.attemptsLeft <= 0) return r.fulfill({ status: 409, json: { error: 'no_attempts', state: state() } })
    srv.attemptsLeft--; srv.starts++
    srv.open = { attemptId: `attempt-${srv.starts}`, round: srv.rounds++, parts: nextParts().map((id) => ({ id, marks: [], done: false })) }
    return r.fulfill({ json: { attemptId: srv.open.attemptId, state: state() } })
  })
  await page.route('**/api/miniapp/exam/a2/save', (r) => {
    if (srv.failSaves > 0) { srv.failSaves--; return r.fulfill({ status: 500, body: 'boom' }) }
    const body = r.request().postDataJSON() as { attemptId: string; parts: { id: string; marks: boolean[] }[] }
    srv.saves++
    if (srv.open && srv.open.attemptId === body.attemptId) {
      for (const p of srv.open.parts) {
        const report = body.parts.find((x) => x.id === p.id)
        if (!report || p.done || report.marks.length < p.marks.length) continue
        p.marks = report.marks; p.done = done(p.marks)
      }
    }
    const end = settle()
    return r.fulfill({ json: { finished: end.finished || !!srv.passedAt, passed: end.passed || !!srv.passedAt, xpEarned: end.xp, progress: progress(), state: state() } })
  })
  await page.route('**/api/miniapp/exam/a2/dev', (r) => {
    if (!srv.dev) return r.fulfill({ status: 404, body: '' })
    const { action } = r.request().postDataJSON()
    if (action === 'reset-attempts') { srv.attemptsLeft = 2; srv.open = null }
    if (action === 'pass') srv.passedAt = PASSED_AT
    if (action === 'reset-pass') { srv.passedAt = null; srv.open = null; for (const id of PARTS) srv.best[id] = null }
    if (action === 'pass-part') {
      const marks = Array.from({ length: PART_TASKS }, (_, i) => i < 12)
      const part = srv.open?.parts.find((p) => !p.done)
      if (part) { part.marks = marks; part.done = true; const end = settle(); if (end.passed) srv.xp -= end.xp }
      else { const id = nextParts()[0]; if (id) srv.best[id] = 12; if (isPassed()) srv.passedAt = PASSED_AT }
    }
    return r.fulfill({ json: { state: state(), progress: progress() } })
  })
  return srv
}

const SHOTS = process.env.EXAM_A2_SHOTS ? resolve(process.env.EXAM_A2_SHOTS) : null
const index: { file: string; part: string; type: string; caption: string }[] = []
async function shot(page: Page, file: string, part: string, type: string, caption: string) {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(450)
  await page.screenshot({ path: resolve(SHOTS, `${file}.png`) })
  index.push({ file: `${file}.png`, part, type, caption })
  writeFileSync(resolve(SHOTS, `index.${test.info().workerIndex}.json`), JSON.stringify(index, null, 1))
}

const exam = (page: Page) => page.evaluate(() => (window as any).__exam)
const typeGeo = async (page: Page, word: string) => {
  for (const ch of [...word]) {
    if (ch === ' ') await page.locator('.geo-keyboard button[aria-label="Пробел"]').click()
    else await page.locator('.geo-keyboard button', { hasText: new RegExp(`^${ch}$`) }).first().click()
  }
}

/** Выставить ответ на текущее задание настоящими нажатиями (без «Проверить»). */
async function fill(page: Page, right: boolean) {
  const t = (await exam(page)).task
  if (t.type === 'choice') {
    await page.getByTestId(`exam-option-${right ? t.answer : (t.answer + 1) % t.options.length}`).click()
  } else if (t.type === 'type') {
    await typeGeo(page, right ? t.answer : [...t.answer].slice(0, -1).join('') || 'ა')
  } else if (t.type === 'digits') {
    const digits: string = right ? t.answer : t.answer === '11' ? '12' : '11'
    for (const d of digits) await page.getByTestId(`exam-digit-${d}`).click()
  } else if (t.type === 'build') {
    const words: string[] = right ? t.answers[0] : [t.tiles.find((w: string) => !t.answers.some((a: string[]) => a.includes(w)))]
    for (const w of words) await page.locator(`[data-testid="exam-tile"][data-word="${w}"]`).click()
  } else if (t.type === 'match') {
    const picks: number[] = right ? t.answer : [...t.answer.slice(1), t.answer[0]]
    for (let i = 0; i < picks.length; i++) {
      await page.getByTestId(`exam-match-left-${i}`).click()
      await page.getByTestId(`exam-match-option-${picks[i]}`).click()
    }
  } else {
    await page.getByTestId(`exam-fix-word-${right ? t.at : (t.at + 1) % t.words.length}`).click()
    await typeGeo(page, right || t.words.length > 1 ? t.answer : 'ა')
  }
  return t
}

async function answer(page: Page, right: boolean) {
  const t = await fill(page, right)
  await page.getByTestId('exam-check').click()
  await expect(page.getByTestId('exam-feedback')).toHaveAttribute('data-right', right ? '1' : '0')
  return t
}
const next = (page: Page) => page.getByTestId('exam-next').click()

/** Пройти часть: wrong — сколько первых заданий ответить с ошибкой. Возвращает, сколько заданий было отвечено. */
async function playPart(page: Page, part: string, wrong: number, each?: (t: any, i: number) => Promise<void>) {
  await expect(page.getByTestId('exam-part-intro')).toHaveAttribute('data-part', part)
  await page.getByTestId('exam-part-go').click()
  let answered = 0
  for (let i = 0; i < PART_TASKS; i++) {
    await expect(page.getByTestId('exam-run')).toHaveAttribute('data-index', String(i))
    await expect(page.getByTestId('exam-run')).toHaveAttribute('data-part', part)
    if (each) await each((await exam(page)).task, i)
    await answer(page, i >= wrong)
    answered++
    const lost = i + 1 > PART_TASKS - MIN_PART && i < wrong
    await next(page)
    if (lost) break
  }
  return answered
}

async function openExam(page: Page, query = '') {
  await page.goto(`/?playwright=1&coursemap=0${query}`)
  await page.getByTestId('home-tab-course').click()
  await page.getByTestId('exam-card-A2').click()
  await expect(page.getByTestId('exam-intro')).toBeVisible()
}

/** Ничего не прокручивается и не обрезано: ни страница, ни середина экрана задания. */
async function expectNoScroll(page: Page, what: string) {
  const m = await page.evaluate(() => {
    const doc = document.scrollingElement!
    const body = document.querySelector('[data-testid="exam-body"], .xa-mid') as HTMLElement | null
    const foot = document.querySelector('.xa-foot')?.getBoundingClientRect()
    const kids = body ? [...body.children].filter((c) => (c as HTMLElement).offsetParent !== null && !c.classList.contains('xa-grow')) : []
    const lastBottom = kids.length ? Math.max(...kids.map((c) => c.getBoundingClientRect().bottom)) : 0
    return {
      // прокручиваться может и body (у него своя прокрутка из-за overflow-x) — смотрим оба
      doc: Math.max(doc.scrollHeight, document.body.scrollHeight) - window.innerHeight, wide: doc.scrollWidth - window.innerWidth,
      inner: body ? body.scrollHeight - body.clientHeight : 0,
      over: body && foot ? lastBottom - foot.top : 0,
      right: kids.length ? Math.max(...kids.map((c) => c.getBoundingClientRect().right)) - window.innerWidth : 0,
    }
  })
  expect(m.doc, `${what}: страница выше окна`).toBeLessThanOrEqual(0)
  expect(m.wide, `${what}: страница шире окна`).toBeLessThanOrEqual(0)
  expect(m.inner, `${what}: середина не помещается`).toBeLessThanOrEqual(1)
  expect(m.over, `${what}: задание залезает под кнопку`).toBeLessThanOrEqual(1)
  expect(m.right, `${what}: задание шире окна`).toBeLessThanOrEqual(0)
}

test.describe.configure({ mode: 'parallel' })

test('сдача: карточка в «Курсе» → четыре части подряд → «У тебя A2», счёт по умениям, «Что я умею», опыт', async ({ page }) => {
  test.setTimeout(240_000)
  test.skip(process.env.VITE_COURSE_LAB === '1', 'в сборке стенда карта включена владельцу сразу')
  const srv = await setup(page)
  await page.goto('/?playwright=1&coursemap=0')
  await page.getByTestId('home-tab-course').click()
  const card = page.getByTestId('exam-card-A2')
  await expect(card).toContainText('Рубеж A2')
  await expect(page.getByTestId('exam-card-A2-status')).toContainText('56 заданий')
  await card.scrollIntoViewIfNeeded()
  await shot(page, '21-levels-card', 'вход', 'карточка', 'Карточка «Рубеж A2» в экране «Курс» — на границе A2 → B1')
  await card.click()

  // открыт без оплаты и без уроков
  await expect(page.getByTestId('exam-intro')).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Про-доступ' })).toHaveCount(0)
  await expect(page.getByTestId('exam-rules')).toContainText('56 заданий, четыре части')
  await expect(page.getByTestId('exam-rules')).toContainText('В каждой части — 10 из 14')
  await expect(page.getByTestId('exam-rules')).toContainText('45 из 56')
  await expect(page.getByTestId('exam-rules')).toContainText('хранится 7 дней')
  await expect(page.getByTestId('exam-attempts-left')).toContainText('две попытки из 2')
  await expect(page.getByTestId('exam-dev')).toHaveCount(0)
  await shot(page, '01-intro', 'вход', 'карточка', 'Карточка входа в экзамен: правила, попытки')
  await page.getByTestId('exam-start').click()
  expect(srv.starts).toBe(1)

  // «Слушаю»: одна ошибка; на экране нет ни грузинского текста, ни транскрипции — до ответа и после
  await expect(page.getByTestId('exam-part-intro')).toContainText('Утро в Тбилиси')
  await expect(page.getByTestId('exam-scene')).toHaveAttribute('data-time', 'утро')
  await shot(page, '02-part-intro-listen', 'Слушаю', 'экран перед частью', 'Перед частью: строка сюжета и время суток')
  const geo = /[Ⴀ-ჿ]/
  await playPart(page, 'listen', 1, async (t, i) => {
    expect(await page.getByTestId('exam-run').innerText(), `слушаю, задание ${i}`).not.toMatch(geo)
    await expect(page.getByTestId('exam-listen')).toBeVisible()
    // запись включается сама через 380 мс после появления задания — на свободной машине тест отвечал раньше
    await page.waitForTimeout(500)
    if (i === 0) {
      await expect(page.getByTestId('exam-part-label')).toHaveText('часть 1 из 4')
      await expect(page.getByTestId('exam-part-title')).toHaveText('Слушаю')
      await expect(page.getByTestId('exam-counter')).toContainText('1 / 14')
      await expect(page.getByTestId('exam-remaining')).toHaveText('осталось 14 заданий')
      await expect(page.getByTestId('exam-mistakes')).toHaveAttribute('data-left', '4')
      await expect(page.getByTestId('exam-mistakes')).toContainText('в этой части можно ошибиться ещё 4 раза')
    }
    if (i === 1) {
      await expect(page.getByTestId('exam-mistakes')).toHaveAttribute('data-left', '3')
      await expect(page.getByTestId('exam-remaining')).toHaveText('осталось 13 заданий')
    }
  })
  // звук настоящий: записи «Слушаю» отдались
  // записи — из папок модулей A2 и «Города», а чего у модулей нет — свои (exam-a2)
  expect(srv.audio.filter((u) => /^\/audio\/(exam-a2|city|past-[a-z]+|plans-[a-z]+)\//.test(u)).length).toBeGreaterThanOrEqual(10)
  await expect(page.getByTestId('exam-part-end')).toHaveAttribute('data-passed', '1')
  await expect(page.getByTestId('exam-part-score')).toHaveText('13 из 14')
  await expect(page.getByTestId('exam-skill-listen')).toContainText('13 из 14')
  await expect(page.getByTestId('exam-skill-read')).toContainText('впереди')
  await shot(page, '11-between-parts', 'Слушаю', 'экран между частями', 'Между частями: счёт части и что впереди')
  await page.getByTestId('exam-part-next').click()

  // «Читаю»: без звука; «Пишу»: клавиатура; «Говорю»: время
  await playPart(page, 'read', 3, async () => { await expect(page.getByTestId('exam-listen')).toHaveCount(0) })
  await expect(page.getByTestId('exam-part-score')).toHaveText('11 из 14')
  await page.getByTestId('exam-part-next').click()
  await playPart(page, 'write', 2, async (t) => { if (t.type === 'type' || t.type === 'fix') await expect(page.locator('.geo-keyboard')).toBeVisible() })
  await page.getByTestId('exam-part-next').click()
  await playPart(page, 'speak', 2, async (t) => { if (t.type === 'build') await expect(page.getByTestId('exam-timer')).toBeVisible() })

  await expect(page.getByTestId('exam-passed')).toBeVisible()
  await expect(page.getByTestId('exam-passed-title')).toHaveText('У тебя A2')
  await expect(page.getByTestId('exam-passed-date')).toContainText('2026')
  await expect(page.getByTestId('exam-score')).toHaveText('48 из 56')
  await expect(page.getByTestId('exam-xp')).toHaveText('+400')
  await expect(page.getByTestId('exam-skill-listen')).toContainText('сильная сторона')
  await expect(page.getByTestId('exam-skill-read')).toContainText('стоит подтянуть')
  for (const s of ['Доеду на такси', 'Закажу в кафе', 'Расскажу о вчерашнем дне', 'Договорюсь на завтра', 'Объясню врачу']) await expect(page.getByTestId('exam-can-do')).toContainText(s)
  await shot(page, '12-passed', 'итог', 'экран сдачи', 'Сдача: «У тебя A2», счёт по умениям, опыт')
  await page.getByTestId('exam-can-do').scrollIntoViewIfNeeded()
  await shot(page, '13-passed-can-do', 'итог', 'экран сдачи', 'Сдача: карточка «Что я умею на A2»')
  expect(await page.evaluate(() => localStorage.getItem('course-exam-party'))).toBe('A2')

  // в «Курсе» модули A2 отмечены «по рубежу», карточка — «сдан»
  await page.getByTestId('exam-to-course').click()
  await expect(page.getByTestId('exam-card-A2-status')).toContainText('сдан')
  await expect(page.getByTestId('module-by-exam-city')).toBeVisible()
  await expect(page.getByTestId('module-by-exam-past-yesterday')).toBeVisible()
})

test('провал одной части: пятая ошибка заканчивает «Читаю», экзамен идёт дальше; пересдаётся только она, задания другие', async ({ page }) => {
  test.setTimeout(240_000)
  test.skip(process.env.VITE_COURSE_LAB === '1', 'в сборке стенда карта включена владельцу сразу')
  const srv = await setup(page)
  await openExam(page)
  await page.getByTestId('exam-start').click()
  await playPart(page, 'listen', 0)
  await page.getByTestId('exam-part-next').click()

  // «Читаю»: пять ошибок подряд — часть кончается на пятом задании
  await page.getByTestId('exam-part-go').click()
  const firstRead: string[] = []
  for (let i = 0; i < 5; i++) {
    await expect(page.getByTestId('exam-run')).toHaveAttribute('data-index', String(i))
    firstRead.push((await answer(page, false)).id)
    if (i === 3) await expect(page.getByTestId('exam-mistakes')).toContainText('ошибаться в этой части больше нельзя')
    if (i < 4) await next(page)
  }
  await expect(page.getByTestId('exam-part-lost')).toContainText('часть «Читаю» не сдана. Экзамен идёт дальше')
  await expect(page.getByTestId('exam-next')).toHaveText('К итогу части')
  await next(page)
  await expect(page.getByTestId('exam-part-end')).toHaveAttribute('data-passed', '0')
  await expect(page.getByTestId('exam-part-score')).toHaveText('0 из 14')
  await expect(page.getByTestId('exam-part-verdict')).toContainText('Экзамен идёт дальше')
  await page.getByTestId('exam-part-next').click()

  await playPart(page, 'write', 0)
  await page.getByTestId('exam-part-next').click()
  await playPart(page, 'speak', 0)

  // три части по 14 из 14 слабую не вытянули
  await expect(page.getByTestId('exam-failed')).toBeVisible()
  await expect(page.getByTestId('exam-failed-title')).toHaveText('Часть рубежа сдана')
  await expect(page.getByTestId('exam-failed-text')).toContainText('Получилось: «Слушаю», «Пишу», «Говорю». Осталось пересдать: «Читаю».')
  await expect(page.getByTestId('exam-skill-read')).toHaveAttribute('data-passed', '0')
  await expect(page.getByTestId('exam-skill-read')).toContainText('не сдана: нужно 10 из 14')
  await expect(page.getByTestId('exam-skill-listen')).toHaveAttribute('data-passed', '1')
  await expect(page.getByTestId('exam-kept-note')).toContainText('хранятся 7 дней')
  await expect(page.getByTestId('exam-review')).toBeVisible()
  await expect(page.getByTestId('exam-retry')).toHaveText('Пересдать: Читаю')
  await expect(page.getByTestId('exam-attempts-note')).toContainText('одна попытка')
  await shot(page, '14-failed-one-part', 'итог', 'экран провала', 'Провал одной части: что получилось, что пересдать, что повторить')
  expect(await page.evaluate(() => localStorage.getItem('course-exam-party'))).toBeNull()

  // пересдача: только «Читаю», задания другие
  await page.getByTestId('exam-retry').click()
  expect(srv.starts).toBe(2)
  await expect(page.getByTestId('exam-part-intro')).toHaveAttribute('data-part', 'read')
  const secondRead: string[] = []
  await playPart(page, 'read', 0, async (t) => { secondRead.push(t.id) })
  expect(secondRead.filter((id) => firstRead.includes(id))).toEqual([])
  await expect(page.getByTestId('exam-passed-title')).toHaveText('У тебя A2')
  await expect(page.getByTestId('exam-score')).toHaveText('56 из 56')
})

test('брошенную попытку можно продолжить: выход переспрашивает, ответы на месте, новая попытка не тратится', async ({ page }) => {
  test.setTimeout(120_000)
  test.skip(process.env.VITE_COURSE_LAB === '1', 'в сборке стенда карта включена владельцу сразу')
  const srv = await setup(page)
  await openExam(page)
  await page.getByTestId('exam-start').click()
  await page.getByTestId('exam-part-go').click()
  const seen: string[] = []
  for (let i = 0; i < 3; i++) {
    await expect(page.getByTestId('exam-run')).toHaveAttribute('data-index', String(i))
    seen.push((await answer(page, i !== 1)).id)
    await next(page)
  }
  await expect(page.getByTestId('exam-run')).toHaveAttribute('data-index', '3')
  const fourth = (await exam(page)).task.id

  // «Назад» в Telegram и крестик не уводят молча
  await page.evaluate(() => (window as any).__back.handler())
  await expect(page.getByTestId('exam-exit-sheet')).toBeVisible()
  await expect(page.getByTestId('exam-exit-text')).toContainText('Ответы сохранены')
  await expect(page.getByTestId('exam-exit-text')).toContainText('новая попытка не потратится')
  await page.getByTestId('exam-exit-stay').click()
  await expect(page.getByTestId('exam-run')).toBeVisible()
  await page.getByTestId('exam-exit').click()
  await page.getByTestId('exam-exit-leave').click()
  await expect(page.getByTestId('exam-card-A2')).toBeVisible()
  expect(srv.open!.parts[0].marks).toEqual([true, false, true])

  // возвращаемся (страница открыта заново): та же попытка, то же четвёртое задание, ошибок осталось три
  await openExam(page)
  await expect(page.getByTestId('exam-open-note')).toContainText('часть «Слушаю», задание 4 из 14')
  await expect(page.getByTestId('exam-skill-listen')).toContainText('идёт')
  await expect(page.getByTestId('exam-start')).toHaveText('Продолжить')
  await page.getByTestId('exam-start').click()
  expect(srv.starts).toBe(1)
  expect(srv.attemptsLeft).toBe(1)
  await expect(page.getByTestId('exam-part-intro')).toContainText('Продолжаем с задания 4 из 14')
  await page.getByTestId('exam-part-go').click()
  await expect(page.getByTestId('exam-run')).toHaveAttribute('data-index', '3')
  expect((await exam(page)).task.id).toBe(fourth)
  await expect(page.getByTestId('exam-mistakes')).toHaveAttribute('data-left', '3')
  await expect(page.getByTestId('exam-remaining')).toHaveText('осталось 11 заданий')

  // ответы части не дошли до сервера — экран не теряет их и отправляет ещё раз
  for (let i = 3; i < PART_TASKS; i++) {
    await answer(page, true)
    if (i === PART_TASKS - 1) srv.failSaves = 1
    await next(page)
  }
  await expect(page.getByTestId('exam-unsaved')).toBeVisible()
  await page.getByTestId('exam-resend').click()
  await expect(page.getByTestId('exam-part-score')).toHaveText('13 из 14')
})

test('«Говорю»: время на ответ вышло — проверяется то, что собрано', async ({ page }) => {
  test.setTimeout(60_000)
  test.skip(process.env.VITE_COURSE_LAB === '1', 'в сборке стенда карта включена владельцу сразу')
  const srv = await setup(page, { best: { listen: 12, read: 12, write: 12 } })
  await openExam(page, '&examseconds=2')
  await expect(page.getByTestId('exam-kept-note')).toContainText('Осталось пересдать: «Говорю»')
  await expect(page.getByTestId('exam-start')).toHaveText('Пересдать: Говорю')
  await page.getByTestId('exam-start').click()
  expect(srv.open!.parts.map((p) => p.id)).toEqual(['speak'])
  await page.getByTestId('exam-part-go').click()
  await expect(page.getByTestId('exam-timer')).toBeVisible()
  await expect(page.getByTestId('exam-feedback')).toHaveAttribute('data-right', '0', { timeout: 6_000 })
  await expect(page.getByTestId('exam-feedback')).toContainText('Время вышло')
  await expect(page.getByTestId('exam-mistakes')).toHaveAttribute('data-left', '3')
})

test('попытки кончились — «завтра»; сданный рубеж — дата и «Что я умею»; стендовых кнопок нет, пока сервер не скажет dev', async ({ page }) => {
  test.skip(process.env.VITE_COURSE_LAB === '1', 'в сборке стенда карта включена владельцу сразу')
  const srv = await setup(page, { attemptsLeft: 0, best: { listen: 12, read: 8 } })
  await openExam(page)
  await expect(page.getByTestId('exam-no-attempts')).toContainText('На сегодня попытки закончились')
  await expect(page.getByTestId('exam-no-attempts')).toContainText('Осталось пересдать: «Читаю», «Пишу», «Говорю»')
  await expect(page.getByTestId('exam-start')).toHaveCount(0)
  await expect(page.getByTestId('exam-dev')).toHaveCount(0)

  srv.passedAt = PASSED_AT
  await openExam(page)
  await expect(page.getByTestId('exam-passed-date')).toContainText('Сдан 11 декабря 2026')
  await expect(page.getByTestId('exam-can-do')).toBeVisible()
  await expect(page.getByTestId('exam-start')).toHaveCount(0)

  // стенд: кнопки появляются только по слову сервера
  srv.dev = true; srv.passedAt = null; srv.attemptsLeft = 2
  await openExam(page)
  await expect(page.getByTestId('exam-dev')).toBeVisible()
  await page.getByTestId('exam-dev-reset-pass').click()
  await expect(page.getByTestId('exam-rules')).toBeVisible()
  await page.getByTestId('exam-dev-pass-part').click()
  await expect(page.getByTestId('exam-skill-listen')).toContainText('12 из 14')
  for (let i = 0; i < 3; i++) await page.getByTestId('exam-dev-pass-part').click()
  await expect(page.getByTestId('exam-passed-date')).toBeVisible()
})

// Каждый вид задания каждой части — на четырёх размерах окна: ничего не прокручивается и не обрезано.
for (const [w, h] of [[390, 844], [390, 700], [390, 600], [360, 560], [320, 600]] as const) {
  test.describe(`${w}×${h}`, () => {
    test.use({ viewport: { width: w, height: h } })
    test(`экран задания не прокручивается: все виды заданий четырёх частей, ${w}×${h}`, async ({ page }) => {
      test.setTimeout(300_000)
      test.skip(process.env.VITE_COURSE_LAB === '1', 'в сборке стенда карта включена владельцу сразу')
      const shots = w === 390 && h === 844
      await setup(page)
      await openExam(page)
      await page.getByTestId('exam-start').click()
      const kinds = new Set<string>()
      for (const part of PARTS) {
        await expect(page.getByTestId('exam-part-intro')).toHaveAttribute('data-part', part)
        await expectNoScroll(page, `перед частью ${part}`)
        await page.getByTestId('exam-part-go').click()
        for (let i = 0; i < PART_TASKS; i++) {
          await expect(page.getByTestId('exam-run')).toHaveAttribute('data-index', String(i))
          const t = (await exam(page)).task
          const fresh = !kinds.has(t.kind)
          kinds.add(t.kind)
          await expectNoScroll(page, `${t.kind} (${t.id})`)
          // одно задание в части — с ошибкой: разбор ошибки самый высокий
          const right = i !== 2
          await fill(page, right)
          await expectNoScroll(page, `${t.kind} с ответом (${t.id})`)
          const title = await page.getByTestId('exam-kind').textContent()
          const partName = await page.getByTestId('exam-part-title').textContent()
          if (shots && fresh) await shot(page, `${String(PARTS.indexOf(part) + 3).padStart(2, '0')}-${part}-${t.kind}`, partName!, `${title} (${t.type})`, `«${partName}»: ${title}`)
          if (shots && part === 'listen' && i === 3) await shot(page, '10-header-mistakes', partName!, 'шапка', 'Шапка: часть, сколько заданий осталось, сколько ошибок ещё можно (после одной ошибки)')
          await page.getByTestId('exam-check').click()
          const fb = page.getByTestId('exam-feedback')
          await expect(fb).toHaveAttribute('data-right', right ? '1' : '0')
          // разбор не выше экрана и не закрывает шапку
          await expect.poll(async () => { const b = (await fb.boundingBox())!; return Math.round(b.y + b.height) }, { message: 'разбор выехал до конца' }).toBeLessThanOrEqual(h)
          expect((await fb.boundingBox())!.y, `разбор ${t.kind} закрыл шапку`).toBeGreaterThan(90)
          await expectNoScroll(page, `разбор ${t.kind}`)
          if (shots && !right && part === 'write') await shot(page, '10-feedback-wrong', partName!, 'разбор ошибки', 'Разбор ошибки: верный ответ, чтение кириллицей и перевод')
          await next(page)
        }
        if (part !== 'speak') {
          await expectNoScroll(page, `итог части ${part}`)
          await page.getByTestId('exam-part-next').click()
        }
      }
      await expect(page.getByTestId('exam-passed')).toBeVisible()
      // за одну попытку встретились все виды заданий
      expect(kinds.size).toBe(21)
    })
  })
}

const map = <T>(page: Page, fn: string, ...args: unknown[]) =>
  page.evaluate(([f, a]) => (window as any).__courseMap.hooks[f as string](...(a as unknown[])), [fn, args]) as Promise<T>
const idle = (page: Page) => expect.poll(() => map<boolean>(page, 'busy'), { timeout: 20_000 }).toBe(false)
const mapState = async (page: Page, id: string) => (await map<any[]>(page, 'state')).find((s) => s.id === id)!

test('карта: арка A2 открывает экзамен; после сдачи — праздник, станции до арки A2 пройдены', async ({ page }) => {
  test.setTimeout(180_000)
  // три части уже сданы и хранятся: остаётся «Слушаю»
  const srv = await setup(page, { owner: true, pro: true, best: { read: 12, write: 12, speak: 12 } })
  await page.goto('/?playwright=1&coursemap=1')
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await idle(page)
  expect((await mapState(page, 'exam-A2')).passed).toBe(false)

  await map(page, 'go', 'exam-A2')
  await idle(page)
  const go = page.getByTestId('course-map-go')
  await expect(go).toContainText('Сдать рубеж')
  await expect(go).toContainText('около 25 минут')
  await expect(go).toBeEnabled()
  await shot(page, '20-map-arch', 'вход', 'арка на карте', 'Арка A2 на карте: рубеж открыт, кнопка «Сдать рубеж»')
  await go.click()
  await expect(page.getByTestId('exam-intro')).toBeVisible()
  await expect(page.getByTestId('exam-intro')).toContainText('Рубеж A2')
  await expect.poll(() => srv.taps.map((t) => t.toLowerCase())).toContain('cmap-exam-a2')
  await page.getByTestId('exam-start').click()
  await playPart(page, 'listen', 0)
  await expect(page.getByTestId('exam-passed')).toBeVisible()
  await page.getByTestId('exam-to-course').click()

  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect.poll(async () => (await mapState(page, 'exam-A2')).passed, { timeout: 40_000 }).toBe(true)
  await idle(page)
  for (const id of ['read', 'meet', 'day', 'city']) { const s = await mapState(page, id); expect(s.done, id).toBe(s.total) }
  expect((await mapState(page, 'exam-A1')).passed).toBe(true)
  await shot(page, '22-map-after-pass', 'итог', 'карта после сдачи', 'Карта после сдачи: арка A2 сдана, станции до неё пройдены')
  expect(await page.evaluate(() => localStorage.getItem('course-exam-party'))).toBeNull()
})
