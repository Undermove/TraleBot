import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame, sceneStats, throttleCpu } from './lessonkit/autoplayer'

// Модуль «Надо было…» (mind-should): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцена «Чердак с проектором» укладывается в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'mind-should', TITLE = 'Надо было…'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`mind-should: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(360_000)
      await prepareGame(page, { date: '2026-12-20' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size })
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 || n === 10 ? 3 : 4)
      expect(r.fallbacks).toBe(0)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/mind-should/'))).toBe(true)
    })
  }
}

test('mind-should: чердак с проектором плавный на медленном телефоне', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-20' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // урок 2 начинается с «Машины времени» (разминка): вещь дрожит, дождь идёт
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=2`)
  await page.waitForFunction(() => (window as any).__rewind?.state().phase === 'wind', null, { timeout: 60_000 })
  await page.evaluate(() => { const w = (window as any).__rewind; w.to(w.state().hit) })
  const s = await measureScene(page)
  console.log(`mind-should чердак: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})
test('mind-should: перрон плавный на медленном телефоне', async ({ page }) => {
  test.setTimeout(360_000)
  await prepareGame(page, { date: '2026-12-20' })
  await mockGameApi(page, ID, TITLE, 15)
  await throttleCpu(page)
  // урок 11 кончается перроном: последние 240 кадров — поезд, пар и броски
  await playLessonFit(page, ID, 11, { size: [390, 700] })
  const s = await sceneStats(page)
  console.log(`mind-should перрон: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.frames).toBeGreaterThan(100)
  expect(s.p95).toBeLessThanOrEqual(16)
})
