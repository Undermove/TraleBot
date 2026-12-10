import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// «Врач и срочное»: автоигрок проходит все 15 уроков на четырёх размерах экрана, страница нигде не прокручивается.
// Новые механики (careLevel, pillboxLevel) помечают верный ход атрибутом data-go — отдельные обработчики не нужны.
// Запуск только этого файла и с одним воркером: npx playwright test e2e/plans-doctor.spec.ts --workers=1

const ID = 'plans-doctor', TITLE = 'Врач и срочное'
const only = process.env.PD_LESSONS ? process.env.PD_LESSONS.split(',').map(Number) : null
const sizes = process.env.PD_SIZE ? VIEWPORTS.filter((v) => v.join('x') === process.env.PD_SIZE) : VIEWPORTS

for (const size of sizes) {
  for (let n = 1; n <= 15; n++) {
    if (only && !only.includes(n)) continue
    test(`plans-doctor: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(420_000)
      await prepareGame(page, { date: '2026-12-11' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size, timeoutMs: 400_000 })
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 ? 2 : 5)
      if (n < 15) {
        expect(r.mechs[0]).toBeTruthy()
        for (let i = 1; i < r.mechs.length; i++) if (r.mechs[i] !== 'mix') expect(r.mechs[i], `шаги ${i} и ${i + 1}`).not.toBe(r.mechs[i - 1])
        await expect(page.locator('.md .card.end .bank')).toBeVisible()
        await expect(page.locator('#level-next')).toBeInViewport()
      }
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid ?? [])
      expect(said.some((u) => u.startsWith(`/audio/${ID}/`))).toBe(true)
    })
  }
}

test('plans-doctor: кукла поворачивается пальцем, спина — сзади; кадр сцены укладывается в 16 мс при замедлении ×4', async ({ page }) => {
  test.setTimeout(180_000)
  await prepareGame(page, { date: '2026-12-11' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=2`)
  // дойти до шага с куклой: пропускаем шаги кнопкой отладки нельзя — играем автоигроком до careLevel
  const { autoplayLesson } = await import('./lessonkit/autoplayer')
  await autoplayLesson(page, { handlers: [{ name: 'stop', match: '.pd-care-root', play: async () => { throw new Error('__care__') } }] }).catch((e) => { if (!String(e).includes('__care__')) throw e })
  await expect(page.locator('.pd-care canvas')).toBeVisible()
  await page.waitForFunction(() => !!(window as any).__scene)
  // спина спереди не видна; после свайпа — видна
  expect(await page.locator('.pd-zone[data-zone="zurgi"]').isVisible()).toBe(false)
  const box = (await page.locator('.pd-care').boundingBox())!
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.5); await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5, { steps: 8 }); await page.mouse.up()
  await expect(page.locator('.pd-zone[data-zone="zurgi"]')).toBeVisible({ timeout: 4000 })
  expect(await page.locator('.pd-zone[data-zone="mutseli"]').isVisible()).toBe(false)
  // замер: кукла крутится без остановки
  await page.evaluate(() => (window as any).__scene.spin(true))
  const m = await measureScene(page)
  await page.evaluate(() => (window as any).__scene.spin(false))
  console.log(`plans-doctor scene: frames=${m.frames} avg=${m.avg.toFixed(2)}ms p95=${m.p95.toFixed(2)}ms (CPU ×4)`)
  expect(m.p95).toBeLessThanOrEqual(16)
})
