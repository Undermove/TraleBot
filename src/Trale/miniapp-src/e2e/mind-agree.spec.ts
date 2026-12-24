import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Согласен, но…» (mind-agree): автоигрок проходит все 15 уроков на четырёх размерах экрана, страница нигде
// не прокручивается; «Канат» и «Остуди чайник» отвечают и на неверный ход, их сцены укладываются в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'mind-agree', TITLE = 'Согласен, но…'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`mind-agree: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(420_000)
      await prepareGame(page, { date: '2026-12-24' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size, timeoutMs: 360_000 })
      expect(r.steps).toBeGreaterThanOrEqual(4)
      expect(r.fallbacks).toBe(0)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/mind-agree/'))).toBe(true)
    })
  }
}

const open = async (page: any, lesson: number, o: { fast?: boolean } = {}) => {
  await prepareGame(page, { fast: o.fast !== false, date: '2026-12-24' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=${lesson}`)
}

test('mind-agree: канат — поспешил с «но», ход можно повторить; палец тянет — кот летит', async ({ page }) => {
  test.setTimeout(90_000)
  await open(page, 6, { fast: false }) // обычный темп: ловим подсказки и «полёт»; урок 6 начинается с каната
  const go = page.locator('.ma-tray [data-go]')
  await expect(go).toBeVisible({ timeout: 20_000 })
  await page.locator('.ma-tray [data-kind="early"]').click()
  await expect(page.locator('.tip')).toContainText('Сначала уступи')
  await expect(page.locator('.ma-rope-stage')).toHaveAttribute('data-phase', 'give')
  await page.waitForTimeout(1500)
  const drag = async (dx: number, dy: number) => { const b = (await go.boundingBox())!; const x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 }); await page.mouse.move(x + dx, y + dy, { steps: 4 }); await page.mouse.up() }
  await drag(-90, -60)
  await expect(page.locator('.ma-rope-stage')).toHaveAttribute('data-phase', 'pull', { timeout: 5000 })
  await drag(110, 20)
  await expect(page.locator('.ma-far')).toBeVisible({ timeout: 8000 })
  await expect(page.locator('.ma-head b').first()).toHaveText('1')
})

test('mind-agree: чайник — резкая фраза кипятит, верная успокаивает; фраза меняется вместе с ручкой', async ({ page }) => {
  test.setTimeout(90_000)
  await open(page, 9, { fast: false }) // урок 9 начинается с чайника
  await expect(page.locator('.ma-knob')).toBeVisible({ timeout: 20_000 })
  await expect(page.locator('.ma-go')).toBeDisabled()
  const texts = new Set<string>()
  for (let i = 0; i < 3; i++) { await page.locator(`.ma-stop[data-stop="${i}"]`).click(); texts.add((await page.locator('.ma-say b').textContent())!) }
  expect(texts.size).toBe(3)
  const hot = await page.evaluate(() => (window as any).__cool.state().stops.findIndex((s: any) => s.out === 'hot'))
  await page.locator(`.ma-stop[data-stop="${hot}"]`).click(); await page.locator('.ma-go').click()
  await expect(page.locator('.tip')).toBeVisible({ timeout: 8000 })
  await expect(page.locator('.ma-say')).toHaveClass(/empty/)
  // вторая ошибка сразу за первой: её объяснение не гаснет от таймера первой
  const odd = await page.evaluate(() => (window as any).__cool.state().stops.findIndex((s: any) => s.out === 'sweet' || s.out === 'soft'))
  await page.locator(`.ma-stop[data-stop="${odd}"]`).click(); await page.locator('.ma-go').click()
  await expect(page.locator('.ma-say')).toHaveClass(/empty/, { timeout: 8000 })
  await page.waitForTimeout(1500)
  await expect(page.locator('.tip')).toBeVisible()
  await page.locator('.ma-stop[data-go]').click(); await page.locator('.ma-go').click()
  await expect(page.locator('.ma-head b').first()).toHaveText('1', { timeout: 8000 })
})

for (const [name, lesson] of [['канат', 6], ['чайник', 9]] as const) {
  test(`mind-agree: сцена «${name}» плавная на медленном телефоне`, async ({ page }) => {
    test.setTimeout(120_000)
    await open(page, lesson, { fast: false })
    await page.waitForFunction(() => !!document.querySelector('.ma-arena canvas'), null, { timeout: 30_000 })
    await page.waitForTimeout(1500)
    const s = await measureScene(page)
    console.log(`mind-agree ${name}: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
    expect(s.p95).toBeLessThanOrEqual(16)
  })
}
