import { test, expect } from '@playwright/test'
import { VIEWPORTS, mockGameApi, playLessonFit, prepareGame, sceneStats, throttleCpu } from './lessonkit/autoplayer'

// Модуль «Кто это сделал» (past-who): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается. Новые механики (caseLevel, arrowLevel) проходятся по data-go.

test.describe.configure({ mode: 'parallel' })

const ID = 'past-who', TITLE = 'Кто это сделал'
const LESSONS = Array.from({ length: 15 }, (_, i) => i + 1)

for (const size of VIEWPORTS) for (const n of LESSONS) {
  test(`past-who: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
    test.setTimeout(300_000)
    await prepareGame(page, { date: '2026-12-11' })
    await mockGameApi(page, ID, TITLE)
    const r = await playLessonFit(page, ID, n, { size, timeoutMs: 280_000, stuckMs: 30_000 })
    expect(r.steps).toBeGreaterThanOrEqual(3)
    await expect(page.locator('#level-next')).toBeInViewport()
    const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
    expect(said.some((u) => u.startsWith('/audio/past-who/'))).toBe(true)
  })
}

// Сцена «Квартира в разрезе»: при замедленном вчетверо процессоре кадр укладывается в бюджет
for (const size of [[390, 700], [360, 560]] as [number, number][]) {
  test(`past-who: сцена квартиры укладывается в кадр на ${size[0]}×${size[1]}`, async ({ page }) => {
    test.setTimeout(300_000)
    await prepareGame(page, { date: '2026-12-11', fast: false })
    await mockGameApi(page, ID, TITLE)
    await throttleCpu(page, 4)
    const r = await playLessonFit(page, ID, 11, { size, timeoutMs: 280_000, stuckMs: 40_000 })
    expect(r.mechs).toContain('caseLevel')
    const st = await sceneStats(page)
    expect(st.frames).toBeGreaterThanOrEqual(120)
    console.log(`past-who scene ${size[0]}×${size[1]}: frames ${st.frames}, avg ${st.avg.toFixed(2)} ms, p95 ${st.p95.toFixed(2)} ms`)
    expect(st.p95, `95-й процентиль кадра ${st.p95.toFixed(1)} мс (среднее ${st.avg.toFixed(1)})`).toBeLessThanOrEqual(16)
  })
}

test('past-who: в квартире один холст, верный жетон запускает повтор и закрывает дело', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { date: '2026-12-11' })
  await mockGameApi(page, ID, TITLE)
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=5`)
  const root = page.locator('.pw-case')
  await expect(root).toBeVisible({ timeout: 20_000 })
  await expect(page.locator('.pw-room canvas')).toHaveCount(1)
  await expect(page.locator('.pw-token[data-go]')).toBeVisible()
  // вещи, которые подсвечиваются вместе, не перекрывают друг друга: по каждой можно попасть пальцем
  const boxes = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll<HTMLElement>('.pw-hit')].map((b) => { const r = b.getBoundingClientRect(); return [b.dataset.thing, [r.left, r.top, r.right, r.bottom]] })))
  for (const [a, b] of [['khach', 'cup'], ['khach', 'cheese'], ['bread', 'cheese'], ['key', 'bag'], ['window', 'door'], ['door', 'cup'], ['in', 'bread'], ['cup', 'cheese'], ['phone', 'key'], ['phone', 'bag']]) {
    const A = boxes[a], B = boxes[b]
    expect(A[2] <= B[0] || B[2] <= A[0] || A[3] <= B[1] || B[3] <= A[1], `кнопки «${a}» и «${b}» перекрываются`).toBe(true)
    expect(A[2] - A[0]).toBeGreaterThanOrEqual(44)
  }
  // невиновный: «не я!», счёт не растёт
  const who = await root.getAttribute('data-who')
  await page.locator(`.pw-token:not([data-who="${who}"])`).first().click()
  await expect(page.locator('.pw-token .pw-bub:not([hidden])')).toBeVisible()
  await expect(page.locator('.pw-head b')).toHaveText('0')
  await page.locator('.pw-token[data-go]').click()
  await expect(page.locator('.pw-head b')).toHaveText('1', { timeout: 15_000 })
  const st = await page.evaluate(() => (window as any).__scene.state())
  expect(st.solved).toBe(1)
  expect(st.pins).toBe(1)
})

test('past-who: стрелка от не того героя пружинит обратно и подсвечивает значок', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { date: '2026-12-11' })
  await mockGameApi(page, ID, TITLE)
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=9`)
  // до arrowLevel — разминка и мультик: проходим их по общим правилам
  const { autoplayLesson } = await import('./lessonkit/autoplayer')
  let seen = false
  await autoplayLesson(page, { handlers: [{ name: 'arrow', match: '.pw-duel', async play(p) {
    if (!seen) {
      seen = true
      const from = await p.locator('.pw-duel').getAttribute('data-from')
      await p.locator(`.pw-hero.${from === 'a' ? 'b' : 'a'}`).click()
      await expect(p.locator('.pw-phrase.mk-on')).toBeVisible()
      await expect(p.locator('.md .tip')).toBeVisible()
    }
    const go = p.locator('.pw-hero[data-go]')
    if (await go.count()) { await go.click(); return true }
    return false
  } }] })
  expect(seen).toBe(true)
})
