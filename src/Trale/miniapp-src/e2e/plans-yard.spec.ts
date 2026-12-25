import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Наш двор» (plans-yard): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцена «Двор с балконами» укладывается в порог плавности.
// Запуск только этого файла и с одним воркером: npx playwright test e2e/plans-yard.spec.ts --workers=1

test.describe.configure({ mode: 'parallel' })
const ID = 'plans-yard', TITLE = 'Наш двор'
const ONLY = process.env.PY_LESSONS ? process.env.PY_LESSONS.split(',').map(Number) : null
const SIZES = process.env.PY_SIZES ? VIEWPORTS.filter((v) => process.env.PY_SIZES!.split(',').includes(`${v[0]}x${v[1]}`)) : VIEWPORTS

for (const size of SIZES) {
  for (let n = 1; n <= 15; n++) {
    if (ONLY && !ONLY.includes(n)) continue
    test(`plans-yard: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(420_000)
      await prepareGame(page, { date: '2027-01-04' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size, timeoutMs: 400_000 })
      expect(r.steps).toBeGreaterThanOrEqual(4)
      expect(r.fallbacks).toBe(0)
      await expect(page.locator('#level-next')).toBeInViewport()
      if (n === 15) await expect(page.locator('.md .card.end.diploma')).toBeVisible()
      else await expect(page.locator('.md .card.end .bank')).toBeVisible()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/plans-yard/'))).toBe(true)
    })
  }
}

test('plans-yard: двор с балконами плавный на медленном телефоне', async ({ page }) => {
  test.setTimeout(180_000)
  await prepareGame(page, { fast: false, date: '2027-01-04' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // третий урок начинается с крика на слух (разминка callLevel)
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=3`)
  await page.waitForFunction(() => !!(window as any).__scene?.yard, null, { timeout: 60_000 })
  const st = await page.evaluate(() => (window as any).__scene.yard.state())
  expect(st.size[0]).toBeGreaterThan(200)
  expect(st.lesson).toBe(3)
  const s = await measureScene(page)
  console.log(`plans-yard yard: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
  expect(await page.locator('.md .yd-host canvas').count()).toBe(1)
})
