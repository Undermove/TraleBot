import { test, expect, type Page } from '@playwright/test'
import { setup, lemmaOf } from './verbs-section.setup'

// Человек пришёл со страницы сайта про глагол или тему грамматики (ссылка t.me/<бот>?start=seo_…). Раньше метка
// только записывалась как источник, а мини-апп открывался как у всех: выбор уровня → знакомство с первой буквой.
// Из девяти таких новичков (26.10–09.12) не остался ни один. Теперь первое открытие ведёт туда, за чем пришёл:
// кнопка под ответом бота несёт адрес (?screen=verb&verbId=…&src=seo_…), а для открытия кнопкой меню то же
// приходит в профиле (me.landing). SHOTS_DIR=… — снимки 375×812.

test.use({ viewport: { width: 375, height: 812 } })

const DIR = process.env.SHOTS_DIR
const shot = async (page: Page, name: string) => { if (DIR) { await page.waitForTimeout(500); await page.screenshot({ path: `${DIR}/after-${name}.png` }) } }
const SEE = lemmaOf('видеть')
const TOUR_SEEN = ['ui:verbs_tour_now', 'ui:verbs_tour_card', 'ui:verbs_tour_level', 'ui:verbs_tour_mine']

const progress = (xp = 0, done: Record<string, number[]> = {}) => ({ xp, streak: 0, lastPlayedAtUtc: null, completedLessons: done, xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null })

/** Новичок без уровня (или с уровнем — тогда «вернувшийся»); сервер помнит выбранный уровень, как настоящий. */
async function newcomer(page: Page, { landing = null as object | null, level = null as string | null, xp = 0 } = {}) {
  const state = await setup(page, { hints: [...TOUR_SEEN] })
  const server = { level, levelCalls: [] as string[], screens: [] as string[] }
  await page.addInitScript(() => { (window as any).__appEventsOn = true })
  await page.route('**/api/miniapp/me', route => route.fulfill({ json: {
    authenticated: true, isPro: false, isTrialActive: true, trialDaysLeft: 30, hasAccess: true, level: server.level, vocabularyCount: 0,
    uiHintsSeen: state.hints, progress: progress(xp, xp ? { 'alphabet-progressive': [1] } : {}),
    // Как сервер: пока уровень не выбран.
    landing: server.level ? null : landing
  } }))
  await page.route('**/api/miniapp/level', route => {
    server.level = route.request().postDataJSON().level
    server.levelCalls.push(server.level!)
    return route.fulfill({ json: { level: server.level } })
  })
  await page.route('**/api/miniapp/app-events', route => {
    server.screens.push(...route.request().postDataJSON().events.filter((e: any) => e.event === 'screen').map((e: any) => e.target))
    return route.fulfill({ status: 204 })
  })
  return { state, server }
}

test('со страницы глагола «видеть»: кнопка бота открывает этот глагол в «Глаголах» — без выбора уровня и буквы', async ({ page }) => {
  const { state, server } = await newcomer(page)
  await page.goto(`/?playwright=1&screen=verb&verbId=${encodeURIComponent(SEE)}&src=seo_verbs_videt-khedavs`)

  // Сразу карточка глагола поверх раздела «Глаголы».
  const sheet = page.getByTestId('verb-sheet')
  await expect(sheet).toBeVisible()
  await expect(sheet.getByTestId('verb-sheet-panel')).toContainText('видеть')
  await expect(page.getByTestId('verbs-section')).toBeAttached()
  await expect(page.getByTestId('welcome-screen')).toHaveCount(0)
  await expect(page.getByText('Расскажи немного о себе')).toHaveCount(0)
  await shot(page, '30-seo-verb-card')
  // Уровень поставлен без вопроса; метка страницы ушла с открытием раздела.
  expect(server.levelCalls).toEqual(['intermediate'])
  await expect.poll(() => state.opened).toContain('seo_verbs_videt-khedavs')
  // Адрес вычищен: обновление страницы не открывает карточку снова.
  expect(new URL(page.url()).search).toBe('')

  // Закрыл карточку — остался в «Глаголах», вкладки на месте.
  await sheet.click({ position: { x: 187, y: 20 } })
  await expect(sheet).toHaveCount(0)
  await expect(page.getByTestId('verbs-section')).toBeVisible()
  await expect(page.getByTestId('home-tabs')).toBeVisible()
  await shot(page, '31-seo-verbs-section')

  // Следующее открытие (уже без параметров) — «Курс» со всеми модулями: алфавит там первым, знакомство не навязано.
  await page.goto('/?playwright=1')
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(page.getByTestId('welcome-screen')).toHaveCount(0)
  await expect(page.getByTestId('verb-sheet')).toHaveCount(0)
})

test('открыл мини-апп кнопкой меню (адрес без параметров): глагол страницы приходит из профиля', async ({ page }) => {
  const { server } = await newcomer(page, { landing: { kind: 'verb', verbId: SEE, moduleId: null, source: 'seo_verbs_videt-khedavs' } })
  await page.goto('/?playwright=1')

  await expect(page.getByTestId('verb-sheet-panel')).toContainText('видеть')
  expect(server.levelCalls).toEqual(['intermediate'])
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  // Первый экран в событиях — «Глаголы», а не выбор уровня и знакомство.
  await expect.poll(() => server.screens[0]).toBe('verbs')
  expect(server.screens).not.toContain('onboarding')
  expect(server.screens).not.toContain('welcome')
})

test('со страницы темы грамматики: сразу модуль этой темы', async ({ page }) => {
  await newcomer(page, { landing: { kind: 'module', verbId: null, moduleId: 'preverbs', source: 'seo_grammar_x' } })
  await page.goto('/?playwright=1')

  await expect(page.getByText('Приставки направления').first()).toBeVisible()
  await expect(page.getByTestId('lesson-btn-1')).toBeVisible()
  await expect(page.getByTestId('welcome-screen')).toHaveCount(0)
  await shot(page, '32-seo-grammar-module')
})

test('с индекса глаголов и с оглавления грамматики: раздел «Глаголы» и «Курс»', async ({ page }) => {
  await newcomer(page)
  await page.goto('/?playwright=1&screen=verbs&src=seo_verbs_index')
  await expect(page.getByTestId('verbs-section')).toBeVisible()
  await expect(page.getByTestId('verb-sheet')).toHaveCount(0)
})

test('оглавление грамматики ведёт в «Курс»', async ({ page }) => {
  await newcomer(page)
  await page.goto('/?playwright=1&screen=course&src=seo_grammar_index')
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(page.getByTestId('welcome-screen')).toHaveCount(0)
})

test('новичок без метки сайта — как раньше: выбор уровня, потом знакомство с буквой', async ({ page }) => {
  const { server } = await newcomer(page)
  await page.goto('/?playwright=1')
  await expect(page.getByText('Расскажи немного о себе')).toBeVisible()
  expect(server.levelCalls).toEqual([])
  await page.getByText('Начинаю с нуля').click()
  await expect(page.getByTestId('welcome-hello')).toBeVisible()
})

test('ссылка на раздел без метки сайта (рассылка) у новичка — как раньше: сначала выбор уровня', async ({ page }) => {
  await newcomer(page)
  await page.goto('/?playwright=1&screen=verbs&src=verbs_oct')
  await expect(page.getByText('Расскажи немного о себе')).toBeVisible()
  await page.getByText('Начинаю с нуля').click()
  await expect(page.getByTestId('verbs-section')).toBeVisible()
})

test('вернувшийся со страницы глагола: карточка открывается как раньше, уровень не трогаем', async ({ page }) => {
  const { server } = await newcomer(page, { level: 'beginner', xp: 40 })
  await page.goto(`/?playwright=1&screen=verb&verbId=${encodeURIComponent(SEE)}&src=seo_verbs_videt-khedavs`)
  await expect(page.getByTestId('verb-sheet-panel')).toContainText('видеть')
  expect(server.levelCalls).toEqual([])
})
