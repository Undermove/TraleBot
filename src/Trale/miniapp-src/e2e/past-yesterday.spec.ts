import { test, expect } from '@playwright/test'
import { VIEWPORTS, mockGameApi, playLessonFit, prepareGame, sceneStats, throttleCpu } from './lessonkit/autoplayer'

// Модуль «Вчера» (past-yesterday): автоигрок проходит все 15 уроков на четырёх размерах экрана, страница нигде
// не прокручивается. Новые механики — «Следы» (trailLevel, объёмный город) и «Штамп „сделано“» (stampLevel) —
// помечают верный ход атрибутом data-go. Сцена укладывается в кадр при замедленном вчетверо процессоре.

test.describe.configure({ mode: 'parallel' })
const ID = 'past-yesterday', TITLE = 'Вчера'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`вчера: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(300_000)
      await prepareGame(page, { date: '2026-12-10' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size, timeoutMs: 280_000 })
      expect(r.fallbacks).toBe(0)
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 ? 2 : 5)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith(`/audio/${ID}/`))).toBe(true)
    })
  }
}

// «Следы по Батуми»: один холст, кадр в бюджете при 4× замедлении, в покое кадры не идут
for (const size of VIEWPORTS) {
  test(`вчера: сцена «Следы» укладывается в кадр на ${size[0]}×${size[1]}`, async ({ page }) => {
    test.setTimeout(300_000)
    await prepareGame(page, { date: '2026-12-10', fast: false })
    await mockGameApi(page, ID, TITLE, 15)
    await throttleCpu(page, 4)
    let seen = false
    const trail = {
      name: 'trail', match: '.py-map',
      async play(p: typeof page) {
        if (!seen) { seen = true; await expect(p.locator('.md .py-map canvas')).toHaveCount(1); await expect(p.locator('.md .py-map .blk')).toHaveCount(9) }
        try { await p.locator('.md [data-go]').first().click({ timeout: 800 }); return true } catch { return false }
      },
    }
    const r = await playLessonFit(page, ID, 5, { size, handlers: [trail], timeoutMs: 280_000 })
    expect(seen).toBe(true)
    expect(r.mechs).toContain('trailLevel')
    const st = await sceneStats(page)
    expect(st.frames).toBeGreaterThanOrEqual(120)
    console.log(`trail scene ${size[0]}×${size[1]}: frames ${st.frames}, avg ${st.avg.toFixed(2)} ms, p95 ${st.p95.toFixed(2)} ms`)
    expect(st.p95, `95-й процентиль кадра ${st.p95.toFixed(1)} мс (среднее ${st.avg.toFixed(1)})`).toBeLessThanOrEqual(16)
  })
}

test('вчера: следы, окна и вечер — мир сцены меняется от ходов', async ({ page }) => {
  test.setTimeout(240_000)
  await prepareGame(page, { date: '2026-12-10' })
  await mockGameApi(page, ID, TITLE, 15)
  let last: any = null
  const r = await playLessonFit(page, ID, 1, { size: [390, 700], onTick: async (p) => { const s = await p.evaluate(() => (window as any).__scene?.state?.()); if (s) last = s } })
  expect(r.mechs).toEqual(['bubbleRounds', 'episode', 'learnRow', 'trailLevel', 'sortRounds'])
  expect(last.count).toBe(3)
  expect(last.prints).toBeGreaterThan(10)
  expect(last.lit.length).toBeGreaterThanOrEqual(2)
  expect(last.dusk).toBe(1)
  // урок 1: город ещё «глиняный»
  expect(last.painted).toEqual([])
})
