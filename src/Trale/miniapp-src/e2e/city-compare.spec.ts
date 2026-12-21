import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Что лучше?» (city-compare): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцена «Рынок у моря» укладывается в порог плавности.
// Запуск только этого файла и с одним воркером: npx playwright test e2e/city-compare.spec.ts --workers=1

test.describe.configure({ mode: 'parallel' })
const ID = 'city-compare', TITLE = 'Что лучше?'
const ONLY = process.env.CC_LESSONS ? process.env.CC_LESSONS.split(',').map(Number) : null
const SIZES = process.env.CC_SIZES ? VIEWPORTS.filter((v) => process.env.CC_SIZES!.split(',').includes(`${v[0]}x${v[1]}`)) : VIEWPORTS

for (const size of SIZES) {
  for (let n = 1; n <= 15; n++) {
    if (ONLY && !ONLY.includes(n)) continue
    test(`city-compare: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(420_000)
      await prepareGame(page, { date: '2026-12-21' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size, timeoutMs: 400_000 })
      expect(r.steps).toBeGreaterThanOrEqual(4)
      expect(r.fallbacks).toBe(0)
      await expect(page.locator('#level-next')).toBeInViewport()
      if (n === 15) await expect(page.locator('.md .card.end.diploma')).toBeVisible()
      else await expect(page.locator('.md .card.end .bank')).toBeVisible()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/city-compare/'))).toBe(true)
    })
  }
}

test('city-compare: рынок с весами плавный на медленном телефоне', async ({ page }) => {
  test.setTimeout(180_000)
  await prepareGame(page, { fast: false, date: '2026-12-21' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // четвёртый урок начинается с весов (разминка scaleLevel)
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=4`)
  await page.waitForFunction(() => !!(window as any).__scene?.market, null, { timeout: 60_000 })
  const st = await page.evaluate(() => (window as any).__scene.market.state())
  expect(st.size[0]).toBeGreaterThan(200)
  expect(st.lesson).toBe(4)
  const s = await measureScene(page)
  console.log(`city-compare market: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
  expect(await page.locator('.md .cc-host canvas').count()).toBe(1)
})
