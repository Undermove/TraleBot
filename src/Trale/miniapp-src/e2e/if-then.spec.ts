import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Если…» (if-then): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцена «Прогноз погоды» укладывается в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'if-then', TITLE = 'Если…'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`if-then: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(360_000)
      await prepareGame(page, { date: '2026-12-20' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size })
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 || n === 10 ? 3 : 4)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/if-then/'))).toBe(true)
    })
  }
}

test('if-then: прогноз погоды плавный на медленном телефоне', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-20' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // урок 4 начинается с прогноза (разминка)
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=4`)
  await page.waitForFunction(() => !!document.querySelector('.it-sky canvas'), null, { timeout: 20_000 })
  // дождь: самая тяжёлая погода
  await page.evaluate(() => { const b = document.querySelector('.it-tray [data-go]') as HTMLElement | null; b?.click() })
  const s = await measureScene(page)
  console.log(`if-then forecast: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})
