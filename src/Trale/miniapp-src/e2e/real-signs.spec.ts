import { test, expect, type Page } from '@playwright/test'
import { VIEWPORTS, autoplayLesson, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Сделано, закрыто» (real-signs): автоигрок проходит все 15 уроков на четырёх размерах экрана, страница нигде
// не прокручивается; витрина и обе ленты пекарни укладываются в порог плавности; ошибка показывает сценку и даёт сыграть дальше.

test.describe.configure({ mode: 'parallel' })
const ID = 'real-signs', TITLE = 'Сделано, закрыто', DATE = '2026-12-24'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`real-signs: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(360_000)
      await prepareGame(page, { date: DATE })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size })
      expect(r.steps).toBeGreaterThanOrEqual(4)
      expect(r.fallbacks).toBe(0)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/real-signs/'))).toBe(true)
    })
  }
}

/** Доиграть урок до первого шага с нужной механикой и остановиться на нём. */
const STOP = 'стоп: дошли'
async function playTo(page: Page, lesson: number, mech: string, ready: string, fast = true) {
  await prepareGame(page, { fast, date: DATE })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=${lesson}`)
  await autoplayLesson(page, { onTick: async (_, at) => { if (at.mech === mech) throw new Error(STOP) } }).catch((e: Error) => { if (e.message !== STOP) throw e })
  await expect(page.locator(ready).first()).toBeVisible({ timeout: 20_000 })
}

test('real-signs: витрина с паром и очередью плавная на медленном телефоне', async ({ page }) => {
  test.setTimeout(180_000)
  await playTo(page, 14, 'vitrina', '.sg-win canvas')
  await page.waitForTimeout(800)
  const s = await measureScene(page)
  console.log(`real-signs витрина: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})

test('real-signs: сунулся не в ту дверь — видит сценку, теряет полчаса и играет дальше', async ({ page }) => {
  test.setTimeout(180_000)
  await playTo(page, 1, 'errandLevel', '.sg-door')
  await page.waitForFunction(() => (window as any).__errand?.door >= 0)
  const good = await page.evaluate(() => (window as any).__errand.door as number), t0 = await page.evaluate(() => (window as any).__errand.time as number)
  // первая дверь, куда сейчас не надо
  const bad = await page.locator('.sg-door').evaluateAll((els, g) => els.map((e) => +(e as HTMLElement).dataset.i!).find((i) => i !== g && !/ღიაა/.test(els[i].textContent ?? '')) ?? -1, good)
  expect(bad).toBeGreaterThanOrEqual(0)
  await page.locator(`.sg-door[data-i="${bad}"] .porch`).click()
  await expect(page.locator('.sg-over .cap em')).toBeVisible({ timeout: 10_000 })
  await expect(page.locator('.sg-over .cap span')).not.toBeEmpty()
  await page.locator('.sg-over .sg-go').click()
  await page.waitForFunction((t) => (window as any).__errand?.time === t + 0.5, t0)
  await expect(page.locator('.sg-over')).toBeHidden()
})

test('real-signs: поднос не на ту станцию — сценка, тот же поднос возвращается с переводом', async ({ page }) => {
  test.setTimeout(180_000)
  await playTo(page, 6, 'bakeryLevel', '.sg-tray.act')
  const now = await page.evaluate(() => (window as any).__bakery as { tray: string; station: string })
  const wrong = ['table', 'oven', 'pack'].find((s) => s !== now.station)!
  await page.locator(`.sg-st[data-st="${wrong}"]`).click()
  await expect(page.locator('.sg-over .cap em')).toBeVisible({ timeout: 10_000 })
  await page.locator('.sg-over .sg-go').click()
  await expect(page.locator('.sg-over')).toBeHidden()
  await expect(page.locator('.sg-tray.act')).toBeVisible({ timeout: 10_000 })
})

test('real-signs: поднос можно смахнуть пальцем на станцию', async ({ page }) => {
  test.setTimeout(180_000)
  await playTo(page, 6, 'bakeryLevel', '.sg-tray.act')
  await page.waitForTimeout(700)
  const st = await page.evaluate(() => (window as any).__bakery.station as string)
  const a = (await page.locator('.sg-tray.act').boundingBox())!, b = (await page.locator(`.sg-st[data-st="${st}"]`).boundingBox())!
  await page.mouse.move(a.x + a.width / 2, a.y + a.height * 0.7); await page.mouse.down()
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 30, { steps: 6 }); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 3 }); await page.mouse.up()
  await expect(page.locator('.sg-shelf i.on').first()).toBeVisible({ timeout: 5_000 })
})
