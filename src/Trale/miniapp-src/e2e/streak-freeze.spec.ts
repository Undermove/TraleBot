import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'fs'
import { resolve } from 'path'
import { setup } from './verbs-section.setup'
import { referralOffer } from './profile.setup'

// Заморозка серии видна: на главной один раз — «Заморозка спасла серию · осталось N»,
// в профиле — ледяная клетка со снежинкой в тепловой карте, «заморозка» в подписи и карточка «заморозки».
// FREEZE_SHOTS=<папка> — сохранить снимки для проверки глазами.

const utcDay = (ago: number) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10)
const shotsDir = process.env.FREEZE_SHOTS

async function shot(page: Page, name: string) {
  if (!shotsDir) return
  mkdirSync(shotsDir, { recursive: true })
  await page.waitForTimeout(500)
  await page.screenshot({ path: resolve(shotsDir, `${name}.png`) })
}

// Каталог с теорией уроков — без неё профиль не строит виджет алфавита.
const lesson = (id: number, title: string) => ({ id, title, short: '', theory: { title, goal: '', blocks: [] } })
const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [
    { id: 'alphabet-progressive', title: 'Алфавит', emoji: '', description: '', lessons: [lesson(1, 'Первые буквы'), lesson(2, 'Ещё буквы')] },
    { id: 'my-vocabulary', title: 'Мой словарь', emoji: '', description: 'Личный словарь', lessons: [] }
  ]
}

async function openApp(page: Page) {
  await setup(page)
  await page.route('**/api/miniapp/content', (route) => route.fulfill({ json: catalog }))
  const progress = {
    xp: 140, streak: 6, lastPlayedAtUtc: `${utcDay(0)}T06:25:00Z`, completedLessons: { 'alphabet-progressive': [1] },
    xpSpent: 0, totalTreatsGiven: 0, lastFedAtUtc: null, lastTreatIndex: null, streakFreezes: 2, lastFrozenDay: utcDay(1)
  }
  await page.route('**/api/miniapp/me', (route) => route.fulfill({
    json: {
      authenticated: true, isPro: false, isTrialActive: true, trialDaysLeft: 3, hasAccess: true,
      shouldShowReferralExtensionCta: false, level: 'beginner', vocabularyCount: 0, uiHintsSeen: [], progress
    }
  }))
  await page.route('**/api/miniapp/activity-days*', (route) => route.fulfill({
    json: {
      dates: [6, 5, 4, 3, 2, 0].map((ago) => `${utcDay(ago)}T12:00:00Z`),
      frozenDays: [utcDay(1)],
      streakFreezes: 2
    }
  }))
  await page.route('**/api/miniapp/referral', (route) => route.fulfill({ json: referralOffer('trial') }))
  await page.route('https://telegram.org/**', (route) => route.abort())
  await page.goto('/?playwright=1')
}

const noSidewaysScroll = async (page: Page, width: number) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)

for (const [width, height] of [[390, 700], [320, 600]] as const) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height } })

    test('заморозку видно: строка на главной один раз, клетка и карточка в профиле', async ({ page }) => {
      await openApp(page)

      const note = page.getByTestId('streak-freeze-note')
      await expect(note).toHaveText('Заморозка спасла серию · осталось 2')
      const box = (await note.locator('> div').boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
      await noSidewaysScroll(page, width)
      await shot(page, `home-${width}x${height}`)

      await page.getByRole('button', { name: 'Профиль', exact: true }).click()
      const frozen = page.locator('[data-frozen="true"]')
      await expect(frozen).toHaveCount(1)
      await expect(frozen).toHaveAttribute('title', `${utcDay(1)} · заморозка`)
      await expect(page.getByTestId('heatmap-legend-frozen')).toHaveText('заморозка')
      const card = page.getByTestId('stat-freezes')
      await expect(card).toContainText('заморозки')
      await expect(card).toContainText('2')
      // Подписи карточек влезают в карточки.
      const overflowing = await page.locator('[data-stat-label]').evaluateAll((els) =>
        els.filter((el) => el.scrollWidth > el.clientWidth + 0.5).map((el) => el.textContent))
      expect(overflowing).toEqual([])
      await noSidewaysScroll(page, width)
      await card.scrollIntoViewIfNeeded()
      await shot(page, `profile-${width}x${height}`)

      // Второй раз строка на главной не появляется — ни после профиля, ни после перезапуска.
      await page.getByRole('button', { name: 'Назад' }).click()
      await expect(page.getByTestId('dashboard-today')).toBeVisible()
      await expect(note).toHaveCount(0)
      await page.reload()
      await expect(page.getByTestId('dashboard-today')).toBeVisible()
      await expect(note).toHaveCount(0)
      await shot(page, `home-seen-${width}x${height}`)
    })
  })
}
