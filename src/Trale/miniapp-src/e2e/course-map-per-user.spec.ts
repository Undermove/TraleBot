import { test, expect, type Browser, type Page } from '@playwright/test'

// Владелец включает карту курса одному человеку в его карточке в админке (Профиль → Админка → Люди → человек →
// «Карта курса»). Флаг живёт на сервере: у человека вкладка «Курс» становится картой с его настоящим прогрессом,
// без служебного владельца; выключил — снова список модулей. Сервер здесь — общий для двух окон (владелец и человек).

test.use({ viewport: { width: 390, height: 844 } })

const OWNER = 309149393
const PERSON = 5000000100

const progress = {
  xp: 120, streak: 3, lastPlayedAtUtc: null, xpSpent: 20, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null,
  completedLessons: { 'alphabet-progressive': [1, 2], intro: [1] } as Record<string, number[]>
}
const lesson = (id: number, title: string) => ({ id, title, short: `У${id}`, theory: { title, goal: 'g', blocks: [] } })
const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [
    { id: 'alphabet-progressive', title: 'Алфавит', emoji: '', description: '', lessons: [lesson(1, 'Первые буквы'), lesson(2, 'Ещё буквы')] },
    { id: 'intro', title: 'Знакомство', emoji: '', description: '', lessons: [lesson(1, 'Привет'), lesson(2, 'Как тебя зовут')] },
    { id: 'numbers', title: 'Числа', emoji: '', description: '', lessons: [lesson(91, 'Сколько стоит')] },
    { id: 'my-vocabulary', title: 'Мой словарь', emoji: '', description: '', lessons: [] }
  ]
}
const card = {
  telegramId: PERSON, userId: '00000000-0000-0000-0000-000000000001', isPro: false, isActive: true, subscriptionPlan: null,
  registeredAtUtc: '2026-11-01T10:00:00Z', currentLanguage: 'Georgian', vocabularyCount: 4, xp: 120, streak: 3, level: 'beginner',
  payments: [], access: 'Trial', acquisitionSource: null, lessonsCompleted: 3, surveyAnswers: [], writtenTexts: 0
}

/** Сервер: помнит флаг человека и кто его менял. Менять может только владелец — как на настоящем сервере. */
const server = { courseMap: false, changes: [] as { by: number; on: boolean }[] }

async function open(browser: Browser, who: number): Promise<Page> {
  const page = await (await browser.newContext()).newPage()
  await page.addInitScript((id: number) => {
    ;(window as any).Telegram = {
      WebApp: {
        initData: `user=%7B%22id%22%3A${id}%7D`, initDataUnsafe: { user: { id } },
        BackButton: { show: () => {}, hide: () => {}, onClick: () => {}, offClick: () => {} },
        MainButton: { show: () => {}, hide: () => {} },
        HapticFeedback: { impactOccurred: () => {}, notificationOccurred: () => {} },
        openTelegramLink: () => {}, onEvent: () => {}, offEvent: () => {}
      }
    }
  }, who)
  await page.route('https://telegram.org/**', r => r.abort())
  await page.route('**/api/miniapp/content', r => r.fulfill({ json: catalog }))
  await page.route('**/api/miniapp/me', r => r.fulfill({
    json: {
      authenticated: true, telegramId: who, isPro: false, isTrialActive: true, trialDaysLeft: 20, hasAccess: true, level: 'beginner',
      vocabularyCount: 4, progress, isOwner: who === OWNER, courseMap: who === PERSON && server.courseMap
    }
  }))
  await page.route('**/api/miniapp/activity-days*', r => r.fulfill({ json: { dates: [] } }))
  await page.route('**/api/miniapp/vocabulary', r => r.fulfill({ json: { items: [], verbs: [], starterItems: [] } }))
  await page.route('**/api/miniapp/daily-task', r => r.fulfill({ status: 404, json: {} }))
  await page.route('**/api/miniapp/referral', r => r.fulfill({ json: { link: '', shareText: '', invitedCount: 0, activatedCount: 0, rules: [], state: 'trial', bonusShortLabel: '', inviteLine: '', capReached: false } }))
  await page.route('**/api/miniapp/app-events', r => r.fulfill({ status: 204 }))
  await page.route(/\/api\/admin\//, route => {
    if (who !== OWNER) return route.fulfill({ status: 404, body: '' })
    const path = new URL(route.request().url()).pathname.replace('/api/admin/', '')
    if (path === 'overview') return route.fulfill({ json: { totalUsers: 2, newUsers7d: 1, studiedToday: 1, studied7d: 1, payments30d: 0, stars30d: 0, activeSubscriptions: 0, onTrial: 1, unansweredMessages: 0, unfinishedSurveys: 0, unfinishedBroadcasts: 0, verbsToReview: 0 } })
    if (path === 'users') return route.fulfill({ json: { total: 1, counts: { all: 1, paying: 0, trial: 1, accessEnded: 0, blocked: 0 }, users: [{ telegramId: PERSON, access: 'trial', isActive: true, registeredAtUtc: card.registeredAtUtc, lastActivityUtc: card.registeredAtUtc, acquisitionSource: null, vocabularyCount: 4 }] } })
    if (path === `users/${PERSON}`) return route.fulfill({ json: { ...card, courseMapEnabled: server.courseMap } })
    if (path === `users/${PERSON}/course-map` && route.request().method() === 'PUT') {
      const on = Boolean(route.request().postDataJSON().on)
      server.courseMap = on
      server.changes.push({ by: who, on })
      return route.fulfill({ json: { ok: true, on } })
    }
    return route.fulfill({ status: 404, body: '' })
  })
  return page
}

/** Владелец кликами: Профиль → Админка → Люди → человек → «Карта курса». */
async function switchCourseMap(owner: Page, expected: boolean) {
  await owner.goto('/?playwright=1')
  await owner.getByRole('button', { name: 'Профиль' }).first().click()
  await owner.getByRole('button', { name: /Админка/ }).click()
  await owner.getByTestId('admin-tab-people').click()
  await owner.getByTestId(`user-${PERSON}`).click()
  await expect(owner.getByTestId('admin-title')).toHaveText(`Пользователь ${PERSON}`)
  const toggle = owner.getByTestId('user-course-map-toggle')
  await expect(toggle).toHaveAttribute('aria-checked', String(!expected))
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-checked', String(expected))
}

async function openCourse(page: Page) {
  await page.goto('/?playwright=1')
  await page.getByTestId('home-tab-course').click()
}

test('владелец включает карту человеку в его карточке — у человека «Курс» становится картой; выключает — снова список', async ({ browser }) => {
  server.courseMap = false
  server.changes = []
  const owner = await open(browser, OWNER)
  const person = await open(browser, PERSON)

  // До: у человека список модулей.
  await openCourse(person)
  await expect(person.getByTestId('module-tile-intro')).toBeVisible()
  await expect(person.getByTestId('course-map')).toHaveCount(0)

  await switchCourseMap(owner, true)
  expect(server.changes).toEqual([{ by: OWNER, on: true }])

  // Человек открывает мини-апп снова — карта, с его настоящим прогрессом.
  await openCourse(person)
  await expect(person.getByTestId('course-map')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  await expect(person.getByTestId('module-tile-intro')).toHaveCount(0)
  await expect(person.getByTestId('course-map-board')).toBeVisible()
  await expect(person.locator('.cm-stats')).toContainText('100')
  const stations = await person.evaluate(() => (window as any).__courseMap.hooks.state()) as { id: string; done: number; total: number }[]
  expect(stations.reduce((n, s) => n + (s.done ?? 0), 0)).toBe(3)
  // Никаких служебных штук владельца: ни панели стенда, ни входа в админку.
  await expect(person.getByTestId('course-map-lab')).toHaveCount(0)
  await person.goto('/?playwright=1')
  await person.getByRole('button', { name: 'Профиль' }).first().click()
  await expect(person.getByTestId('feedback-entry')).toBeVisible()
  await expect(person.getByRole('button', { name: /Админка/ })).toHaveCount(0)

  // Владелец выключает — у человека снова список.
  await switchCourseMap(owner, false)
  expect(server.changes).toEqual([{ by: OWNER, on: true }, { by: OWNER, on: false }])
  await openCourse(person)
  await expect(person.getByTestId('module-tile-intro')).toBeVisible()
  await expect(person.getByTestId('course-map')).toHaveCount(0)
})

test('свой тумблер владельца в браузере человека ничего не включает', async ({ browser }) => {
  server.courseMap = false
  const person = await open(browser, PERSON)
  await person.addInitScript(() => { try { localStorage.setItem('course-map-on', '1') } catch { /* ignore */ } })
  await person.goto('/?playwright=1&coursemap=1')
  await person.getByTestId('home-tab-course').click()
  await expect(person.getByTestId('module-tile-intro')).toBeVisible()
  await expect(person.getByTestId('course-map')).toHaveCount(0)
})
