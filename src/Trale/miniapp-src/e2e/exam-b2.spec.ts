import { test, expect, type Page } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Экзамен «Рубеж B2» — «Ключ от пекарни»: один день, четыре части по 15 отметок, двадцать видов заданий, развязка у двери.
// Порог — 11 из 15 в каждой части и 48 из 60 всего, +800 опыта. Всё проходится настоящими нажатиями; экран задания не
// прокручивается ни на одном окне; до ответа в «Слушаю» грузинского текста нет.
// Сервер экзамена — в памяти теста, с теми же правилами, что у настоящего (CourseExamRules.B2Spec).

const lesson = (id: number, title: string) => ({ id, title, short: `У${id}`, theory: { title, goal: 'g', blocks: [] } })
const mod = (id: string, title: string) => ({ id, title, emoji: '', description: '', lessons: [lesson(1, 'Первый'), lesson(2, 'Второй')] })
const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [
    mod('alphabet-progressive', 'Алфавит'), mod('intro', 'Знакомство'), mod('numbers', 'Числа'), mod('my-day', 'Мой день'),
    mod('city', 'По городу'), mod('city-food', 'Кафе и рынок'), mod('past-yesterday', 'Вчера'), mod('past-who', 'Кто это сделал'), mod('past-weekend', 'Выходные'), mod('plans-tomorrow', 'Завтра'),
    mod('plans-requests', 'Сделай, пожалуйста'), mod('plans-directions', 'Туда и обратно'), mod('plans-doctor', 'Врач и срочное'),
    mod('say-turns-out', 'Оказывается…'), mod('real-which', 'Который'), mod('cases', 'Падежи'), { id: 'my-vocabulary', title: 'Мой словарь', emoji: '', description: '', lessons: [] },
  ],
}

const PARTS = ['listen', 'read', 'write', 'speak'] as const
const PART_TASKS = 15, MIN_PART = 11, MIN_TOTAL = 48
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

async function setup(page: Page, opts: Partial<Pick<Server, 'attemptsLeft' | 'passedAt' | 'best' | 'dev'>> & { owner?: boolean; pro?: boolean; seed?: number } = {}) {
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
    passedExams: srv.passedAt ? { A1: '2026-11-01T10:00:00Z', A2: '2026-12-01T10:00:00Z', B1: '2026-12-05T10:00:00Z', B2: srv.passedAt } : { A1: '2026-11-01T10:00:00Z', A2: '2026-12-01T10:00:00Z', B1: '2026-12-05T10:00:00Z' },
  })
  const state = () => ({
    code: 'B2', passedAtUtc: srv.passedAt, attemptsLeft: srv.attemptsLeft, attemptsPerDay: 2, nextAttemptAtUtc: NEXT_DAY,
    mistakesAllowed: PART_TASKS - MIN_PART, tasks: 60, passXp: 800, last: null,
    byParts: {
      partTasks: PART_TASKS, minPerPart: MIN_PART, minTotal: MIN_TOTAL, keepDays: 7, resumeHours: 24, parts: standing(), total: total(),
      open: srv.open && { attemptId: srv.open.attemptId, seed: opts.seed ?? 777, round: srv.open.round, startedAtUtc: '2026-12-11T09:30:00Z', resumeUntilUtc: RESUME_UNTIL, parts: srv.open.parts },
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
    if (passed && !srv.passedAt) { srv.passedAt = PASSED_AT; xp = 800; srv.xp += 800 }
    return { finished: true, passed, xp }
  }
  await page.addInitScript(() => {
    const back = { visible: false, handler: null as null | (() => void) }
    ;(window as any).__back = back
    ;(window as any).__appEventsOn = true
    ;(window as any).__fast = true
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
  await page.route('**/api/miniapp/exam/a2', (r) => r.fulfill({ json: { state: { code: 'A2', passedAtUtc: '2026-12-01T10:00:00Z', attemptsLeft: 2, attemptsPerDay: 2, nextAttemptAtUtc: NEXT_DAY, mistakesAllowed: 4, tasks: 56, passXp: 400, last: null }, dev: false } }))
  await page.route('**/api/miniapp/exam/b2', (r) => r.fulfill({ json: { state: state(), dev: srv.dev } }))
  await page.route('**/api/miniapp/exam/b2/start', (r) => {
    if (srv.passedAt) return r.fulfill({ status: 409, json: { error: 'already_passed', state: state() } })
    if (srv.open) return r.fulfill({ json: { attemptId: srv.open.attemptId, state: state() } })
    if (srv.attemptsLeft <= 0) return r.fulfill({ status: 409, json: { error: 'no_attempts', state: state() } })
    srv.attemptsLeft--; srv.starts++
    srv.open = { attemptId: `attempt-${srv.starts}`, round: srv.rounds++, parts: nextParts().map((id) => ({ id, marks: [], done: false })) }
    return r.fulfill({ json: { attemptId: srv.open.attemptId, state: state() } })
  })
  await page.route('**/api/miniapp/exam/b2/save', (r) => {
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
  await page.route('**/api/miniapp/exam/b2/dev', (r) => {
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

const SHOTS = process.env.EXAM_B2_SHOTS ? resolve(process.env.EXAM_B2_SHOTS) : null
async function shot(page: Page, file: string) {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(450)
  await page.screenshot({ path: resolve(SHOTS, `${file}.png`) })
}

const exam = (page: Page) => page.evaluate(() => (window as any).__exam)
const geoOnly = (s: string) => s.replace(/[^Ⴀ-ჿ ]/g, '').replace(/\s+/g, ' ').trim()
const typeGeo = async (page: Page, word: string) => {
  for (const ch of [...geoOnly(word)]) {
    if (ch === ' ') await page.locator('.geo-keyboard button[aria-label="Пробел"]').click()
    else await page.locator('.geo-keyboard button', { hasText: new RegExp(`^${ch}$`) }).first().click()
  }
}

/** Выставить ответ на текущее задание настоящими нажатиями (без «Проверить»). */
async function fill(page: Page, right: boolean) {
  const t = (await exam(page)).task
  const tap = (id: string) => page.getByTestId(id).click()
  if (t.type === 'pick') {
    const n = (t.says ?? t.stations ?? t.cells ?? t.people ?? t.doors ?? t.pics).length
    const i = right ? t.answer : (t.answer + 1) % n
    await tap(`exam-option-${i}`)
    // в дверь входят вторым нажатием: первое — подойти и прочитать табличку
    if (t.kind === 'r-street') await tap(`exam-option-${i}`)
  } else if (t.type === 'map') {
    const figs = t.def.figs
    for (let i = 0; i < figs.length; i++) { await tap(`exam-fig-${figs[i].who}`); await tap(`exam-place-${figs[right ? i : (i + 1) % figs.length].place}`) }
  } else if (t.type === 'pencil') {
    const at = t.def.lines.map((l: any, i: number) => (!!l.lie === right ? i : -1)).filter((i: number) => i >= 0).slice(0, 4)
    for (const i of at) await tap(`exam-line-${i}`)
  } else if (t.type === 'torn') {
    for (const i of right ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0]) await tap(`exam-scrap-${i}`)
  } else if (t.type === 'tower') {
    for (const i of right ? [0, 1, 2, 3] : [3, 2, 1, 0]) await tap(`exam-block-${i}`)
  } else if (t.type === 'note') {
    for (const s of right ? t.def.sample : t.def.sample.slice(0, 1)) { await typeGeo(page, s.ka); await tap('exam-letter-add') }
  } else if (t.type === 'type') {
    await typeGeo(page, right ? t.answer : 'ა')
  } else if (t.type === 'build') {
    const words: string[] = right ? t.answers[0] : [t.tiles.find((w: string) => !t.answers[0].includes(w))]
    for (const w of words) await page.locator(`[data-testid="exam-tile"][data-word="${w}"]:not([disabled])`).first().click()
  } else {
    await tap(`exam-fix-word-${right ? t.at : (t.at + 1) % t.words.length}`)
    await typeGeo(page, t.answer)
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

/** Пройти часть: wrong — сколько первых одиночных заданий ответить с ошибкой. Возвращает id заданий. */
async function playPart(page: Page, part: string, wrong: number, each?: (t: any, i: number) => Promise<void>) {
  await expect(page.getByTestId('exam-part-intro')).toHaveAttribute('data-part', part)
  await page.getByTestId('exam-part-go').click()
  return playOn(page, part, wrong, each)
}
async function playOn(page: Page, part: string, wrong: number, each?: (t: any, i: number) => Promise<void>) {
  const ids: string[] = []
  let bad = 0
  for (;;) {
    await expect(page.getByTestId('exam-run')).toHaveAttribute('data-part', part)
    const { task: t, index } = await exam(page)
    if (each) await each(t, index)
    const right = !!t.group || bad >= wrong
    if (!right) bad++
    await answer(page, right)
    ids.push(t.id)
    const last = await page.getByTestId('exam-next').textContent()
    await next(page)
    if (last?.includes('К итогу')) break
    await expect(page.getByTestId('exam-run')).not.toHaveAttribute('data-index', String(index))
  }
  return ids
}

async function openExam(page: Page, query = '') {
  await page.goto(`/?playwright=1${query}`)
  await page.getByTestId('home-tab-course').click()
  await page.getByTestId('exam-card-B2').click()
  await expect(page.getByTestId('exam-intro')).toBeVisible()
}

/** Ничего не прокручивается и не обрезано: ни страница, ни середина экрана задания. */
async function expectNoScroll(page: Page, what: string) {
  const m = await page.evaluate(() => {
    const doc = document.scrollingElement!
    const body = document.querySelector('[data-testid="exam-body"], .xa-mid') as HTMLElement | null
    const foot = document.querySelector('.xa-foot')?.getBoundingClientRect()
    const kids = body ? [...body.children].filter((c) => (c as HTMLElement).offsetParent !== null && !(c.classList.contains('xa-grow') || c.classList.contains('xc-ghost'))) : []
    const lastBottom = kids.length ? Math.max(...kids.map((c) => c.getBoundingClientRect().bottom)) : 0
    // слово не вылезает из своего поля, строка заметки переносится, а не обрезается
    const cut = [...document.querySelectorAll('.xa-field, .xb-letter-shown p')].filter((x) => x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 3).map((x) => x.textContent)
    return {
      cut, doc: Math.max(doc.scrollHeight, document.body.scrollHeight) - window.innerHeight, wide: doc.scrollWidth - window.innerWidth,
      inner: body ? body.scrollHeight - body.clientHeight : 0,
      over: body && foot ? lastBottom - foot.top : 0,
      right: kids.length ? Math.max(...kids.map((c) => c.getBoundingClientRect().right)) - window.innerWidth : 0,
    }
  })
  expect.soft(m.cut, `${what}: текст обрезан`).toEqual([])
  expect.soft(m.doc, `${what}: страница выше окна`).toBeLessThanOrEqual(0)
  expect.soft(m.wide, `${what}: страница шире окна`).toBeLessThanOrEqual(0)
  expect.soft(m.inner, `${what}: середина не помещается`).toBeLessThanOrEqual(1)
  expect.soft(m.over, `${what}: задание залезает под кнопку`).toBeLessThanOrEqual(1)
  expect.soft(m.right, `${what}: задание шире окна`).toBeLessThanOrEqual(0)
}

test.describe.configure({ mode: 'parallel' })
const LAB = process.env.VITE_COURSE_LAB === '1'
const geo = /[Ⴀ-ჿ]/

test('сдача: карточка → один день → дверь была открыта → «У тебя B2», +800, «Что я умею на B2»', async ({ page }) => {
  test.setTimeout(400_000)
  test.skip(LAB, 'в сборке стенда карта включена владельцу сразу')
  const srv = await setup(page)
  await page.goto('/?playwright=1')
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('exam-card-B2')).toContainText('60 заданий')
  await page.getByTestId('exam-card-B2').click()
  await expect(page.getByTestId('exam-rules')).toContainText('11 верных, всего 48')
  await expect(page.getByTestId('exam-dev')).toHaveCount(0)
  await page.getByTestId('exam-start').click()
  expect(srv.starts).toBe(1)
  // табличка на двери — на заставке каждой части, и о ней нигде ни слова
  await expect(page.locator('.xc-cover')).toContainText('ღიაა')
  await playPart(page, 'listen', 1, async (t, i) => {
    expect(await page.getByTestId('exam-run').innerText(), `слушаю, задание ${i}`).not.toMatch(geo)
    const labels = await page.getByTestId('exam-run').locator('[aria-label], [title], [alt]').evaluateAll((els) => els.map((e) => `${e.getAttribute('aria-label')}${e.getAttribute('title')}${e.getAttribute('alt')}`).join())
    expect(labels).not.toMatch(geo)
  })
  await expect(page.getByTestId('exam-part-score')).toHaveText('Слушаю: 14 из 15')
  await page.getByTestId('exam-part-next').click()
  await expect(page.locator('.xc-cover')).toContainText('ღიაა')
  await playPart(page, 'read', 2)
  await page.getByTestId('exam-part-next').click()
  await playPart(page, 'write', 2)
  await page.getByTestId('exam-part-next').click()
  await playPart(page, 'speak', 2, async (t) => { if (t.type === 'build') await expect(page.getByTestId('exam-timer')).toBeVisible() })

  // развязка: дверь ведут пальцем вправо
  await expect(page.getByTestId('exam-door')).toContainText('Попробуй сам')
  const leaf = (await page.getByTestId('exam-door-leaf').boundingBox())!
  await page.mouse.move(leaf.x + 40, leaf.y + 160); await page.mouse.down(); await page.mouse.move(leaf.x + 90, leaf.y + 160); await page.mouse.move(leaf.x + 230, leaf.y + 160, { steps: 6 }); await page.mouse.up()
  for (const line of ['თურმე კარი ღია ყოფილა!', 'აი გასაღები, რომელსაც მე ვეძებდი.', 'უნდა გეთქვა!', 'მე მეძინა!', 'კარი ღიაა! მობრძანდით!']) {
    await expect(page.getByTestId('exam-door-line')).toHaveText(line)
    await expect(page.getByTestId('exam-door-line')).toHaveCSS('color', 'rgb(251, 246, 236)')
    await page.getByTestId('exam-door-next').click()
  }
  await expect(page.getByTestId('exam-passed-title')).toHaveText('У тебя B2')
  await expect(page.getByTestId('exam-score')).toHaveText('53 из 60')
  await expect(page.getByTestId('exam-xp')).toHaveText('+800')
  await expect(page.getByTestId('exam-can-do').locator('li')).toHaveCount(9)
  await expect(page.getByTestId('exam-last')).toContainText('последний рубеж')
  expect(srv.xp).toBe(920)
})

test('провал «Читаю» → «Собрание перенесли», развязка не раскрыта → пересдаётся только «Читаю», задания другие', async ({ page }) => {
  test.setTimeout(400_000)
  test.skip(LAB, 'в сборке стенда карта включена владельцу сразу')
  const srv = await setup(page)
  await openExam(page)
  await page.getByTestId('exam-start').click()
  await playPart(page, 'listen', 0)
  await page.getByTestId('exam-part-next').click()
  const first = await playPart(page, 'read', 5)
  await expect(page.getByTestId('exam-part-end')).toHaveAttribute('data-passed', '0')
  await page.getByTestId('exam-part-next').click()
  await playPart(page, 'write', 0)
  await page.getByTestId('exam-part-next').click()
  await playPart(page, 'speak', 0)
  await expect(page.getByTestId('exam-failed-title')).toHaveText('Собрание перенесли')
  await expect(page.getByTestId('exam-failed-text')).toContainText('Дверь так никто и не открыл')
  await expect(page.getByTestId('exam-door')).toHaveCount(0)
  await shot(page, 'failed')
  await page.getByTestId('exam-retry').click()
  expect(srv.starts).toBe(2)
  const second = await playPart(page, 'read', 0)
  expect(second.filter((id) => first.includes(id))).toEqual([])
  await page.getByTestId('exam-door-skip').click()
  await expect(page.getByTestId('exam-passed-title')).toHaveText('У тебя B2')
})

test('выход посреди «Кто где был» и продолжение; пятая ошибка посреди суда заканчивает часть', async ({ page }) => {
  test.setTimeout(400_000)
  test.skip(LAB, 'в сборке стенда карта включена владельцу сразу')
  await setup(page, { best: { listen: null, read: 13, write: 13, speak: null } })
  await openExam(page)
  await page.getByTestId('exam-start').click()
  await page.getByTestId('exam-part-go').click()
  for (let i = 0; i < 2; i++) { await answer(page, true); await next(page); await expect(page.getByTestId('exam-run')).toHaveAttribute('data-index', String(i + 1)) }
  const before = (await exam(page)).task
  expect(before.kind).toBe('l-map')
  // фигурку можно и перетащить; на занятое место встаёт новая, прежняя возвращается на полку
  const [a, b] = before.def.figs
  const from = (await page.getByTestId(`exam-fig-${a.who}`).boundingBox())!, to = (await page.getByTestId('exam-place-roof').boundingBox())!
  await page.mouse.move(from.x + 20, from.y + 20); await page.mouse.down(); await page.mouse.move(to.x + 30, to.y + 30, { steps: 8 }); await page.mouse.up()
  await expect(page.getByTestId(`exam-fig-${a.who}`)).toHaveAttribute('data-at', 'roof')
  await page.getByTestId(`exam-fig-${b.who}`).click(); await page.getByTestId(`exam-fig-${a.who}`).click()
  await expect(page.getByTestId(`exam-fig-${b.who}`)).toHaveAttribute('data-at', 'roof')
  await expect(page.getByTestId(`exam-fig-${a.who}`)).toHaveAttribute('data-at', '')
  await page.getByTestId('exam-exit').click()
  await page.getByTestId('exam-exit-leave').click()
  await page.getByTestId('exam-card-B2').click()
  await expect(page.getByTestId('exam-open-note')).toContainText('задание 3 из 15')
  await page.getByTestId('exam-start').click()
  await page.getByTestId('exam-part-go').click()
  expect((await exam(page)).task.id).toBe(before.id)
  await playOn(page, 'listen', 0)
  await page.getByTestId('exam-part-next').click()
  await page.getByTestId('exam-part-go').click()
  let bad = 0, court = 0
  for (;;) {
    const { task: t, index } = await exam(page)
    const wrong = t.kind === 's-court' || (!t.group && bad < 3)
    if (wrong) bad++
    if (t.kind === 's-court') court++
    await answer(page, !wrong)
    const last = await page.getByTestId('exam-next').textContent()
    if (last?.includes('К итогу')) break
    await next(page)
    await expect(page.getByTestId('exam-run')).not.toHaveAttribute('data-index', String(index))
  }
  expect([bad, court]).toEqual([5, 2])
  await expect(page.getByTestId('exam-part-lost')).toBeVisible()
})

test('кнопка B2 на карте и в списке открывает «Рубеж B2», а не A1', async ({ page }) => {
  test.skip(LAB, 'в сборке стенда карта включена владельцу сразу')
  await setup(page)
  await openExam(page)
  await expect(page.getByTestId('exam-intro')).toContainText('рубеж b2')
  await expect(page.getByTestId('exam-intro')).toContainText('Ключ от пекарни')
})

// Каждый вид задания каждой части на четырёх окнах: ничего не прокручивается и не заезжает под кнопку.
// На каждом окне — свой билет: так за один прогон проверяется больше запаса (5005 — с самой длинной строкой корректора).
for (const [w, h, seed] of [[390, 844, 777], [390, 700, 11], [390, 600, 222], [360, 560, 5005], [320, 600, 717]] as const) {
  test.describe(`${w}×${h}`, () => {
    test.use({ viewport: { width: w, height: h } })
    test(`все двадцать видов помещаются, ${w}×${h}`, async ({ page }) => {
      test.setTimeout(600_000)
      test.skip(LAB, 'в сборке стенда карта включена владельцу сразу')
      await setup(page, { seed })
      await openExam(page)
      if (SHOTS) await shot(page, `${w}x${h}-00-intro`)
      await page.getByTestId('exam-start').click()
      const kinds = new Set<string>(), seen = new Set<string>()
      for (const [k, part] of PARTS.entries()) {
        await expect(page.getByTestId('exam-part-intro')).toHaveAttribute('data-part', part)
        await expectNoScroll(page, `перед частью ${part}`)
        await shot(page, `${w}x${h}-${k + 1}00-${part}-intro`)
        await page.getByTestId('exam-part-go').click()
        let wrongs = 0
        for (;;) {
          const { task: t, index } = await exam(page)
          kinds.add(t.kind)
          const name = `${w}x${h}-${k + 1}${String(index + 1).padStart(2, '0')}-${t.kind}`
          await expect.soft(page.getByTestId('exam-prompt')).toBeVisible()
          if (SHOTS) await page.waitForTimeout(700)
          await expectNoScroll(page, `${t.kind} (${t.id})`)
          if (!seen.has(t.kind)) await shot(page, name)
          // по одной ошибке на вид, но не больше трёх на часть: снимаем и разбор ошибки
          const right = !!t.group || wrongs >= 3 || seen.has(t.kind)
          if (!right) wrongs++
          await fill(page, right)
          await expectNoScroll(page, `${t.kind} с ответом (${t.id})`)
          await shot(page, `${name}-b`)
          await page.getByTestId('exam-check').click()
          if (SHOTS) { await page.waitForTimeout(100); await shot(page, `${name}-c`) }
          const fb = page.getByTestId('exam-feedback')
          await expect(fb).toHaveAttribute('data-right', right ? '1' : '0')
          if (!right) await expect(page.getByTestId('exam-why')).not.toBeEmpty()
          await expect.poll(async () => { const b = (await fb.boundingBox())!; return Math.round(b.y + b.height) }).toBeLessThanOrEqual(h)
          await expect(page.getByTestId('exam-next')).toBeInViewport()
          if (t.type === 'note') await expectNoScroll(page, 'разбор заметки')
          await shot(page, `${name}-d`)
          seen.add(t.kind)
          const last = await page.getByTestId('exam-next').textContent()
          await next(page)
          if (last?.includes('К итогу')) break
          await expect(page.getByTestId('exam-run')).not.toHaveAttribute('data-index', String(index))
        }
        if (part !== 'speak') {
          await expect(page.getByTestId('exam-part-end')).toBeVisible()
          await expectNoScroll(page, `итог части ${part}`)
          await shot(page, `${w}x${h}-${k + 1}99-${part}-end`)
          await page.getByTestId('exam-part-next').click()
        }
      }
      expect(kinds.size).toBe(20)
      await expectNoScroll(page, 'дверь')
      await shot(page, `${w}x${h}-500-door`)
      await page.getByTestId('exam-door-push').click()
      for (let i = 0; i < 5; i++) { await expect(page.getByTestId('exam-door')).toHaveAttribute('data-line', String(i)); await expectNoScroll(page, `дверь, реплика ${i}`); await shot(page, `${w}x${h}-50${i + 1}-door`); await page.getByTestId('exam-door-next').click() }
      await expect(page.getByTestId('exam-passed')).toBeVisible()
      await shot(page, `${w}x${h}-600-passed`)
    })
  })
}
