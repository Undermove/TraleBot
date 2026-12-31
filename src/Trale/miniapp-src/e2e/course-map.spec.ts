import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

// Вкладка «Курс» как карта-путешествие. Пока её видит только владелец, включивший тумблер в админке
// (в тестах — ?coursemap=1). Станция собирается из настоящих модулей каталога, дом на её улице открывает
// настоящий урок, а после урока прогресс виден на улице и на карте. Всем остальным — прежний список модулей.

test.use({ viewport: { width: 390, height: 844 } })

const progress = {
  xp: 120, streak: 3, lastPlayedAtUtc: null, xpSpent: 20, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null,
  completedLessons: { 'alphabet-progressive': [1, 2], intro: [1], city: [91], imperfect: [1] } as Record<string, number[]>
}
const owner = {
  authenticated: true, isPro: true, isTrialActive: false, trialDaysLeft: 0, hasAccess: true, isOwner: true,
  level: 'beginner', vocabularyCount: 1, progress
}

const lesson = (id: number, title: string) => ({ id, title, short: `У${id}`, theory: { title, goal: 'g', blocks: [] } })
const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [
    { id: 'alphabet-progressive', title: 'Алфавит', emoji: '', description: '', lessons: [lesson(1, 'Первые буквы'), lesson(2, 'Ещё буквы')] },
    { id: 'intro', title: 'Знакомство', emoji: '', description: '', lessons: [lesson(1, 'Привет'), lesson(2, 'Как тебя зовут')] },
    { id: 'numbers', title: 'Числа', emoji: '', description: '', lessons: [lesson(91, 'Сколько стоит')] },
    { id: 'my-day', title: 'Мой день', emoji: '', description: '', lessons: [lesson(1, 'Утро'), lesson(2, 'Вечер')] },
    // Номера 91–93 — нарочно вне 1–15: уроки 1–15 настоящего модуля «По городу» открываются сразу игрой
    // (см. тест «Город» ниже), а эти сценарии проверяют обычный путь урока: теория → практика → итог.
    { id: 'city', title: 'Город', emoji: '', description: '', lessons: [lesson(91, 'Такси до центра'), lesson(92, 'Столик на двоих')] },
    // прежняя тема на станции без своих уроков («Как было раньше»): на улицах станций с новыми уроками старых тем нет
    { id: 'imperfect', title: 'Прошедшее длительное', emoji: '', description: '', lessons: [lesson(1, 'Куда'), lesson(2, 'Где')] },
    { id: 'my-vocabulary', title: 'Мой словарь', emoji: '', description: '', lessons: [] }
  ]
}

const question = {
  id: 'q1', questionType: 'sentence-builder', targetSentence: { ru: 'Я иду в дом' }, level: 1,
  correctOrder: ['მე', 'სახლში', 'მივდივარ'], chipPool: ['სახლში', 'ვარ', 'გახვედი'],
  presetPositions: [{ position: 0, token: 'მე' }, { position: 2, token: 'მივდივარ' }],
  hints: {}, lemma: '', question: 'Я иду в дом', options: [], answerIndex: 0, explanation: ''
}

async function setup(page: Page, who: typeof owner = owner, content: typeof catalog = catalog) {
  const taps: string[] = []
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
  await page.route('https://telegram.org/**', r => r.fulfill({ body: '', contentType: 'text/javascript' }))
  await page.route('**/api/miniapp/content', r => r.fulfill({ json: content }))
  await page.route('**/api/miniapp/me', r => r.fulfill({ json: who }))
  await page.route('**/api/miniapp/activity-days*', r => r.fulfill({ json: { dates: [] } }))
  await page.route('**/api/miniapp/plans', r => r.fulfill({ json: { plans: [{ id: 'Month', payloadId: 'p', stars: 100, durationDays: 30, title: '1 месяц', description: '30 дней' }] } }))
  await page.route('**/api/miniapp/vocabulary', r => r.fulfill({ json: { items: [], verbs: [], starterItems: [] } }))
  await page.route('**/api/miniapp/daily-task', r => r.fulfill({ status: 404, json: {} }))
  await page.route('**/api/miniapp/modules/*/lessons/*/questions', r => r.fulfill({ json: [question] }))
  await page.route('**/api/miniapp/progress/answer', r => r.fulfill({ json: { xpEarned: 0, progress: who.progress } }))
  await page.route('**/api/miniapp/app-events', r => {
    for (const e of r.request().postDataJSON().events) if (e.event === 'tap') taps.push(e.target)
    return r.fulfill({ status: 204 })
  })
  return { taps }
}

const map = <T>(page: Page, fn: string, ...args: unknown[]) =>
  page.evaluate(([f, a]) => (window as any).__courseMap.hooks[f as string](...(a as unknown[])), [fn, args]) as Promise<T>
const idle = (page: Page) => expect.poll(() => map<boolean>(page, 'busy'), { timeout: 15_000 }).toBe(false)
const state = async (page: Page, id: string) => (await map<{ id: string; done: number; total: number }[]>(page, 'state')).find((s) => s.id === id)!

async function openMap(page: Page, query = 'coursemap=1') {
  await page.goto(`/?playwright=1&${query}`)
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await idle(page)
}

async function shot(page: Page, name: string) {
  if (!process.env.COURSE_MAP_SHOTS) return
  const dir = resolve(process.env.COURSE_MAP_SHOTS)
  mkdirSync(dir, { recursive: true })
  await page.waitForTimeout(400)
  await page.screenshot({ path: resolve(dir, `${name}.png`) })
}

test('вкладка «Курс» — карта у любого человека, без параметров и тумблеров; ?coursemap=0 — прежний список', async ({ page }) => {
  await setup(page, { ...owner, isOwner: false })
  await page.goto('/?playwright=1')
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(page.locator('[data-testid^="module-tile-"]')).toHaveCount(0)

  await page.goto('/?playwright=1&coursemap=0')
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('module-tile-intro')).toBeVisible()
  await expect(page.getByTestId('course-map')).toHaveCount(0)
})

test('карта: станция показывает настоящий прогресс модуля, транспорт едет к выбранной', async ({ page }) => {
  const { taps } = await setup(page)
  await openMap(page)

  // Открывается на начатой станции: «Знакомлюсь» = Знакомство (2 урока) + Числа (1), пройден один.
  expect(await map(page, 'at')).toBe('meet')
  const board = page.getByTestId('course-map-board')
  await expect(board).toContainText('Знакомлюсь')
  await expect(page.getByTestId('course-map-go')).toContainText('1 из 3')
  // Шапка: стрик и опыт (заработанный минус потраченный), панель вкладок на месте и не перекрыта картой.
  await expect(page.locator('.cm-stats')).toContainText('3')
  await expect(page.locator('.cm-stats')).toContainText('100')
  const tabTop = (await page.getByTestId('home-tabs').boundingBox())!.y
  const card = (await board.boundingBox())!
  expect(card.y + card.height).toBeLessThanOrEqual(tabTop)
  expect(await state(page, 'read')).toMatchObject({ done: 2, total: 2 })
  await shot(page, '1-map-start')

  // Тап по соседней станции: транспорт едет туда, карточка показывает её.
  const before = await map<{ vehicle: number[] }>(page, 'layout')
  const at = await map<[number, number]>(page, 'puck', 'day')
  await page.mouse.click(at[0], at[1])
  await expect.poll(() => map(page, 'at')).toBe('day')
  await idle(page)
  await expect(board).toContainText('Мой день')
  await expect(page.getByTestId('course-map-go')).toContainText('0 из 2')
  await expect(page.getByTestId('course-map-go')).toContainText('Начать')
  // Транспорт приехал: стоит у выбранной станции, над карточкой.
  const where = await map<{ vehicle: number[]; selected: number[] }>(page, 'layout')
  expect(Math.abs(where.vehicle[1] - where.selected[1])).toBeLessThan(80)
  expect(where.vehicle[1]).toBeLessThan((await board.boundingBox())!.y)
  expect(before.vehicle).not.toEqual(where.vehicle)
  await shot(page, '2-station-selected')

  // Пройденная станция показывает «всё пройдено».
  await page.evaluate(() => (window as any).__courseMap.hooks.go('read'))
  await idle(page)
  await expect(board).toContainText('Читаю')
  await expect(page.getByTestId('course-map-go')).toContainText('2 из 2')

  // Арка рубежа A1: экзамен открыт, кнопка ведёт к нему (сам экзамен — в exam.spec.ts).
  await page.evaluate(() => (window as any).__courseMap.hooks.go('exam-A1'))
  await idle(page)
  await expect(board).toContainText('Рубеж A1')
  await expect(page.getByTestId('course-map-go')).toBeEnabled()
  await expect(page.getByTestId('course-map-go')).toContainText('Сдать рубеж')
  // Арка рубежа A2: экзамен тоже открыт (сам экзамен — в exam-a2.spec.ts).
  await page.evaluate(() => (window as any).__courseMap.hooks.go('exam-A2'))
  await idle(page)
  await expect(board).toContainText('Рубеж A2')
  await expect(board).toContainText('Дальше Мцхета и Кутаиси')
  await expect(page.getByTestId('course-map-go')).toContainText('Сдать рубеж')
  // Арка рубежа B1: экзамен открыт, когда влиты все модули B1 (сам экзамен — в exam-b1.spec.ts).
  await page.evaluate(() => (window as any).__courseMap.hooks.go('exam-B1'))
  await idle(page)
  await expect(board).toContainText('Рубеж B1')
  await expect(board).toContainText('Дальше горы')
  await expect(page.getByTestId('course-map-go')).toContainText('Сдать рубеж')
  // Арка рубежа B2: экзамен открыт, когда влиты все модули B2 (сам экзамен — в exam-b2.spec.ts).
  await page.evaluate(() => (window as any).__courseMap.hooks.go('exam-B2'))
  await idle(page)
  await expect(board).toContainText('Рубеж B2')
  await expect(board).toContainText('конец линии')
  await expect(board).not.toContainText(/скоро/i)
  await expect(page.getByTestId('course-map-go')).toContainText('Сдать рубеж')

  // Запретов нет: на станцию любого уровня можно зайти.
  await page.evaluate(() => (window as any).__courseMap.hooks.go('before'))
  await idle(page)
  await page.getByTestId('course-map-go').click()
  await expect(page.getByTestId('course-street')).toBeVisible()
  await idle(page)
  await expect(page.getByTestId('course-street')).toContainText('Прошедшее длительное')
  

  await expect.poll(() => taps).toEqual(expect.arrayContaining(['cmap-open', 'cmap-station-day', 'cmap-street-before']))
})

// Раньше кнопка любой неизвестной карте арки открывала «Рубеж A1»: у каждой арки должен открываться свой рубеж.
for (const code of ['A1', 'A2', 'B1', 'B2']) test(`карта: «Сдать рубеж» у арки ${code} открывает рубеж ${code}`, async ({ page }) => {
  await setup(page)
  const asked: string[] = []
  await page.route('**/api/miniapp/exam/**', r => { asked.push(new URL(r.request().url()).pathname.split('/exam/')[1]); return r.fulfill({ status: 500, json: {} }) })
  await openMap(page)
  await page.evaluate((c) => (window as any).__courseMap.hooks.go(`exam-${c}`), code)
  await idle(page)
  await page.getByTestId('course-map-go').click()
  await expect.poll(() => asked[0]).toBe(code.toLowerCase())
})

// Тап по станции, у которой уже стоит транспорт, ведёт внутрь — как кнопка карточки; раньше станция только подпрыгивала.
test('карта: тап по станции, где стоит транспорт, открывает её улицу', async ({ page }) => {
  const { taps } = await setup(page)
  await openMap(page)
  expect(await map(page, 'at')).toBe('meet')
  await idle(page)
  const here = await map<[number, number]>(page, 'puck', 'meet')
  await page.mouse.click(here[0], here[1])
  await expect(page.getByTestId('course-street')).toBeVisible()
  await expect.poll(() => taps).toEqual(expect.arrayContaining(['cmap-tapin-meet', 'cmap-street-meet']))
})

// Тап, который iOS не превращает в click (палец съехал на несколько точек, или тап пришёл, пока камера ещё едет):
// карта читает тап из pointerdown/pointerup сама. Табличка точки тоже ведёт к своей точке. Карточка говорит, чему научит точка.
test('карта: тап со сдвигом пальца и во время езды попадает в точку; табличка ведёт к своей точке', async ({ page }) => {
  await setup(page)
  await openMap(page)
  const board = page.getByTestId('course-map-board')
  // только pointer-события, без click — как на iOS, когда click съеден; палец съехал на 9 px
  const tapNoClick = async (x: number, y: number, dx = 9) => page.evaluate(([x, y, dx]) => {
    const v = document.querySelector('[data-cm="view"]')!, o = { bubbles: true, pointerId: 7, isPrimary: true, pointerType: 'touch', button: 0 }
    v.dispatchEvent(new PointerEvent('pointerdown', { ...o, clientX: x, clientY: y }))
    v.dispatchEvent(new PointerEvent('pointerup', { ...o, clientX: x + dx, clientY: y - dx / 2 }))
  }, [x, y, dx])
  const at = await map<[number, number]>(page, 'puck', 'day')
  await tapNoClick(at[0], at[1])
  await expect.poll(() => map(page, 'at')).toBe('day')
  await idle(page)
  await expect(board).toContainText('Научишься')
  // тап во время езды: транспорт ещё едет к «Знакомлюсь», а палец уже снова на «Мой день»
  await page.evaluate(() => (window as any).__courseMap.hooks.go('meet'))
  await page.waitForTimeout(150)
  const back = await map<[number, number]>(page, 'puck', 'day')
  await tapNoClick(back[0], back[1], 4)
  await expect.poll(() => map(page, 'at'), { timeout: 15_000 }).toBe('day')
  await idle(page)
  await page.evaluate(() => (window as any).__courseMap.hooks.go('meet'))
  await idle(page)
  // свайп — не тап: палец ушёл далеко
  const far = await map<[number, number]>(page, 'puck', 'day')
  await tapNoClick(far[0], far[1], 60)
  await page.waitForTimeout(400)
  expect(await map(page, 'at')).toBe('meet')
  // табличка точки кликабельна и ведёт к своей точке
  const pt = await map<[number, number] | null>(page, 'point', 'day')
  expect(pt).not.toBeNull()
  await page.mouse.click(pt![0], pt![1])
  await expect.poll(() => map(page, 'at')).toBe('day')
})

test('улица: дом открывает настоящий урок, после урока прогресс виден на улице и на карте', async ({ page }) => {
  const { taps } = await setup(page)
  const after = { ...progress, xp: 140, completedLessons: { ...progress.completedLessons, city: [91, 92] } }
  let completed: any = null
  await page.route('**/api/miniapp/progress/lesson-complete', async r => {
    completed = r.request().postDataJSON()
    await r.fulfill({ json: { xpEarned: 20, progress: after } })
  })
  await openMap(page)

  // «Город»: дома улицы — уроки его модуля (здесь — обычные уроки каталога, без своей игры).
  await page.evaluate(() => (window as any).__courseMap.hooks.go('city'))
  await idle(page)
  await expect(page.getByTestId('course-map-go')).toContainText('1 из 2')
  await page.getByTestId('course-map-go').click()
  const street = page.getByTestId('course-street')
  await expect(street).toBeVisible()
  await idle(page)
  // Дома — настоящие уроки модуля станции, по порядку, за ними — прежние модули по теме; следующий урок — «Столик на двоих».
  await expect(page.getByTestId('course-house-0')).toHaveAttribute('data-state', 'done')
  await expect(page.getByTestId('course-house-1')).toHaveAttribute('data-state', 'next')
  await expect(page.getByTestId('course-street-title')).toContainText('Столик на двоих')
  await shot(page, '3-street')

  // дом выбирают первым тапом и открывают вторым — сразу, не дожидаясь, пока улица доедет; сдвиг пальца на 9 px — всё ещё тап
  await page.getByTestId('course-house-0').click({ force: true })   // дома на улице всегда чуть дышат: «стабильными» они не бывают
  const h1 = (await page.getByTestId('course-house-1').boundingBox())!
  await page.mouse.move(h1.x + h1.width / 2, h1.y + h1.height / 2); await page.mouse.down(); await page.mouse.move(h1.x + h1.width / 2 + 9, h1.y + h1.height / 2, { steps: 3 }); await page.mouse.up()
  await expect(page.getByTestId('course-street-title')).toContainText('Столик на двоих')
  await page.getByTestId('course-house-1').click({ force: true })
  // Настоящий экран урока — тот же, что из списка уроков модуля.
  await expect(page.getByRole('button', { name: /к практике/i })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByTestId('course-map')).toHaveCount(0)
  expect(await page.evaluate(() => (window as any).__courseMap)).toBeUndefined()
  await page.getByRole('button', { name: /к практике/i }).click()
  await page.getByRole('button', { name: 'სახლში' }).click()
  await page.getByRole('button', { name: /Проверить/i }).click()
  await page.getByRole('button', { name: /Далее/i }).click()
  await expect.poll(() => completed).toMatchObject({ moduleId: 'city', lessonId: 92 })

  // С итога урока — обратно на улицу станции: дом урока оживает, счёт растёт.
  await page.getByRole('button', { name: /к карте уроков/i }).first().click()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(street).toBeVisible()
  await expect(page.getByTestId('course-house-1')).toHaveAttribute('data-state', 'done', { timeout: 10_000 })
  await shot(page, '4-after-lesson')

  // Это был последний урок станции: карта сама поднимается и празднует, у станции два урока из двух.
  await expect(page.locator('.cm-fete')).toBeVisible({ timeout: 10_000 })
  await expect(page.locator('.cm-fete')).toContainText('Станция пройдена')
  await shot(page, '5-station-done')
  await idle(page)
  await expect(page.getByTestId('course-map-go')).toContainText('2 из 2')
  expect(await state(page, 'city')).toMatchObject({ done: 2, total: 2 })

  await expect.poll(() => taps).toEqual(expect.arrayContaining(['cmap-street-city', 'cmap-lesson-city']))
})

// «Назад» посреди занятия, начатого с улицы, возвращает к домикам станции, а не на стартовый экран урока.
test('«Назад» из занятия — на улицу станции, к домикам', async ({ page }) => {
  await setup(page)
  await openMap(page)
  await page.evaluate(() => (window as any).__courseMap.hooks.go('city'))
  await idle(page)
  await page.getByTestId('course-map-go').click()
  await expect(page.getByTestId('course-street')).toBeVisible()
  await idle(page)
  await page.getByTestId('course-house-1').click({ force: true })
  await page.getByTestId('course-house-1').click({ force: true })
  await page.getByRole('button', { name: /к практике/i }).click()
  await expect(page.getByRole('button', { name: 'სახლში' })).toBeVisible()
  await page.evaluate(() => (window as any).__back.handler())
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(page.getByTestId('course-street')).toBeVisible()
  await expect(page.getByRole('button', { name: /к практике/i })).toHaveCount(0)
})

// Карта не говорит «строим», «скоро», «в разработке», «экзамен готовится» и не ставит краны с лесами: раздел есть — и есть.
const NO_PROMISES = /строим|строит|скоро|в разработке|готовится|готовим|старая тема|старые темы/i
const full = { ...catalog, modules: [...catalog.modules,
  { id: 'aorist', title: 'Аорист', emoji: '', description: '', lessons: [lesson(1, 'Вчера'), lesson(2, 'Позавчера')] },
  { id: 'imperfect', title: 'Имперфект', emoji: '', description: '', lessons: [lesson(1, 'Раньше')] }] }

test('карта без стройки: ни пометок «строим / скоро / готовится», ни кранов; станция с прежними модулями — обычная станция', async ({ page }) => {
  test.setTimeout(120_000)
  await setup(page, { ...owner, progress: { ...progress, completedLessons: { ...progress.completedLessons, aorist: [1] } } }, full)
  await openMap(page)
  // «в работе у ученика» — начатые и не законченные станции; у «Что было» своих уроков нет, её уроки — модуль «Аорист».
  expect(await map(page, 'works')).toEqual(['meet', 'city', 'past'])
  await shot(page, 'clean-1-batumi')
  const root = page.getByTestId('course-map')
  for (const [id, name] of [['day', ''], ['exam-A1', ''], ['city', 'clean-2-tbilisi'], ['past', 'clean-4-station-with-themes'], ['plans', ''], ['exam-A2', 'clean-5-arch-a2'], ['before', 'clean-3-far'], ['like', ''], ['if', ''], ['exam-B1', 'clean-10-arch-b1'], ['say', 'clean-8-say'], ['real', 'clean-9-real'], ['mind', 'clean-6-empty-station'], ['exam-B2', 'clean-11-arch-b2']]) {
    await page.evaluate((st) => (window as any).__courseMap.hooks.go(st), id)
    await idle(page)
    await expect(root).not.toContainText(NO_PROMISES)
    if (name) await shot(page, name)
  }

  // «Что было»: обычная карточка с прогрессом и кнопкой; улица — её уроки, счёт по ним.
  await page.evaluate(() => (window as any).__courseMap.hooks.go('past'))
  await idle(page)
  const board = page.getByTestId('course-map-board')
  await expect(board).toContainText('Что было')
  await expect(page.getByTestId('course-map-go')).toContainText('Продолжить')
  await expect(page.getByTestId('course-map-go')).toContainText('1 из 2')
  expect(await map<number>(page, 'arc', 'past')).toBeCloseTo(0.5, 1)
  await page.getByTestId('course-map-go').click()
  const street = page.getByTestId('course-street')
  await expect(street).toBeVisible()
  await idle(page)
  const houses = await page.evaluate(() => (window as any).__courseMap.hooks.street().houses())
  expect(houses.map((h: any) => [h.kind, h.moduleId])).toEqual([['exit', 'aorist']])
  await expect(page.getByTestId('course-street-title')).toContainText('Аорист')
  await expect(street).not.toContainText(NO_PROMISES)
  await shot(page, 'clean-7-street-themes')
})

test('станция без единого модуля: название и что умеешь, без кнопки и без улицы', async ({ page }) => {
  await setup(page)
  await openMap(page)
  const board = page.getByTestId('course-map-board')
  await page.evaluate(() => (window as any).__courseMap.hooks.go('mind'))
  await idle(page)
  await expect(board).toContainText('Моё мнение')
  await expect(board).toContainText('докажу своё')
  await expect(page.getByTestId('course-map-go')).toBeHidden()
  await expect(page.getByTestId('course-street')).toHaveCount(0)
  await expect(board).not.toContainText(NO_PROMISES)
  // новая станция B2 «Читаю настоящее» — так же
  await page.evaluate(() => (window as any).__courseMap.hooks.go('real'))
  await idle(page)
  await expect(board).toContainText('Читаю настоящее')
  await expect(board).toContainText('Прочитаю объявления и новости')
  await expect(page.getByTestId('course-map-go')).toBeHidden()
  await expect(page.getByTestId('course-street')).toHaveCount(0)
  await expect(board).not.toContainText(NO_PROMISES)
  // новая станция B1 «Нравится и нужно»: её модули ещё строятся и в каталог не попадают, старой темы в каталоге нет —
  // станция стоит на карте с названием и обещанием, без кнопки и без улицы, и карта не ломается
  await page.evaluate(() => (window as any).__courseMap.hooks.go('like'))
  await idle(page)
  await expect(board).toContainText('Нравится и нужно')
  await expect(board).toContainText('Скажу, что нравится и что нужно')
  await expect(page.getByTestId('course-map-go')).toBeHidden()
  await expect(page.getByTestId('course-street')).toHaveCount(0)
  await expect(board).not.toContainText(NO_PROMISES)
})

// Урок запущен не с улицы станции (ссылкой из пуша — так же его открывают «Сегодня» и задание дня).
const longCity = { ...catalog, modules: catalog.modules.map((m) => m.id === 'city' ? { ...m, lessons: [...m.lessons, lesson(93, 'Счёт, пожалуйста')] } : m) }

async function lessonByLink(page: Page, query: string) {
  await setup(page, owner, longCity)
  const after = { ...progress, xp: 140, completedLessons: { ...progress.completedLessons, city: [91, 92] } }
  await page.route('**/api/miniapp/progress/lesson-complete', r => r.fulfill({ json: { xpEarned: 20, progress: after } }))
  await page.goto(`/?playwright=1&${query}&moduleId=city&lessonId=92`)
  await page.getByRole('button', { name: 'სახლში' }).click()
  await page.getByRole('button', { name: /Проверить/i }).click()
  await page.getByRole('button', { name: /Далее/i }).click()
  await page.getByRole('button', { name: /к карте уроков/i }).first().click()
}

test('урок не с улицы: «к карте уроков» ведёт на новую карту, и прирост станции случается на глазах', async ({ page }) => {
  await lessonByLink(page, 'coursemap=1')
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(page.getByTestId('home-tab-course')).toHaveAttribute('aria-selected', 'true')
  // Карта открыта сверху, у станции этого модуля.
  expect(await map(page, 'at')).toBe('city')
  expect(await map(page, 'where')).toBe('map')
  // Она началась с «как было» (один урок из трёх) и через мгновение сделала «пульк»: счёт вырос у неё на глазах,
  // от станции пошли кольца, дуга на шайбе доросла.
  await expect.poll(async () => (await state(page, 'city')).done).toBe(2)
  expect(await map(page, 'gains')).toEqual([{ id: 'city', from: 1, to: 2 }])
  expect(await map(page, 'pulses')).toBe(1)
  await shot(page, '9-gain-pulse')
  await idle(page)
  await expect.poll(async () => Math.abs((await map<number>(page, 'arc', 'city')) - 2 / 3)).toBeLessThan(0.02) // пружина дуги успокоилась на двух третях
  await expect(page.getByTestId('course-map-go')).toContainText('2 из 3')
  await expect(page.getByTestId('course-map-go')).toContainText('Урок 3')
  // Шайба станции стоит над карточкой, не под ней.
  const where = await map<{ selected: number[] }>(page, 'layout')
  expect(where.selected[1]).toBeLessThan((await page.getByTestId('course-map-board').boundingBox())!.y)
  await expect(page.locator('.cm-fete')).toBeHidden()

  // Прирост показан один раз: при следующем открытии карта просто стоит на станции.
  await page.getByTestId('home-tab-vocab').click()
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  expect(await map(page, 'at')).toBe('city')
  expect(await state(page, 'city')).toMatchObject({ done: 2, total: 3 })
  await page.waitForTimeout(1200)
  expect(await map(page, 'gains')).toEqual([])
  expect(await map(page, 'pulses')).toBe(0)
})

// «Следующий урок» с итога идёт через улицу станции: пройденный дом загорается, улица переезжает к следующему уроку.
async function toResult(page: Page, query: string) {
  await setup(page, owner, longCity)
  const after = { ...progress, xp: 140, completedLessons: { ...progress.completedLessons, city: [91, 92] } }
  await page.route('**/api/miniapp/progress/lesson-complete', r => r.fulfill({ json: { xpEarned: 20, progress: after } }))
  await page.goto(`/?playwright=1&${query}&moduleId=city&lessonId=92`)
  await page.getByRole('button', { name: 'სახლში' }).click()
  await page.getByRole('button', { name: /Проверить/i }).click()
  await page.getByRole('button', { name: /Далее/i }).click()
}

test('«следующий урок» с итога: дом загорается, улица едет к следующему, и урок открывается сам', async ({ page }) => {
  await toResult(page, 'coursemap=1')
  await page.getByRole('button', { name: /следующий урок/i }).click()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(page.getByTestId('course-street')).toBeVisible()
  await expect(page.getByTestId('course-house-1')).toHaveAttribute('data-state', 'done', { timeout: 10_000 })
  await expect(page.getByTestId('course-street-title')).toContainText('Счёт, пожалуйста', { timeout: 10_000 })
  expect(await map(page, 'gains')).toEqual([{ id: 'city', from: 1, to: 2 }])
  // Дальше человек ничего не нажимает.
  await expect(page.getByRole('button', { name: /к практике/i })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText('Счёт, пожалуйста').first()).toBeVisible()
})

test('«следующий урок»: касание посреди переезда останавливает — человек остаётся на улице', async ({ page }) => {
  await toResult(page, 'coursemap=1')
  await page.getByRole('button', { name: /следующий урок/i }).click()
  await expect(page.getByTestId('course-house-1')).toHaveAttribute('data-state', 'done', { timeout: 15_000 })
  await page.mouse.click(195, 150)
  await idle(page)
  await page.waitForTimeout(1500)
  await expect(page.getByTestId('course-street')).toBeVisible()
  await page.getByTestId('course-street-go').click()
  await expect(page.getByRole('button', { name: /к практике/i })).toBeVisible({ timeout: 10_000 })
})

const many = (from: number, n: number) => Array.from({ length: n }, (_, i) => lesson(from + i, `Урок ${from + i}`))
const withModules = (m: Record<string, ReturnType<typeof many>>): typeof catalog => ({ ...catalog, modules: catalog.modules.map((x) => (m[x.id] ? { ...x, lessons: m[x.id] } : x)) })
/** Последний вопрос урока отвечен верно: экран итога. completed — что пройдено до урока. */
async function finish(page: Page, content: typeof catalog, completed: Record<string, number[]>, moduleId: string, lessonId: number, who = owner) {
  await setup(page, { ...who, progress: { ...progress, completedLessons: completed } }, content)
  const after = { ...progress, xp: 140, completedLessons: { ...completed, [moduleId]: [...(completed[moduleId] ?? []), lessonId] } }
  await page.route('**/api/miniapp/progress/lesson-complete', r => r.fulfill({ json: { xpEarned: 20, progress: after } }))
  await page.goto(`/?playwright=1&coursemap=1&moduleId=${moduleId}&lessonId=${lessonId}`)
  await page.getByRole('button', { name: 'სახლში' }).click()
  await page.getByRole('button', { name: /Проверить/i }).click()
  await page.getByRole('button', { name: /Далее/i }).click()
}
const ids = (from: number, n: number) => many(from, n).map((l) => l.id)

const beforeDay = { 'alphabet-progressive': [1, 2], intro: [1, 2], numbers: [91] }

test('«следующий урок» у длинного модуля: урок второй части загорается на своей улице, а не на первой', async ({ page }) => {
  await finish(page, withModules({ 'my-day': many(901, 30) }), { ...beforeDay, 'my-day': ids(901, 20) }, 'my-day', 921)
  await page.getByRole('button', { name: /следующий урок/i }).click()
  await expect(page.getByTestId('course-house-5')).toHaveAttribute('data-state', 'done', { timeout: 15_000 })
  expect(await map(page, 'gains')).toEqual([{ id: 'day-2', from: 5, to: 6 }])
  await expect(page.getByRole('button', { name: /к практике/i })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText('Урок 922').first()).toBeVisible()
})

test('последний урок улицы: праздник на карте, транспорт едет к следующей станции, и там открывается урок', async ({ page }) => {
  test.setTimeout(60_000)
  await finish(page, withModules({ 'my-day': many(901, 30) }), { ...beforeDay, 'my-day': ids(901, 14) }, 'my-day', 915)
  await page.getByRole('button', { name: /следующий урок/i }).click()
  await expect(page.locator('.cm-fete')).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('.cm-fete')).toContainText('Станция пройдена')
  await shot(page, '10-onward-fete')
  await expect.poll(() => map(page, 'at'), { timeout: 15_000 }).toBe('day-2')
  await expect(page.getByTestId('course-street')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByRole('button', { name: /к практике/i })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText('Урок 916').first()).toBeVisible()
})

test('последний урок уровня: кнопка «дальше», праздник — и карта встаёт у арки рубежа, ничего не открывая', async ({ page }) => {
  test.setTimeout(60_000)
  await finish(page, withModules({ 'my-day': many(901, 2) }), { 'alphabet-progressive': [1, 2], intro: [1, 2], numbers: [91], 'my-day': [901] }, 'my-day', 902)
  await page.getByRole('button', { name: /дальше/i }).click()
  await expect(page.locator('.cm-fete')).toBeVisible({ timeout: 15_000 })
  await expect.poll(() => map(page, 'at'), { timeout: 15_000 }).toBe('exam-A1')
  await idle(page)
  await page.waitForTimeout(1500)
  expect(await map(page, 'where')).toBe('map')
  await expect(page.getByTestId('course-map-go')).toContainText(/рубеж/i)
  await shot(page, '12-onward-exam')
})

test('«следующий урок» платный, а доступа нет: поверх улицы — экран покупки, урок не открывается', async ({ page }) => {
  await setup(page, { ...owner, isPro: false, hasAccess: false })
  await openMap(page)
  await page.evaluate(() => (window as any).__courseMap.hooks.go('city'))
  await idle(page)
  await page.getByTestId('course-map-go').click()
  await idle(page)
  await page.evaluate(() => (window as any).__courseMap.onward({ moduleId: 'city', lessonId: 91 }))
  await expect(page.getByRole('dialog', { name: 'Про-доступ' })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByTestId('course-street')).toBeVisible()
  await expect(page.getByRole('button', { name: /к практике/i })).toHaveCount(0)
})

test('карта выключена: «следующий урок» с итога сразу открывает урок', async ({ page }) => {
  await toResult(page, 'coursemap=0')
  await page.getByRole('button', { name: /следующий урок/i }).click()
  await expect(page.getByRole('button', { name: /к практике/i })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByTestId('course-map')).toHaveCount(0)
})

test('карта выключена: тот же путь ведёт в прежний список уроков модуля', async ({ page }) => {
  await lessonByLink(page, 'coursemap=0')
  await expect(page.getByTestId('lesson-btn-93')).toBeVisible()
  await expect(page.getByTestId('course-map')).toHaveCount(0)
})

test('платный урок без доступа: с улицы, как и везде, открывается экран покупки', async ({ page }) => {
  await setup(page, { ...owner, isPro: false, hasAccess: false })
  await openMap(page)
  await page.getByTestId('course-map-go').click()
  await expect(page.getByTestId('course-street')).toBeVisible()
  await idle(page)
  await page.getByTestId('course-street-go').click()
  await expect(page.getByRole('dialog', { name: 'Про-доступ' })).toBeVisible()
  // Урок не открылся: под экраном покупки — та же улица.
  await expect(page.getByTestId('course-street')).toBeVisible()
  await expect(page.getByRole('button', { name: /к практике/i })).toHaveCount(0)
})

test('тема на улице: дом ведёт в прежний модуль целиком, «Назад» возвращает на улицу станции', async ({ page }) => {
  const { taps } = await setup(page)
  await openMap(page)
  await page.evaluate(() => (window as any).__courseMap.hooks.go('before'))
  await idle(page)
  await page.getByTestId('course-map-go').click()
  await expect(page.getByTestId('course-street')).toBeVisible()
  await idle(page)
  // У станции «Как было раньше» своих уроков нет: на её улице одна прежняя тема (пройден 1 урок из 2).
  const houses = await page.evaluate(() => (window as any).__courseMap.hooks.street().houses())
  expect(houses.map((h: any) => [h.kind, h.moduleId])).toEqual([['exit', 'imperfect']])
  await page.evaluate(() => (window as any).__courseMap.hooks.street().focus(0))
  await expect(page.getByTestId('course-street-title')).toContainText('Прошедшее длительное')
  await expect(page.getByTestId('course-street-go')).toHaveText('Продолжить тему')
  await page.getByTestId('course-street-go').click()
  // Прежний экран модуля со всеми его уроками.
  await expect(page.getByTestId('lesson-btn-1')).toBeVisible()
  await expect(page.getByTestId('lesson-btn-2')).toBeVisible()
  await page.evaluate(() => (window as any).__back.handler?.())
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(page.getByTestId('course-street')).toBeVisible()
  await expect(page.getByTestId('course-street-title')).toContainText('Прошедшее длительное')
  await expect.poll(() => taps).toEqual(expect.arrayContaining(['cmap-old-before']))
})

test('«что нового» про карту: один раз, с одной кнопкой, которая ведёт на карту', async ({ page }) => {
  const { taps } = await setup(page)
  await page.goto('/?playwright=1&coursemap=1&mapnews=1')
  const news = page.getByTestId('course-map-news')
  await expect(news).toBeVisible()
  await expect(news.getByRole('button')).toHaveCount(2) // крестик и одна кнопка действия
  await shot(page, '6-news')
  await page.getByTestId('course-map-news-go').click()
  await expect(news).toHaveCount(0)
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect.poll(() => taps).toContain('cmap-news-go')
  // Второй раз не показывается.
  await page.goto('/?playwright=1&coursemap=1&mapnews=1')
  await expect(page.getByTestId('dashboard-today')).toBeVisible()
  await expect(news).toHaveCount(0)
})

test('экран снят — карта не работает: кадры остановлены, холст освобождён', async ({ page }) => {
  await setup(page)
  await openMap(page)
  await page.evaluate(() => {
    const raf = window.requestAnimationFrame.bind(window)
    ;(window as any).__frames = 0
    window.requestAnimationFrame = (cb) => raf((t) => { (window as any).__frames++; cb(t) })
  })
  await page.getByTestId('home-tab-vocab').click()
  await expect(page.getByTestId('course-map')).toHaveCount(0)
  await expect(page.locator('.cm-root canvas')).toHaveCount(0)
  expect(await page.evaluate(() => (window as any).__courseMap)).toBeUndefined()
  await page.waitForTimeout(600)
  const a = await page.evaluate(() => (window as any).__frames)
  await page.waitForTimeout(800)
  const b = await page.evaluate(() => (window as any).__frames)
  // Сама карта кадров больше не просит (остальное приложение в покое их тоже не просит).
  expect(b - a).toBeLessThan(5)
})

// Служебная панель есть только в сборке стенда: VITE_COURSE_LAB=1 PLAYWRIGHT_PORT=… npx playwright test course-map
const LAB = process.env.VITE_COURSE_LAB === '1'

test('в обычной сборке служебной панели нет', async ({ page }) => {
  test.skip(LAB, 'это сборка стенда')
  await setup(page)
  await openMap(page)
  await expect(page.getByTestId('course-map-lab')).toHaveCount(0)
  expect(await page.evaluate(() => (window as any).__courseMap.lab)).toBeUndefined()
})

test('стенд: кнопки «сдать рубеж», «закрыть станцию кроме последнего урока», «сбросить»', async ({ page }) => {
  test.skip(!LAB, 'только в сборке стенда')
  await setup(page)
  // Рубеж A1 на стенде настоящий: кнопки панели ходят на сервер, сдача приходит в прогрессе.
  let passedAt: string | null = null
  const withExam = () => ({ ...owner, progress: { ...progress, passedExams: passedAt ? { A1: passedAt } : {} } })
  await page.route('**/api/miniapp/me', r => r.fulfill({ json: withExam() }))
  await page.route('**/api/miniapp/exam/a1/dev', r => {
    const action = r.request().postDataJSON().action
    if (action === 'pass') passedAt = '2026-12-09T10:00:00Z'
    if (action === 'reset-pass') passedAt = null
    return r.fulfill({ json: { state: { code: 'A1', passedAtUtc: passedAt, attemptsLeft: 2, attemptsPerDay: 2, nextAttemptAtUtc: '2026-12-10T00:00:00Z', mistakesAllowed: 4, tasks: 30, passXp: 200, last: null }, progress: withExam().progress } })
  })
  // На стенде карта включена владельцу без тумблера и параметра.
  await page.goto('/?playwright=1')
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await idle(page)

  // Закрыть «Знакомлюсь», кроме последнего урока.
  await page.getByTestId('course-map-lab-toggle').click()
  await page.getByTestId('course-map-lab-close').click()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await idle(page)
  await expect(page.getByTestId('course-map-go')).toContainText('2 из 3')
  await shot(page, '7-lab-panel')

  // Сдать рубеж A1: волна до арки, станции до неё закрыты, гирлянды горят.
  await page.getByTestId('course-map-lab-toggle').click()
  await page.getByTestId('course-map-lab-exam-A1').click()
  await expect.poll(async () => (await state(page, 'exam-A1') as any).passed, { timeout: 30_000 }).toBe(true)
  await idle(page)
  expect(await state(page, 'meet')).toMatchObject({ done: 3, total: 3 })
  expect((await map<{ lit: number }>(page, 'garlands')).lit).toBeGreaterThan(0)
  await shot(page, '8-lab-exam-passed')
  // Состояние переживает перезагрузку.
  await page.goto('/?playwright=1')
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  expect((await state(page, 'exam-A1') as any).passed).toBe(true)

  // Сброс сдачи и сброс стенда возвращают настоящий прогресс.
  await page.getByTestId('course-map-lab-toggle').click()
  await page.getByTestId('course-map-lab-exam-unpass').click()
  await expect.poll(async () => (await state(page, 'exam-A1') as any)?.passed, { timeout: 15_000 }).toBe(false)
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await page.getByTestId('course-map-lab-toggle').click()
  await page.getByTestId('course-map-lab-reset').click()
  await expect.poll(async () => (await state(page, 'exam-A1') as any)?.passed, { timeout: 15_000 }).toBe(false)
  expect(await state(page, 'meet')).toMatchObject({ done: 1, total: 3 })

  // «Показать окошко ещё раз».
  await page.getByTestId('course-map-lab-toggle').click()
  await page.getByTestId('course-map-lab-news').click()
  await expect(page.getByTestId('course-map-news')).toBeVisible()
})

// «Город» с настоящими модулями: «По городу» (city) и «Кафе и рынок» (city-food) — две остановки станции, по 15 уроков.
test('«Город» на карте — остановки «По городу» и «Кафе и рынок», прежних тем на улице нет', async ({ page }) => {
  const many = (n: number, name: string) => Array.from({ length: n }, (_, i) => lesson(i + 1, `${name} ${i + 1}`))
  const real = { ...catalog, modules: [
    ...catalog.modules.filter((m) => m.id !== 'city'),
    { id: 'city', title: 'По городу', emoji: '', description: '', lessons: many(15, 'Город') },
    { id: 'city-food', title: 'Кафе и рынок', emoji: '', description: '', lessons: many(15, 'Еда') },
    { id: 'taxi', title: 'Такси и город', emoji: '', description: '', lessons: many(2, 'Такси') },
    { id: 'cafe', title: 'В кафе', emoji: '', description: '', lessons: many(2, 'Кафе') },
  ] }
  const who = { ...owner, progress: { ...progress, completedLessons: { 'alphabet-progressive': [1, 2], city: [1] } } }
  await setup(page, who, real as typeof catalog)
  await openMap(page)
  // у каждой остановки свои 15 уроков: кружок закрывается за две недели, а не за месяц
  expect(await state(page, 'city')).toMatchObject({ done: 1, total: 15 })
  expect(await state(page, 'city-2')).toMatchObject({ done: 0, total: 15 })
  await page.evaluate(() => (window as any).__courseMap.hooks.go('city-2'))
  await idle(page)
  const board = page.getByTestId('course-map-board')
  await expect(board).toContainText('Кафе и рынок')
  await expect(page.getByTestId('course-map-go')).toContainText('0 из 15')
  await page.evaluate(() => (window as any).__courseMap.hooks.go('city'))
  await idle(page)
  await expect(board).toContainText('По городу')
  await expect(board).not.toContainText(/стро/i)
  await expect(page.getByTestId('course-map-go')).toContainText('1 из 15')
  await page.getByTestId('course-map-go').click()
  const street = page.getByTestId('course-street')
  await expect(street).toBeVisible({ timeout: 15_000 })
  await idle(page)
  const houses: any[] = await page.evaluate(() => (window as any).__courseMap.hooks.street().houses())
  expect(houses.filter((h) => h.kind === 'lesson').map((h) => h.moduleId)).toEqual(Array(15).fill('city'))
  // старых тем на улице станции с новыми уроками нет (решение юзера 11.12)
  expect(houses.filter((h) => h.kind === 'exit')).toEqual([])
  // под названием урока — чему научишься в его модуле
  await expect(page.getByTestId('course-street-learn')).toContainText('Научишься спросить дорогу до банка')
  await shot(page, '9-street-learn')
  await expect(page.getByTestId('course-house-0')).toHaveAttribute('data-state', 'done')
  await expect(page.getByTestId('course-house-1')).toHaveAttribute('data-state', 'next')
  await expect(page.getByTestId('course-street-title')).toHaveText('Урок 2 · Город 2')
  await page.evaluate(() => (window as any).__courseMap.hooks.street().focus(14))
  await expect(page.getByTestId('course-street-title')).toHaveText('Урок 15 · Город 15')
  await page.evaluate(() => (window as any).__courseMap.hooks.street().focus(1))
  await expect(page.getByTestId('course-street-title')).toHaveText('Урок 2 · Город 2')
  // следующий дом — второй урок «По городу»: открывается сразу игрой модуля
  await page.getByTestId('course-street-go').click()
  await expect(page.locator('.md.city')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByTestId('course-map')).toHaveCount(0)
})


// Большие модули режутся на остановки (line.ts): у каждой части своё название и своя иконка, а не «Знакомство · 1», «Знакомство · 2».
test('части большого модуля на карте подписаны по своим урокам и носят разные иконки', async ({ page }) => {
  const many = (n: number, name: string) => Array.from({ length: n }, (_, i) => lesson(i + 1, `${name} ${i + 1}`))
  const real = { ...catalog, modules: catalog.modules.map((m) =>
    m.id === 'alphabet-progressive' ? { ...m, lessons: many(31, 'Буквы') } : m.id === 'intro' ? { ...m, lessons: many(33, 'Знакомство') } : m.id === 'my-day' ? { ...m, lessons: many(30, 'День') } : m.id === 'numbers' ? { ...m, lessons: many(11, 'Числа') } : m) }
  await setup(page, owner, real as typeof catalog)
  await openMap(page)
  const plate = (id: string) => page.locator(`.cm-lab.cm-st[data-st="${id}"]`)
  const parts: [string, string, string][] = [
    ['read', 'Все 33 буквы', 'st-read'], ['read-2', 'Первые слова', 'st-read-2'], ['read-3', 'Кафе и улица', 'st-read-3'],
    ['meet', 'Привет и имя', 'st-intro'], ['meet-2', 'Страна и работа', 'st-meet-2'], ['meet-3', 'Семья и о себе', 'st-meet-3'],
    ['day', 'Утро и часы', 'st-my-day'], ['day-2', 'Еда и выходные', 'st-day-2'],
  ]
  for (const [id, title, art] of parts) {
    await expect(plate(id)).toContainText(title)
    await expect(plate(id)).not.toContainText('·')
    await expect(plate(id).locator(`svg[data-art="${art}"]`)).toHaveCount(1)
  }
  await page.evaluate(() => (window as any).__courseMap.hooks.go('meet-2'))
  await idle(page)
  await expect(page.getByTestId('course-map-board')).toContainText('Страна и работа')
  await shot(page, '10-parts')
})
