import { test, expect, type Page } from '@playwright/test'

// Модуль «По городу»: в списке уроков видны три части (акты), урок открывается сразу игрой —
// без экрана теории и без прокрутки страницы.

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    ;(window as any).Telegram = {
      WebApp: {
        initData: 'user=%7B%22id%22%3A123456%7D',
        BackButton: { show: () => {}, hide: () => {}, onClick: () => {}, offClick: () => {} },
        MainButton: { show: () => {}, hide: () => {} },
        HapticFeedback: { impactOccurred: () => {}, notificationOccurred: () => {}, selectionChanged: () => {} },
        openTelegramLink: () => {},
      },
    }
  })
})

const lesson = (id: number) => ({ id, title: `Урок ${id}`, short: `Урок ${id}`, theory: { title: `Урок ${id}`, goal: 'g', blocks: [] } })
const catalog = {
  botUsername: 'TraleBot',
  miniAppEnabled: true,
  modules: [
    { id: 'alphabet-progressive', title: 'Алфавит', emoji: '', description: 'Грузинский алфавит', lessons: [lesson(1)] },
    { id: 'city', title: 'По городу', emoji: '', description: 'такси, маршрутка', lessons: Array.from({ length: 15 }, (_, i) => lesson(i + 1)) },
    { id: 'city-food', title: 'Кафе и рынок', emoji: '', description: 'кафе, рынок', lessons: Array.from({ length: 15 }, (_, i) => lesson(i + 1)) },
  ],
}
const paid = {
  authenticated: true, isPro: true, isTrialActive: false, trialDaysLeft: 0, hasAccess: true, level: 'beginner', vocabularyCount: 0,
  progress: { xp: 0, streak: 0, lastPlayedAtUtc: null, completedLessons: {}, xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null },
}
const questions = [1, 2, 3, 4].map(i => ({ id: `q${i}`, lemma: 'კაფე', question: `Вопрос ${i}`, options: ['кафе', 'банк'], answerIndex: 0, explanation: '' }))

async function setupApi(page: Page) {
  await page.route('**/api/miniapp/content', (route) => route.fulfill({ json: catalog }))
  await page.route('**/api/miniapp/me', (route) => route.fulfill({ json: paid }))
  await page.route('**/api/miniapp/activity-days*', (route) => route.fulfill({ json: { dates: [] } }))
  await page.route('**/api/miniapp/modules/city*/lessons/*/questions', (route) => route.fulfill({ json: questions }))
}

test('city: the lesson list is split into three parts', async ({ page }) => {
  await setupApi(page)
  await page.goto('/?playwright=1&moduleId=city')
  await expect(page.getByTestId('lesson-btn-15')).toBeVisible()
  await expect(page.getByTestId('module-part-1')).toContainText('Где это?')
  await expect(page.getByTestId('module-part-2')).toContainText('Такси')
  await expect(page.getByTestId('module-part-3')).toContainText('Откуда и докуда')
  // заголовок части стоит над первым уроком своей части
  const part2 = await page.getByTestId('module-part-2').boundingBox()
  const l5 = await page.getByTestId('lesson-btn-5').boundingBox()
  const l6 = await page.getByTestId('lesson-btn-6').boundingBox()
  expect(part2!.y).toBeGreaterThan(l5!.y + l5!.height - 1)
  expect(part2!.y + part2!.height).toBeLessThanOrEqual(l6!.y + 1)
})

test('city: a lesson opens straight into the game, on one screen', async ({ page }) => {
  await setupApi(page)
  await page.goto('/?playwright=1&moduleId=city&lessonId=1')
  await expect(page.locator('.md.city .lvl')).toContainText('Разминка')
  await expect(page.locator('.md.city .steps i')).toHaveCount(4)
  const over = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  expect(over).toBeLessThanOrEqual(1)
})

test('city-food: own parts and a lesson that opens as a game', async ({ page }) => {
  await setupApi(page)
  await page.goto('/?playwright=1&moduleId=city-food')
  await expect(page.getByTestId('module-part-1')).toContainText('Кафе')
  await expect(page.getByTestId('module-part-3')).toContainText('Прогулка с Нино')
  await page.getByTestId('lesson-btn-1').click()
  await expect(page.locator('.md.city .top .eyebrow')).toContainText('Кафе')
})
