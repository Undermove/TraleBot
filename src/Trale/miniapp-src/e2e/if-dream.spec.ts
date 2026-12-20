import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Если бы я…» (if-dream): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцена «Воздушный шар» укладывается в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'if-dream', TITLE = 'Если бы я…'
const ONLY = process.env.IDR_LESSONS ? process.env.IDR_LESSONS.split(',').map(Number) : null
const SIZES = process.env.IDR_SIZES ? VIEWPORTS.filter((v) => process.env.IDR_SIZES!.split(',').includes(`${v[0]}x${v[1]}`)) : VIEWPORTS

for (const size of SIZES) {
  for (let n = 1; n <= 15; n++) {
    if (ONLY && !ONLY.includes(n)) continue
    test(`if-dream: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(360_000)
      await prepareGame(page, { date: '2026-12-20' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size })
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 || n === 10 ? 3 : 5)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/if-dream/'))).toBe(true)
    })
  }
}

test('if-dream: воздушный шар плавный на медленном телефоне', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-20' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // урок 4 начинается с воздушного шара
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=4`)
  await page.waitForFunction(() => !!document.querySelector('.idr-sky canvas'), null, { timeout: 20_000 })
  const s = await measureScene(page)
  console.log(`if-dream balloon: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})
