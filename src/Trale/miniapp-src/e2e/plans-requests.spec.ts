import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Сделай, пожалуйста» (plans-requests): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцена «Кухня» укладывается в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'plans-requests', TITLE = 'Сделай, пожалуйста'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`plans-requests: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(420_000)
      await prepareGame(page, { date: '2026-12-11' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size, timeoutMs: 400_000 })
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 ? 4 : 4)
      await expect(page.locator('#level-next')).toBeInViewport()
      if (n === 15) await expect(page.locator('.md .card.end.diploma')).toBeVisible()
      else await expect(page.locator('.md .card.end .bank')).toBeVisible()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/plans-requests/'))).toBe(true)
    })
  }
}

test('plans-requests: кухня плавная на медленном телефоне', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-11' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // пятый урок начинается с кухни (doLevel)
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=5`)
  await page.waitForFunction(() => !!(window as any).__scene?.kitchen, null, { timeout: 20_000 })
  const st = await page.evaluate(() => { const s = (window as any).__scene; return { pose: s.pose(), state: s.state() } })
  expect(st.pose).toContain('bom@')
  expect(st.state.size[0]).toBeGreaterThan(200)
  await page.evaluate(() => (window as any).__scene.kitchen.demo(true))
  const s = await measureScene(page)
  console.log(`plans-requests scene: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
  // один холст на сцену
  expect(await page.locator('.md .kscene canvas').count()).toBe(1)
})
