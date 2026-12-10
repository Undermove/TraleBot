import { test, expect } from '@playwright/test'
import { VIEWPORTS, mockGameApi, playLessonFit, prepareGame, sceneStats, throttleCpu } from './lessonkit/autoplayer'

// Демонстрационный урок общего набора (lessonkit): разминка из колоды, мультик с новыми ходами (prefix, split, cutAt,
// dropLast, rewind), старая механика, смесь со случайным повторением и шагом «Города», чужая механика по имени
// (запасной шаг), итог. Автоигрок проходит его на четырёх размерах экрана, страница нигде не прокручивается.

test.describe.configure({ mode: 'parallel' })

for (const size of VIEWPORTS) {
  test(`lessonkit demo: автоигрок проходит урок без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
    test.setTimeout(240_000)
    await prepareGame(page, { date: '2026-12-10' })
    await mockGameApi(page, 'lk-demo', 'Демо', 2)
    const r = await playLessonFit(page, 'lk-demo', 1, { size })
    // последний шаг — «Штамп» модуля «Вчера»: пока модуля нет в сборке, вместо него запасной шаг
    expect(r.mechs).toEqual(['bubbleRounds', 'episode', 'learnRow', 'sortRounds', 'mix', r.fallbacks ? 'bubbleRounds' : 'stampLevel'])
    expect(r.fallbacks).toBeLessThanOrEqual(1)
    // итог: копилка и кнопка «Дальше» — на экране
    await expect(page.locator('.md .card.end .bank')).toBeVisible()
    await expect(page.locator('#level-next')).toBeInViewport()
    // записи: свои — из папки модуля, разминка — из «По городу»
    const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
    expect(said.some((u) => u.startsWith('/audio/lk-demo/'))).toBe(true)
    expect(said.some((u) => u.startsWith('/audio/city/'))).toBe(true)
    // «Дальше» ведёт к короткой проверке
    await page.locator('#level-next').click()
    await expect(page.getByText('Вопрос 1')).toBeVisible()
  })
}

// Случайное повторение меняется по дням: разные даты дают разные родные механики (такси, часы, стойка, табличка…)
for (const date of ['2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16']) {
  test(`lessonkit demo: случайный раунд дня ${date} проходится`, async ({ page }) => {
    test.setTimeout(240_000)
    await prepareGame(page, { date })
    await mockGameApi(page, 'lk-demo', 'Демо', 2)
    const r = await playLessonFit(page, 'lk-demo', 1, { size: [360, 560] })
    expect(r.steps).toBe(6)
  })
}

test('lessonkit demo: в обычной сборке (без ?playwright=1) демо-урок — не игра', async ({ page }) => {
  await prepareGame(page)
  await mockGameApi(page, 'lk-demo', 'Демо', 2)
  await page.goto('/?moduleId=lk-demo&lessonId=1')
  await page.waitForTimeout(1500)
  await expect(page.locator('.md .game')).toHaveCount(0)
})

// Урок 2 — объёмная сцена: город, по которому Бомбора идёт пешком. Один холст, кадр укладывается в бюджет
// при замедленном вчетверо процессоре, страница не прокручивается.
for (const size of VIEWPORTS) {
  test(`lessonkit demo: сцена города проходится и укладывается в кадр на ${size[0]}×${size[1]}`, async ({ page }) => {
    test.setTimeout(240_000)
    await prepareGame(page, { date: '2026-12-10', fast: false })
    await mockGameApi(page, 'lk-demo', 'Демо', 2)
    await throttleCpu(page, 4)
    const r = await playLessonFit(page, 'lk-demo', 2, { size })
    expect(r.mechs).toEqual(['pairsLevel', 'walkLevel'])
    const st = await sceneStats(page)
    expect(st.frames).toBeGreaterThanOrEqual(120)
    expect(st.p95, `95-й процентиль кадра ${st.p95.toFixed(1)} мс (среднее ${st.avg.toFixed(1)})`).toBeLessThanOrEqual(16)
    console.log(`scene ${size[0]}×${size[1]}: frames ${st.frames}, avg ${st.avg.toFixed(2)} ms, p95 ${st.p95.toFixed(2)} ms`)
  })
}

test('lessonkit demo: в сцене города один холст, Бомбора оставляет следы, в покое кадры не идут', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { date: '2026-12-10' })
  await mockGameApi(page, 'lk-demo', 'Демо', 2)
  let checked = false
  // свой обработчик механики: перед первым ходом — проверки сцены, потом обычные нажатия по data-go
  const town = {
    name: 'town', match: '.lk-town',
    async play(p: typeof page) {
      if (!checked) {
        checked = true
        await expect(p.locator('.md .lk-town .lk-lot')).toHaveCount(9)
        await expect(p.locator('.md .lk-town canvas')).toHaveCount(1)
        await p.waitForTimeout(900)
        const idle0 = (await sceneStats(p)).frames
        await p.waitForTimeout(700)
        expect((await sceneStats(p)).frames - idle0, 'в покое сцена не рисует кадры').toBeLessThanOrEqual(1)
        await p.locator('.md .lk-lot[data-go]').click()
        await expect.poll(async () => (await sceneStats(p)).frames - idle0).toBeGreaterThan(10)
        await p.screenshot({ path: 'test-results/lk-demo-town.png' })
        return true
      }
      try { await p.locator('.md .lk-lot[data-go]').click({ timeout: 800 }); return true } catch { return false }
    },
  }
  const r = await playLessonFit(page, 'lk-demo', 2, { size: [390, 700], handlers: [town] })
  expect(checked).toBe(true)
  expect(r.steps).toBe(2)
})
