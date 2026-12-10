import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Выходные» (past-weekend): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцена «Поездка по маленькой Грузии» укладывается в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'past-weekend', TITLE = 'Выходные'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`past-weekend: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(300_000)
      await prepareGame(page, { date: '2026-12-11' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size })
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 ? 3 : 5)
      await expect(page.locator('#level-next')).toBeInViewport()
      if (n === 15) await expect(page.locator('.md .card.end.diploma .pw-fin canvas')).toBeVisible()
      else await expect(page.locator('.md .card.end .bank')).toBeVisible()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/past-weekend/'))).toBe(true)
    })
  }
}

test('past-weekend: сцена поездки плавная на медленном телефоне', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-11' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // пятый урок начинается с «Поездки»
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=5`)
  await page.waitForFunction(() => !!(window as any).__scene, null, { timeout: 20_000 })
  await page.evaluate(() => (window as any).__scene.demo(true))
  const s = await measureScene(page)
  console.log(`past-weekend scene: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})
