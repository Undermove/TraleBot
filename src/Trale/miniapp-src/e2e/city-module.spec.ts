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

// Такси (уроки 6–10 и разминки дальше): диорама города вместо плоской карты. Места — дома-кнопки,
// экран не прокручивается, «налево» поворачивает такси на четверть влево, ошибка оставляет его на месте.
const pose = (page: Page) => page.evaluate(() => (document.querySelector('.mapwrap') as any)._scene.pose())
const norm = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

for (const [w, h] of [[390, 844], [360, 560]]) {
  test(`city taxi: the town fits ${w}×${h} without scrolling, nine places to tap`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await setupApi(page)
    await page.goto('/?playwright=1&moduleId=city&lessonId=8')
    await expect(page.locator('.md.city .mapwrap canvas')).toBeVisible({ timeout: 10_000 })
    await expect(page.locator('.mapwrap .blk')).toHaveCount(9)
    await page.waitForTimeout(400)
    const over = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
    expect(over).toBeLessThanOrEqual(1)
    // все дома мест — внутри карты
    const map = (await page.locator('.mapwrap').boundingBox())!
    for (const b of await page.locator('.mapwrap .blk').all()) {
      const r = (await b.boundingBox())!
      expect(r.x + r.width / 2).toBeGreaterThan(map.x)
      expect(r.x + r.width / 2).toBeLessThan(map.x + map.width)
      expect(r.y + r.height / 2).toBeLessThan(map.y + map.height)
    }
  })
}

test('city taxi: wrong turn honks and the taxi stays; the right one turns it by a quarter', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await setupApi(page)
  await page.goto('/?playwright=1&moduleId=city&lessonId=11')
  const map = page.locator('.md.city .mapwrap')
  await expect(map).toBeVisible({ timeout: 10_000 })
  const pick = await map.getAttribute('data-pick')
  await page.locator(`.mapwrap .blk[data-i="${pick}"] .hl`).click({ force: true })
  await expect(page.locator(`.mapwrap .blk[data-i="${pick}"]`)).toHaveClass(/dest/)
  const pad = page.locator('.pad')
  await expect(pad).toHaveAttribute('aria-disabled', 'false')
  let turns = 0
  for (let k = 0; k < 8; k++) {
    const want = await pad.getAttribute('data-want')
    if (want === 'stop') break
    const before = await pose(page)
    // ошибка: гудок, машина там же
    const wrong = ['-1', '0', '1'].find(d => d !== want)!
    await pad.locator(`[data-d="${wrong}"]`).click()
    await page.waitForTimeout(200)
    expect(await pose(page)).toEqual(before)
    // верно: курс меняется ровно на want четвертей (налево — минус четверть)
    await pad.locator(`[data-d="${want}"]`).click()
    await expect.poll(async () => (await pose(page)).node.join(','), { timeout: 5000 }).not.toBe(before.node.join(','))
    const after = await pose(page)
    expect(norm(after.ang - before.ang)).toBeCloseTo(Number(want) * Math.PI / 2, 2)
    expect(after.h).toBe((before.h + Number(want) + 4) % 4)
    turns++
    await page.waitForTimeout(700) // следующий вопрос пассажира

  }
  expect(turns).toBeGreaterThanOrEqual(2)
})

test('city taxi: with motion on, a turn drives along the curve and stops a block on', async ({ page }) => {
  await setupApi(page)
  await page.goto('/?playwright=1&moduleId=city&lessonId=11')
  const map = page.locator('.md.city .mapwrap')
  await expect(map).toBeVisible({ timeout: 10_000 })
  await page.waitForTimeout(1200) // такси подъезжает к первой стоп-линии
  const pick = await map.getAttribute('data-pick')
  await page.locator(`.mapwrap .blk[data-i="${pick}"] .hl`).click({ force: true })
  const pad = page.locator('.pad')
  await expect(pad).toHaveAttribute('aria-disabled', 'false')
  const want = (await pad.getAttribute('data-want'))!
  const before = await pose(page)
  await pad.locator(`[data-d="${want}"]`).click()
  // посреди перегона машина в пути: уже не на старте, ещё не у следующей стоп-линии
  await page.waitForTimeout(900)
  const mid = await pose(page)
  expect(Math.hypot(mid.x - before.x, mid.y - before.y)).toBeGreaterThan(5)
  await expect.poll(async () => (await pose(page)).node.join(','), { timeout: 6000 }).not.toBe(before.node.join(','))
  const after = await pose(page)
  expect(norm(after.ang - before.ang)).toBeCloseTo(Number(want) * Math.PI / 2, 2)
})
