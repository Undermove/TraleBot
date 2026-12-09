import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

// Вкладка «Курс» как карта-путешествие. Пока её видит только владелец, включивший тумблер в админке
// (в тестах — ?coursemap=1). Станция собирается из настоящих модулей каталога, дом на её улице открывает
// настоящий урок, а после урока прогресс виден на улице и на карте. Всем остальным — прежний список модулей.

test.use({ viewport: { width: 390, height: 844 } })

const progress = {
  xp: 120, streak: 3, lastPlayedAtUtc: null, xpSpent: 20, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null,
  completedLessons: { 'alphabet-progressive': [1, 2], intro: [1], city: [1], cases: [1] } as Record<string, number[]>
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
    { id: 'city', title: 'Город', emoji: '', description: '', lessons: [lesson(1, 'Такси до центра'), lesson(2, 'Столик на двоих')] },
    { id: 'cases', title: 'Падежи', emoji: '', description: '', lessons: [lesson(1, 'Куда'), lesson(2, 'Где')] },
    { id: 'my-vocabulary', title: 'Мой словарь', emoji: '', description: '', lessons: [] }
  ]
}

const question = {
  id: 'q1', questionType: 'sentence-builder', targetSentence: { ru: 'Я иду в дом' }, level: 1,
  correctOrder: ['მე', 'სახლში', 'მივდივარ'], chipPool: ['სახლში', 'ვარ', 'გახვედი'],
  presetPositions: [{ position: 0, token: 'მე' }, { position: 2, token: 'მივდივარ' }],
  hints: {}, lemma: '', question: 'Я иду в дом', options: [], answerIndex: 0, explanation: ''
}

async function setup(page: Page, who: typeof owner = owner) {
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
  await page.route('**/api/miniapp/content', r => r.fulfill({ json: catalog }))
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

test('без тумблера и не владельцу вкладка «Курс» — прежний список модулей', async ({ page }) => {
  await setup(page)
  await page.goto('/?playwright=1')
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('module-tile-intro')).toBeVisible()
  await expect(page.getByTestId('course-map')).toHaveCount(0)

  // Служебный параметр карту не владельцу не открывает.
  const other = await page.context().newPage()
  await setup(other, { ...owner, isOwner: false })
  await other.goto('/?playwright=1&coursemap=1')
  await other.getByTestId('home-tab-course').click()
  await expect(other.getByTestId('module-tile-intro')).toBeVisible()
  await expect(other.getByTestId('course-map')).toHaveCount(0)
})

test('тумблер в админке включает карту владельцу', async ({ page }) => {
  await setup(page)
  await page.route('**/api/miniapp/admin/**', r => r.fulfill({ json: {} }))
  await page.goto('/?playwright=1')
  await page.evaluate(() => localStorage.setItem('course-map-on', '1'))
  await page.reload()
  await page.getByTestId('home-tab-course').click()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(page.locator('[data-testid^="module-tile-"]')).toHaveCount(0)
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

  // Арка рубежа: сдавать пока нечего — спокойная строка, кнопки нет.
  await page.evaluate(() => (window as any).__courseMap.hooks.go('exam-A1'))
  await idle(page)
  await expect(board).toContainText('Рубеж A1')
  await expect(page.getByTestId('course-map-go')).toBeDisabled()
  await expect(page.getByTestId('course-map-go')).toContainText('Экзамен готовится')

  // Запретов нет: на станцию любого уровня можно зайти.
  await page.evaluate(() => (window as any).__courseMap.hooks.go('city'))
  await idle(page)
  await page.getByTestId('course-map-go').click()
  await expect(page.getByTestId('course-street')).toBeVisible()
  await idle(page)
  await expect(page.getByTestId('course-street')).toContainText('Падежи')
  

  await expect.poll(() => taps).toEqual(expect.arrayContaining(['cmap-open', 'cmap-station-day', 'cmap-street-city']))
})

test('улица: дом открывает настоящий урок, после урока прогресс виден на улице и на карте', async ({ page }) => {
  const { taps } = await setup(page)
  const after = { ...progress, xp: 140, completedLessons: { ...progress.completedLessons, city: [1, 2] } }
  let completed: any = null
  await page.route('**/api/miniapp/progress/lesson-complete', async r => {
    completed = r.request().postDataJSON()
    await r.fulfill({ json: { xpEarned: 20, progress: after } })
  })
  await openMap(page)

  // «Город»: его уроки — обычные уроки каталога, без своей игры.
  await page.evaluate(() => (window as any).__courseMap.hooks.go('city'))
  await idle(page)
  await expect(page.getByTestId('course-map-go')).toContainText('1 из 2')
  await page.getByTestId('course-map-go').click()
  const street = page.getByTestId('course-street')
  await expect(street).toBeVisible()
  await idle(page)
  // Дома — настоящие уроки модуля станции, по порядку, за ними — старые темы; следующий урок — «Столик на двоих».
  await expect(page.getByTestId('course-house-0')).toHaveAttribute('data-state', 'done')
  await expect(page.getByTestId('course-house-1')).toHaveAttribute('data-state', 'next')
  await expect(page.getByTestId('course-street-title')).toContainText('Столик на двоих')
  await shot(page, '3-street')

  await page.getByTestId('course-street-go').click()
  // Настоящий экран урока — тот же, что из списка уроков модуля.
  await expect(page.getByRole('button', { name: /к практике/i })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByTestId('course-map')).toHaveCount(0)
  expect(await page.evaluate(() => (window as any).__courseMap)).toBeUndefined()
  await page.getByRole('button', { name: /к практике/i }).click()
  await page.getByRole('button', { name: 'სახლში' }).click()
  await page.getByRole('button', { name: /Проверить/i }).click()
  await page.getByRole('button', { name: /Далее/i }).click()
  await expect.poll(() => completed).toMatchObject({ moduleId: 'city', lessonId: 2 })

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
