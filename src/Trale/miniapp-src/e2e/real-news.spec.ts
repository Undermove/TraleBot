import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'
import type { Handler } from './lessonkit/autoplayer'

// Модуль «Новости» (real-news): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцена «Редакция» (в обеих играх она одна) укладывается в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'real-news', TITLE = 'Новости'
// слово едет по шкале: ловим касанием на ходу
const handlers: Handler[] = [{ name: 'слово на лету', match: '.rn-word[data-go]', play: (p) => p.locator('.rn-word[data-go]').first().dispatchEvent('pointerdown') }]

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`real-news: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(360_000)
      await prepareGame(page, { date: '2026-12-20' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size, handlers })
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 ? 3 : 4)
      expect(r.fallbacks).toBe(0)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/real-news/'))).toBe(true)
    })
  }
}

test('real-news: редакция и ручка приёмника плавные на медленном телефоне', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-20' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // урок 15 начинается с «Радио»: крутим ручку, пока идёт замер
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=15`)
  await page.waitForSelector('.rn-scene canvas', { timeout: 60_000 })
  const b = (await page.locator('.rn-knob').boundingBox())!, cx = b.x + b.width / 2, cy = b.y + b.height / 2, R = b.width * 0.42
  await page.mouse.move(cx + R, cy); await page.mouse.down()
  let on = true
  const turn = (async () => { for (let i = 0; on; i++) await page.mouse.move(cx + R * Math.cos(i / 9), cy + R * Math.sin(i / 9)) })()
  const s = await measureScene(page); on = false; await turn; await page.mouse.up()
  console.log(`real-news радио: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})

test('real-news: крути не ту станцию — поймать её нельзя выдать за нужную', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { date: '2026-12-20' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=15`)
  await page.waitForSelector('.rn-knob', { timeout: 60_000 })
  // лови на пустом месте шкалы: счёт не растёт
  await page.locator('.rn-catch').click({ force: true })
  await expect(page.locator('.rn-head b')).toHaveText('0')
})
