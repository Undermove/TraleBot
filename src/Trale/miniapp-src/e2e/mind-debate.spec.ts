import { test, expect } from '@playwright/test'
import { VIEWPORTS, mockGameApi, playLessonFit, prepareGame, sceneStats, throttleCpu } from './lessonkit/autoplayer'

// Модуль «Спор до конца» (mind-debate): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцены башни и суда укладываются в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'mind-debate', TITLE = 'Спор до конца'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`mind-debate: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(360_000)
      await prepareGame(page, { date: '2026-12-20' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size })
      expect(r.steps).toBeGreaterThanOrEqual(4)
      // разминки соседей настоящие, не запасные
      expect(r.fallbacks).toBe(0)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/mind-debate/'))).toBe(true)
    })
  }
}

// Плавность: урок целиком на процессоре ×4, судим по последним 240 кадрам — это сцена механики.
for (const [n, what] of [[10, 'башня, суд и весы'], [12, 'кошачий суд']] as const) {
  test(`mind-debate: ${what} — плавно на медленном телефоне`, async ({ page }) => {
    test.setTimeout(480_000)
    await prepareGame(page, { date: '2026-12-20' })
    await mockGameApi(page, ID, TITLE, 15)
    await throttleCpu(page)
    await playLessonFit(page, ID, n, { size: [390, 700], stuckMs: 60_000, timeoutMs: 460_000 })
    const s = await sceneStats(page)
    console.log(`mind-debate ${what}: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
    expect(s.frames).toBeGreaterThan(100)
    expect(s.p95).toBeLessThanOrEqual(16)
  })
}
