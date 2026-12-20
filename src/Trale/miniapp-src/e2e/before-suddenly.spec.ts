import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «И тут вдруг» (before-suddenly): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцена «Комикс» укладывается в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'before-suddenly', TITLE = 'И тут вдруг'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`before-suddenly: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(360_000)
      await prepareGame(page, { date: '2026-12-20' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size })
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 || n === 10 ? 3 : 4)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/before-suddenly/'))).toBe(true)
    })
  }
}

test('before-suddenly: комикс плавный на медленном телефоне', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-20' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // урок 3: третий шаг — «Комикс»; первые два проходит автоигрок
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=5`)
  // урок 5 начинается с ленты; комикс — второй шаг. Ждём холст комикса
  await page.waitForFunction(() => !!document.querySelector('.bs-tl-stage, .bs-cm canvas'), null, { timeout: 20_000 })
  for (let i = 0; i < 40 && !(await page.locator('.bs-cm canvas').count()); i++) {
    const go = page.locator('[data-go]:visible').first()
    if (await go.count()) await go.click({ force: true }).catch(() => {})
    await page.waitForTimeout(400)
  }
  await page.waitForFunction(() => !!document.querySelector('.bs-cm canvas'), null, { timeout: 30_000 })
  const s = await measureScene(page)
  console.log(`before-suddenly comic: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})
