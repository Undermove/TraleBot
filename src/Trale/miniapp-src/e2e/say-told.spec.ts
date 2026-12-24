import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Он сказал, что…» (say-told): автоигрок проходит все 15 уроков на четырёх размерах экрана, страница нигде
// не прокручивается; «Испорченный телефон» и «Передай дальше» отвечают и на неверный ход, их сцены укладываются в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'say-told', TITLE = 'Он сказал, что…'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`say-told: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(420_000)
      await prepareGame(page, { date: '2026-12-24' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size, timeoutMs: 360_000 })
      expect(r.steps).toBeGreaterThanOrEqual(4)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/say-told/'))).toBe(true)
    })
  }
}

const open = async (page: any, lesson: number) => {
  await prepareGame(page, { fast: false, date: '2026-12-24' }) // обычный темп: ловим реакции на промах
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=${lesson}`)
}

test('say-told: телефон — обвинил честного, прослушивание вернулось; поймал шутника и починил фразу', async ({ page }) => {
  test.setTimeout(90_000)
  await open(page, 14) // урок 14 начинается с телефона
  const stage = page.locator('.sd-stage[data-phase]'), st = () => page.evaluate(() => (window as any).__phone.state())
  await expect(stage).toHaveAttribute('data-phase', 'hunt', { timeout: 25_000 })
  const { liar, left } = await st()
  await page.locator('.sd-wire').first().click()
  await expect.poll(async () => (await st()).left).toBe(left - 1)
  await expect.poll(async () => (await st()).busy, { timeout: 8000 }).toBe(false)
  const honest = [0, 1, 2].find((n) => !liar.includes(n))!
  await page.locator(`.sd-win[data-win="${honest + 1}"]`).click()
  await expect(page.locator('.tip')).toContainText(/Не он|Не она|Испортили раньше|смысл тот же/, { timeout: 6000 })
  await expect.poll(async () => (await st()).left, { timeout: 6000 }).toBe(left)
  await expect.poll(async () => (await st()).busy, { timeout: 8000 }).toBe(false)
  await page.locator(`.sd-win[data-win="${liar[0] + 1}"]`).click()
  await expect(stage).toHaveAttribute('data-phase', 'fix', { timeout: 10_000 })
  await page.locator('.sd-tile:not([data-go])').first().click()
  await expect(page.locator('.tip')).toBeVisible()
  await expect(stage).toHaveAttribute('data-phase', 'fix')
  await page.locator('.sd-tile[data-go]').click()
  await expect.poll(async () => (await st()).score, { timeout: 8000 }).toBe(1)
})

test('say-told: корзинка — «я» после რომ, рассказчик глядит на тебя; узел из რომ и -ო; верный пересказ принят', async ({ page }) => {
  test.setTimeout(90_000)
  await open(page, 10) // урок 10 начинается с рассказчика
  const g = () => page.evaluate(() => (window as any).__gossip?.state()), judge = () => page.evaluate(() => (window as any).__gossip.judge())
  const idle = () => expect.poll(async () => (await g())?.busy, { timeout: 20_000 }).toBe(false)
  const face = async (f: number) => { for (let i = 0; i < 4 && (await g()).draft.face !== f; i++) { await page.locator('.sd-flip').click(); await page.waitForTimeout(300) } expect((await g()).draft.face).toBe(f) }
  await idle()
  await page.locator('.sd-quotes [data-go]').click()
  // «он», но без რომ — рассказчику не хватает слова; «я» без რომ — решили, что это про тебя
  await face(2); expect(await judge()).toBe('norom')
  await page.locator('.sd-push').click()
  await expect(page.locator('.tip')).toContainText('рассказчику нужен რომ', { timeout: 8000 }); await idle()
  await face(0); expect(await judge()).toBe('bare')
  await page.locator('.sd-push').click()
  await expect(page.locator('.tip')).toContainText('про тебя', { timeout: 8000 }); await idle()
  await page.locator('[data-t="rom"]').click(); await face(0)
  expect(await judge()).toBe('glasses')
  await page.locator('.sd-push').click()
  await expect(page.locator('.tip')).toContainText('«он»', { timeout: 8000 }); await idle()
  await page.locator('[data-t="o"]').click(); expect(await judge()).toBe('knot')
  await page.locator('.sd-push').click()
  await expect(page.locator('.tip')).toContainText('вместе не бывают', { timeout: 8000 }); await idle()
  // узел развязался: и რომ, и прищепка слетели — собираем заново
  await page.locator('[data-t="rom"]').click(); await face(2); expect(await judge()).toBe('ok')
  await page.locator('.sd-push').click()
  await expect(page.getByText('Доставлено: 1 из 2')).toBeVisible({ timeout: 10_000 })
})

for (const [name, lesson] of [['телефон', 14], ['корзинка', 10]] as const) {
  test(`say-told: сцена «${name}» плавная на медленном телефоне`, async ({ page }) => {
    test.setTimeout(120_000)
    await open(page, lesson)
    await page.waitForFunction(() => !!document.querySelector('.sd-arena canvas'), null, { timeout: 30_000 })
    await page.waitForTimeout(1500)
    const s = await measureScene(page)
    console.log(`say-told ${name}: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
    expect(s.p95).toBeLessThanOrEqual(16)
  })
}
