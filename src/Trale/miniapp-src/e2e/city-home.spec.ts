import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Дом и адрес» (city-home): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцена «Квартира Нино» укладывается в порог плавности.
// Запуск только этого файла и с одним воркером: npx playwright test e2e/city-home.spec.ts --workers=1

test.describe.configure({ mode: 'parallel' })
const ID = 'city-home', TITLE = 'Дом и адрес'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`city-home: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(420_000)
      await prepareGame(page, { date: '2026-12-11' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size, timeoutMs: 400_000 })
      expect(r.steps).toBeGreaterThanOrEqual(4)
      expect(r.fallbacks).toBe(0)
      await expect(page.locator('#level-next')).toBeInViewport()
      if (n === 15) await expect(page.locator('.md .card.end.diploma')).toBeVisible()
      else await expect(page.locator('.md .card.end .bank')).toBeVisible()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/city-home/'))).toBe(true)
    })
  }
}

test('city-home: квартира плавная на медленном телефоне и помнит мебель между уроками', async ({ page }) => {
  test.setTimeout(180_000)
  await prepareGame(page, { fast: false, date: '2026-12-11' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // восьмой урок начинается с квартиры (разминка furnishLevel); сначала кладём «прошлую» расстановку
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=7`)
  await page.evaluate(() => localStorage.setItem('tralebot.cityHome.flat.v1', JSON.stringify([{ k: 'sofa', big: true, room: 'room' }, { k: 'table', big: true, room: 'kitchen' }])))
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=8`)
  await page.waitForFunction(() => !!(window as any).__scene?.flat, null, { timeout: 60_000 })
  const st = await page.evaluate(() => (window as any).__scene.flat.state())
  expect(st.things.map((t: any) => t.k)).toEqual(expect.arrayContaining(['sofa', 'table']))
  expect(st.lit).toEqual(expect.arrayContaining(['room', 'kitchen']))
  expect(st.size[0]).toBeGreaterThan(200)
  await page.evaluate(() => (window as any).__scene.flat.demo(true))
  const s = await measureScene(page)
  console.log(`city-home scene: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
  expect(await page.locator('.md .hscene canvas').count()).toBe(1)
})
