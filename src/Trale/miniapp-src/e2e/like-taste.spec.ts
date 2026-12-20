import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Нравится» (like-taste): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцена «Витрина» укладывается в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'like-taste', TITLE = 'Нравится'
const ONLY = process.env.LT_LESSONS ? process.env.LT_LESSONS.split(',').map(Number) : null

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    if (ONLY && !ONLY.includes(n)) continue
    test(`like-taste: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(360_000)
      await prepareGame(page, { date: '2026-12-20' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size })
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 || n === 10 ? 3 : 5)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/like-taste/'))).toBe(true)
    })
  }
}

test('like-taste: витрина плавная на медленном телефоне', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-20' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // урок 8 начинается с витрины
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=8`)
  await page.waitForFunction(() => !!document.querySelector('.lt-shop canvas'), null, { timeout: 20_000 })
  const s = await measureScene(page)
  console.log(`like-taste showcase: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})
