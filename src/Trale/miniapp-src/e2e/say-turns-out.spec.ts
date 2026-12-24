import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Оказывается…» (say-turns-out): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцены «Фонарик» и «Камера» укладываются в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'say-turns-out', TITLE = 'Оказывается…'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`say-turns-out: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(360_000)
      await prepareGame(page, { date: '2026-12-20' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size })
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 || n === 10 ? 3 : 4)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/say-turns-out/'))).toBe(true)
    })
  }
}

test('say-turns-out: фонарик плавный на медленном телефоне', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-20' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // урок 14 начинается с фонарика (разминка): водим лучом по комнате, пока идёт замер
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=14`)
  await page.waitForFunction(() => (window as any).__torch?.phase === 'find', null, { timeout: 60_000 })
  const b = (await page.locator('.st-scene').boundingBox())!
  let on = true
  const sweep = (async () => { for (let i = 0; on; i++) await page.mouse.move(b.x + b.width * (0.5 + 0.4 * Math.sin(i / 7)), b.y + b.height * (0.5 + 0.35 * Math.cos(i / 11))) })()
  const s = await measureScene(page); on = false; await sweep
  console.log(`say-turns-out фонарик: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})

test('say-turns-out: камера плавная на медленном телефоне', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-20' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // урок 10 начинается с камеры: лента идёт сама, кот хозяйничает
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=10`)
  await page.waitForSelector('.st-tv canvas', { timeout: 60_000 })
  const s = await measureScene(page)
  console.log(`say-turns-out камера: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})
