import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Который» (real-which): автоигрок проходит все 15 уроков на четырёх размерах экрана, страница нигде
// не прокручивается; дом с двенадцатью окнами укладывается в порог плавности; ошибка меняет загадку, а не наказывает.

test.describe.configure({ mode: 'parallel' })
const ID = 'real-which', TITLE = 'Который', DATE = '2026-12-24'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`real-which: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(360_000)
      await prepareGame(page, { date: DATE })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size })
      expect(r.steps).toBeGreaterThanOrEqual(n === 10 ? 3 : 4)
      expect(r.fallbacks).toBe(0)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/real-which/'))).toBe(true)
    })
  }
}

// Урок 15 начинается прямо с игры: двенадцать окон сразу на экране
const openHouse = async (page: import('@playwright/test').Page, fast: boolean) => {
  await prepareGame(page, { fast, date: DATE })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=15`)
  await page.waitForFunction(() => document.querySelectorAll('.rw-win').length === 12, null, { timeout: 30_000 })
}

test('real-which: дом с двенадцатью окнами плавный на медленном телефоне', async ({ page }) => {
  test.setTimeout(120_000)
  await openHouse(page, false)
  await page.waitForTimeout(1500)
  const s = await measureScene(page)
  console.log(`real-which house: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})

test('real-which: закрыл того самого — он возмущается, и загадка меняется', async ({ page }) => {
  test.setTimeout(120_000)
  await openHouse(page, true)
  await page.locator('.rw-card[data-go]').click()
  await page.waitForFunction(() => (window as any).__lineup?.clue)
  const target = await page.evaluate(() => (window as any).__lineup.target as number)
  await page.locator(`.rw-win[data-i="${target}"]`).click()
  await expect(page.locator('.rw-clue.bad')).toBeVisible()
  await expect(page.locator('.rw-clue.bad .ru')).toBeVisible()
  // ставни снова открыты, на столе новые улики
  await expect(page.locator('.rw-card')).not.toHaveCount(0, { timeout: 15_000 })
  expect(await page.evaluate(() => (window as any).__lineup.open)).toBe(12)
})

test('real-which: росчерк пальцем закрывает несколько окон', async ({ page }) => {
  test.setTimeout(120_000)
  await openHouse(page, true)
  await page.locator('.rw-card[data-go]').click()
  await page.waitForFunction(() => document.querySelectorAll('.rw-win[data-go]').length > 1)
  // два соседних по списку окна, которые надо закрыть, на одном этаже
  const pair = await page.evaluate(() => {
    const go = [...document.querySelectorAll<HTMLElement>('.rw-win[data-go]')].map((b) => +b.dataset.i!)
    return go.flatMap((a) => (a % 3 < 2 && go.includes(a + 1) ? [[a, a + 1]] : []))[0]
  })
  test.skip(!pair, 'в этом доме нет пары на одном этаже')
  const c = async (i: number) => { const b = (await page.locator(`.rw-win[data-i="${i}"]`).boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2] }
  const before = await page.evaluate(() => (window as any).__lineup.open as number)
  const [x1, y1] = await c(pair[0]), [x2, y2] = await c(pair[1])
  await page.mouse.move(x1, y1); await page.mouse.down(); await page.mouse.move((x1 + x2) / 2, y1, { steps: 4 }); await page.mouse.move(x2, y2, { steps: 4 }); await page.mouse.up()
  expect(await page.evaluate(() => (window as any).__lineup.open)).toBe(before - 2)
})
