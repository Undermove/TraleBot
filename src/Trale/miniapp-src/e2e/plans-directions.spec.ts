import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Туда и обратно»: автоигрок проходит все 15 уроков на четырёх размерах экрана, страница нигде не
// прокручивается; в списке уроков три части; сцена-дом держит кадр при замедленном вчетверо процессоре.
// Ходы по дому и шайбу автоигрок делает по меткам data-go (общий порядок набора), свои обработчики не нужны.

const ID = 'plans-directions', TITLE = 'Туда и обратно'
test.describe.configure({ mode: 'serial' })

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`plans-directions: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(300_000)
      await prepareGame(page, { date: '2026-12-10' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size, timeoutMs: 280_000 })
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 ? 4 : 4)
      for (let i = 1; i < r.mechs.length; i++) expect(r.mechs[i] === r.mechs[i - 1] && r.mechs[i] !== 'talk', `соседние шаги: ${r.mechs.join(', ')}`).toBe(false)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith(`/audio/${ID}/`)), 'звучали записи модуля').toBe(true)
    })
  }
}

test('plans-directions: в списке уроков три части', async ({ page }) => {
  await prepareGame(page)
  await mockGameApi(page, ID, TITLE, 15)
  await page.goto(`/?playwright=1&moduleId=${ID}`)
  await expect(page.getByTestId('lesson-btn-15')).toBeVisible()
  await expect(page.getByTestId('module-part-1')).toContainText('Вхожу и выхожу')
  await expect(page.getByTestId('module-part-2')).toContainText('Вверх, вниз, через')
  await expect(page.getByTestId('module-part-3')).toContainText('Туда или сюда')
})

test('plans-directions: дом держит кадр (p95 ≤ 16 мс при замедлении ×4)', async ({ page }) => {
  test.setTimeout(180_000)
  await prepareGame(page, { date: '2026-12-10' })
  await mockGameApi(page, ID, TITLE, 15)
  // урок 10: дом достроен до крыши, разминка — сразу ход по дому
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=10`)
  await expect(page.locator('.md .house canvas')).toBeVisible({ timeout: 20_000 })
  await page.waitForFunction(() => !!(window as any).__scene && !!(window as any).__sceneStats)
  await page.evaluate(() => (window as any).__scene.spin(true))
  const m = await measureScene(page)
  await page.evaluate(() => (window as any).__scene.spin(false))
  console.log(`дом: ${m.frames} кадров, в среднем ${m.avg.toFixed(2)} мс, p95 ${m.p95.toFixed(2)} мс`)
  expect(m.p95).toBeLessThanOrEqual(16)
})
