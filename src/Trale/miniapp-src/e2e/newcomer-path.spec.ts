import { test, expect, type Page } from '@playwright/test'
import { playWelcome } from './welcome'
import { setupServer, playGames, exam, flushEvents, type Server } from './newcomer'

// Первый заход новичка — без точки остановки между знакомством и первым уроком. По событиям прода (27.10–09.12)
// 12 из 40 первых заходов заканчивались между праздником знакомства и первым шагом урока 1: после праздника шли
// два экрана с одной кнопкой (стартовый экран урока и «вспомним букву»), а с главной — ещё и два слайда про призы.
// Теперь: праздник → сразу новая буква урока 1 → праздник урока → «Ещё урок — 2 минуты» → сразу первое слово.
// Вернувшийся (уже есть пройденный урок) видит всё как раньше. SHOTS_DIR=… — снимки «стало» 375×812.

test.use({ viewport: { width: 375, height: 812 } })

const DIR = process.env.SHOTS_DIR
const shot = async (page: Page, name: string) => { if (DIR) await page.screenshot({ path: `${DIR}/after-${name}.png` }) }
const trail = (server: Server, moduleId: string, lessonId: number) =>
  server.lessonEvents.filter(e => e.moduleId === moduleId && e.lessonId === lessonId).map(e => `${e.step}:${e.stepKind}:${e.event}`)
const screens = (server: Server) => server.appEvents.filter(e => e.event === 'screen').map(e => e.target)

test('новичок: знакомство → первый урок без остановки → праздник → следующий урок', async ({ page }) => {
  test.setTimeout(180_000)
  const server = await setupServer(page)
  await page.goto('/?playwright=1')
  await shot(page, '01-level-choice')
  await page.getByText('Начинаю с нуля').click()
  await playWelcome(page, async (name) => {
    if (name === 'hello') await shot(page, '02-welcome-hello')
    if (name === 'win') await shot(page, '03-onboarding-celebration')
  })

  // Праздник знакомства — не конец: строка «что дальше» и одна большая кнопка в первый урок.
  await expect(page.getByTestId('welcome-whats-next')).toHaveText('В первом уроке — ещё две буквы')
  await expect(page.locator('[data-testid="welcome-screen"] .jewel-btn')).toHaveCount(1)
  const next = page.getByRole('button', { name: 'Дальше — первый урок, 2 минуты' })
  await expect(next).toBeInViewport({ ratio: 1 })
  await next.click()

  // Сразу первый шаг урока 1 — новая буква, её надо открыть пальцем. Ни стартового экрана, ни «вспомним букву».
  await expect(page.getByText(/новая буква · 2 из 3/)).toBeVisible()
  await expect(page.getByTestId('intro-stage')).toHaveAttribute('data-ready', 'yes')
  await expect(page.getByTestId('lesson-opener')).toHaveCount(0)
  await expect(page.getByText('Вспомним букву')).toHaveCount(0)
  await page.waitForTimeout(600)
  await shot(page, '04-lesson1-first-step')

  await playGames(page)
  await exam(page, 1)
  await expect(page.getByTestId('alphabet-finale')).toBeVisible()
  await page.waitForTimeout(3500)
  await shot(page, '05-lesson1-finale')

  // Праздник урока 1: одна главная кнопка — ещё урок; итог — тихой ссылкой.
  await expect(page.locator('[data-testid="alphabet-finale"] .jewel-btn')).toHaveCount(1)
  await expect(page.getByTestId('finale-result')).toBeVisible()
  const more = page.getByRole('button', { name: 'Ещё урок — 2 минуты' })
  await expect(more).toBeInViewport({ ratio: 1 })
  await more.click()

  // Следующий урок (слова из только что открытых букв) — тоже сразу с первого шага.
  await expect(page.getByTestId('word-intro')).toBeVisible()
  await expect(page.getByText(/новое слово · 1 из 3/)).toBeVisible()
  await expect(page.getByTestId('lesson-opener')).toHaveCount(0)
  // Что делать — под плитками; в карточке значения подсказки больше нет.
  await expect(page.getByTestId('word-hint')).toHaveText('Нажимай на буквы по порядку, слева направо')
  await page.waitForTimeout(500)
  await shot(page, '06-lesson12-new-word')

  // Второй урок — уже обычный: его праздник ведёт на итог, как у всех.
  await playGames(page)
  await exam(page, 12)
  await expect(page.getByTestId('alphabet-finale')).toBeVisible()
  await expect(page.getByRole('button', { name: 'итог →' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ещё урок — 2 минуты' })).toHaveCount(0)
  await page.getByRole('button', { name: 'итог →' }).click()
  await expect(page.getByRole('button', { name: 'следующий урок →' })).toBeVisible()

  expect(server.done).toEqual({ welcome: [1], 'alphabet-progressive': [1, 12] })

  // События — те же, что раньше, по ним сравнивается «было / стало».
  await flushEvents(page)
  expect(trail(server, 'onboarding', 1)).toEqual(expect.arrayContaining(['0:greeting:lesson_open', '5:celebration:step_start', '5:celebration:lesson_complete']))
  const first = trail(server, 'alphabet-progressive', 1)
  // «Урок открыт» пишется и без стартового экрана; первым стартует шаг 2 (шаг 1 — «вспомним ა» — пропущен).
  expect(first.slice(0, 2)).toEqual(['0:opener:lesson_open', '2:letter-intro:step_start'])
  expect(first).toEqual(expect.arrayContaining(['3:catch:step_done', '5:pairs:step_done', '6:check:lesson_complete', '7:finale:step_start']))
  expect(first).not.toContain('0:opener:lesson_exit')
  const second = trail(server, 'alphabet-progressive', 12)
  expect(second.slice(0, 2)).toEqual(['0:opener:lesson_open', '1:new-word:step_start'])
  expect(second).toContain('1:new-word:step_done')
  // Экраны: из знакомства сразу в урок — без экрана начала урока и без главной.
  expect(screens(server).slice(0, 3)).toEqual(['onboarding', 'welcome', 'practice'])
  expect(screens(server)).not.toContain('lesson-theory')
})

test('новичок ушёл с праздника на главную: до первого урока — одна кнопка, без слайдов про призы', async ({ page }) => {
  test.setTimeout(120_000)
  await setupServer(page)
  // intro=1 — как на проде: «что нового» в тестах по умолчанию выключено.
  await page.goto('/?playwright=1&intro=1')
  await page.getByText('Начинаю с нуля').click()
  await playWelcome(page)
  await page.getByTestId('welcome-browse').click()

  await expect(page.getByTestId('dashboard-today')).toBeVisible()
  await page.waitForTimeout(1200)
  await expect(page.getByTestId('today-intro')).toHaveCount(0)
  await shot(page, '10-dashboard-path-first-screen')
  await expect(page.getByTestId('today-say')).toHaveText('Привет! Пройди первый урок и получи подарок')
  await page.getByTestId('dashboard-suggestion').getByRole('button').click()

  // С главной — тоже сразу первый шаг урока 1.
  await expect(page.getByTestId('intro-stage')).toBeVisible()
  await expect(page.getByTestId('lesson-opener')).toHaveCount(0)
  await shot(page, '11-dashboard-path-first-step')

  // Вышел из урока — попадает на его обычное начало, не в тупик.
  await page.getByRole('button', { name: 'Назад' }).click()
  await expect(page.getByTestId('lesson-opener')).toBeVisible()
  await page.getByRole('button', { name: 'Начать' }).click()
  await playGames(page)
  await exam(page, 1)
  await expect(page.getByTestId('alphabet-finale')).toBeVisible()
  // Про призы новичок узнаёт после первого урока — когда вернётся на главную.
  await page.getByTestId('finale-result').click()
  await page.getByRole('button', { name: 'к карте уроков →' }).click()
  // Итог ведёт на карту: она стоит на вкладке «Курс», «Сегодня» — в один тап.
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await page.getByTestId('home-tab-today').click()
  await expect(page.getByTestId('today-intro')).toBeVisible()
})

test('вернувшийся: начало урока, праздник и итог — как раньше', async ({ page }) => {
  test.setTimeout(120_000)
  const server = await setupServer(page, { level: 'beginner', done: { welcome: [1], 'alphabet-progressive': [2] } })
  await page.goto('/?playwright=1&coursemap=0')
  // Сразу главная, без знакомства.
  await expect(page.getByTestId('dashboard-today')).toBeVisible()
  await expect(page.getByTestId('welcome-screen')).toHaveCount(0)

  await page.getByTestId('home-tab-course').click()
  await page.getByTestId('module-tile-alphabet-progressive').click()
  await page.getByTestId('lesson-btn-1').click()
  // Урок 1 начинается со своего стартового экрана.
  await expect(page.getByTestId('lesson-opener')).toBeVisible()
  await expect(page.getByText('Сегодня 3 новые буквы')).toBeVisible()
  await page.getByRole('button', { name: 'Начать' }).click()
  await expect(page.getByText(/новая буква · 1 из 3/)).toBeVisible()
  await playGames(page)
  await exam(page, 1)

  // Праздник — с «итог →», итог — со «следующий урок →», и тот открывается со стартового экрана.
  await expect(page.getByTestId('alphabet-finale')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ещё урок — 2 минуты' })).toHaveCount(0)
  await page.getByRole('button', { name: 'итог →' }).click()
  await page.getByRole('button', { name: 'следующий урок →' }).click()
  await expect(page.getByTestId('lesson-opener')).toBeVisible()

  await flushEvents(page)
  expect(trail(server, 'alphabet-progressive', 1).slice(0, 3)).toEqual(['0:opener:lesson_open', '0:opener:step_done', '1:letter-intro:step_start'])
})

test('«Уже что-то знаю» на первом экране: сразу «Курс», без буквы — и при следующем открытии тоже', async ({ page }) => {
  const server = await setupServer(page)
  await page.goto('/?playwright=1')
  await page.getByText('Уже что-то знаю').click()

  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(page.getByTestId('welcome-screen')).toHaveCount(0)
  await expect(page.getByTestId('home-tabs')).toBeVisible()
  await shot(page, '20-knows-letters-course')
  expect(server.requests).toContain('POST level')
  expect(server.done).toEqual({})

  await page.reload()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(page.getByTestId('welcome-screen')).toHaveCount(0)
})

test('«я уже знаю буквы» на экране знакомства: в «Курс», урок алфавита не навязан', async ({ page }) => {
  const server = await setupServer(page)
  await page.goto('/?playwright=1')
  await page.getByText('Начинаю с нуля').click()
  const link = page.getByTestId('welcome-knows-letters')
  await expect(link).toHaveText('я уже знаю буквы')
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await link.click()

  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(page.getByTestId('welcome-screen')).toHaveCount(0)
  // Знакомство не засчитано как пройденное, а уровень запомнен: в следующий раз — снова «Курс».
  expect(server.done).toEqual({})
  await page.reload()
  await expect(page.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await flushEvents(page)
  expect(trail(server, 'onboarding', 1)).toEqual(expect.arrayContaining(['0:greeting:step_skip']))
})
