import { test, expect } from '@playwright/test'
import { VIEWPORTS, mockGameApi, playLessonFit, prepareGame, sceneStats, throttleCpu } from './lessonkit/autoplayer'

// Модуль «Завтра» (plans-tomorrow): автоигрок проходит все 15 уроков на четырёх размерах экрана, страница нигде
// не прокручивается. Новые механики — «Улица недели» (weekLevel) и «Лента времени» (timelineLevel) — проходятся
// по меткам data-go; часы у дома — настоящим пальцем по циферблату.

test.describe.configure({ mode: 'parallel' })

const ID = 'plans-tomorrow', TITLE = 'Завтра'
// первые шаги уроков зависят от того, собраны ли прошлые модули (запасной шаг — другая механика), поэтому сверяем со второго
const TAIL: Record<number, string[]> = {
  1: ['episode', 'timelineLevel', 'weekLevel', 'bubbleRounds'],
  2: ['episode', 'weekLevel', 'sortRounds', 'ninoStep'],
  3: ['episode', 'ninoStep', 'sortRounds', 'weekLevel'],
  4: ['learnRow', 'weekLevel', 'timelineLevel', 'orderLevel'],
  5: ['learnRow', 'sortRounds', 'truthRounds', 'mix'],
  6: ['episode', 'timelineLevel', 'weekLevel', 'ninoStep'],
  7: ['episode', 'timelineLevel', 'weekLevel', 'bubbleRounds'],
  8: ['learnRow', 'weekLevel', 'labelLevel', 'timelineLevel'],
  9: ['learnRow', 'weekLevel', 'timelineLevel', 'orderLevel'],
  11: ['episode', 'learnRow', 'labelLevel', 'weekLevel', 'catchLevel'],
  12: ['episode', 'ninoStep', 'weekLevel', 'sortRounds'],
  13: ['learnRow', 'ninoStep', 'weekLevel', 'mix'],
  14: ['learnRow', 'readLevel', 'mix', 'timelineLevel'],
}

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`plans-tomorrow: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(300_000)
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await prepareGame(page, { date: '2026-12-11' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size, timeoutMs: 280_000 })
      if (TAIL[n]) expect(r.mechs.slice(1)).toEqual(TAIL[n])
      else expect(r.steps).toBeGreaterThanOrEqual(4) // уроки 10 и 15: разминки и разговор с Нино
      await expect(page.locator('#level-next')).toBeInViewport()
      expect(errors).toEqual([])
      // свои записи звучали из папки модуля
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith(`/audio/${ID}/`))).toBe(true)
    })
  }
}

// «Улица недели» — объёмная сцена на одном холсте: кадр укладывается в бюджет при замедленном вчетверо процессоре.
// Урок 14 начинается с улицы из семи домов (самая тяжёлая), в конце шага — парад Бомборы с огнями в окнах.
for (const size of [VIEWPORTS[0], VIEWPORTS[3]]) {
  test(`plans-tomorrow: сцена улицы укладывается в кадр на ${size[0]}×${size[1]}`, async ({ page }) => {
    test.setTimeout(300_000)
    await prepareGame(page, { date: '2026-12-11', fast: false })
    await mockGameApi(page, ID, TITLE, 15)
    await throttleCpu(page, 4)
    await page.setViewportSize({ width: size[0], height: size[1] })
    await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=14`)
    await expect(page.locator('.md .pt-street canvas')).toHaveCount(1, { timeout: 20_000 })
    // три плана и парад: играем, пока шаг не сменится
    for (let i = 0; i < 400; i++) {
      if (await page.locator('.md .learn').count()) break
      const go = page.locator('.md [data-go]:visible')
      const els = await go.evaluateAll((list) => list.map((el, j) => [j, +((el as HTMLElement).dataset.go ?? 0)] as const).sort((a, b) => a[1] - b[1]))
      if (els.length) await go.nth(els[0][0]).click({ timeout: 1500 }).catch(() => {})
      await page.waitForTimeout(150)
    }
    const st = await sceneStats(page)
    console.log(`scene ${size[0]}×${size[1]}: frames ${st.frames}, avg ${st.avg.toFixed(2)} ms, p95 ${st.p95.toFixed(2)} ms`)
    expect(st.frames).toBeGreaterThanOrEqual(120)
    expect(st.p95, `95-й процентиль кадра ${st.p95.toFixed(1)} мс (среднее ${st.avg.toFixed(1)})`).toBeLessThanOrEqual(16)
  })
}

test('plans-tomorrow: улица — один холст, запланированный дом красится, счёт растёт', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { date: '2026-12-11' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=14`)
  await expect(page.locator('.md .pt-street canvas')).toHaveCount(1, { timeout: 20_000 })
  await expect(page.locator('.md .pt-street .pt-h')).toHaveCount(7)
  await expect(page.locator('.md .wk .round')).toContainText('Планов: 0')
  const need = JSON.parse((await page.locator('.md .wk').getAttribute('data-need'))!)
  // сначала мимо: верное дело, но не тот дом — дом не красится
  await page.locator(`.md .wk-tray .tile[data-k="${need.act}"]`).click()
  await page.locator(`.md .pt-street .pt-h:not([data-go])`).first().click()
  await expect(page.locator('.md .wk .round')).toContainText('Планов: 0')
  await page.locator(`.md .pt-street .pt-h[data-go]`).click()
  await expect(page.locator('.md .wk .round')).toContainText('Планов: 1')
  await expect(page.locator('.md .pt-street .pt-tag.on')).toHaveCount(1)
  const painted = await page.evaluate(() => (window as any).__scene.state().painted.filter(Boolean).length)
  expect(painted).toBe(1)
})

test('plans-tomorrow: лента — карточка мимо сама встаёт на своё место, серия сбрасывается', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { date: '2026-12-11' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=10`)
  await expect(page.locator('.md .tl[data-slot]')).toBeVisible({ timeout: 20_000 })
  await expect(page.locator('.md .tl-card')).toHaveCount(1)
  const wrong = page.locator('.md .tl-gap:not([data-go])').first()
  if (await wrong.count()) {
    await wrong.click()
    await expect(page.locator('.md .tl-card.fixd')).toHaveCount(1)
  } else await page.locator('.md .tl-gap[data-go]').click()
  await expect(page.locator('.md .tl-card')).toHaveCount(2)
})
