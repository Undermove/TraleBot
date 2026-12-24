import { test, expect } from '@playwright/test'
import { VIEWPORTS, measureScene, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Модуль «Ни разу не был» (say-never): автоигрок проходит все 15 уроков на четырёх размерах экрана,
// страница нигде не прокручивается; сцены «Веранда» и «Карта» укладываются в порог плавности.

test.describe.configure({ mode: 'parallel' })
const ID = 'say-never', TITLE = 'Ни разу не был'

for (const size of VIEWPORTS) {
  for (let n = 1; n <= 15; n++) {
    test(`say-never: урок ${n} проходится без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
      test.setTimeout(360_000)
      await prepareGame(page, { date: '2026-12-24' })
      await mockGameApi(page, ID, TITLE, 15)
      const r = await playLessonFit(page, ID, n, { size })
      expect(r.steps).toBeGreaterThanOrEqual(n === 15 || n === 10 ? 3 : 4)
      await expect(page.locator('#level-next')).toBeInViewport()
      const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
      expect(said.some((u) => u.startsWith('/audio/say-never/'))).toBe(true)
    })
  }
}

test('say-never: веранда плавная на медленном телефоне', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-24' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // урок 14 начинается с «Я никогда не…»: гости, гирлянда, фикус, стакан едет по столу
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=14`)
  await page.waitForFunction(() => (window as any).__never && !(window as any).__never.busy, null, { timeout: 60_000 })
  const push = page.evaluate(async () => { for (let i = 0; i < 6; i++) { document.querySelectorAll<HTMLElement>('.sn-seat')[i % 4]?.click(); await new Promise((r) => setTimeout(r, 1200)) } })
  const s = await measureScene(page); await push
  console.log(`say-never веранда: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})
test('say-never: карта плавная, пока стираешь фольгу', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-24' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 390, height: 844 })
  // урок 10 начинается со «Скретч-карты»
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=10`)
  await page.waitForFunction(() => (window as any).__scratch && !(window as any).__scratch.busy, null, { timeout: 60_000 })
  const id = page.locator('[data-go^="place-"]').first()
  const b = await (await id.count() ? id : page.locator('.sn-spot').first()).boundingBox()
  await page.mouse.move(b!.x + 8, b!.y + b!.height / 2); await page.mouse.down()
  const rub = (async () => { for (let i = 0; i < 90; i++) await page.mouse.move(b!.x + 10 + ((i * 7) % 24), b!.y + b!.height / 2 + (i % 5)) })()
  const s = await measureScene(page); await rub; await page.mouse.up()
  console.log(`say-never карта: avg ${s.avg.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, ${s.frames} кадров (CPU ×4)`)
  expect(s.p95).toBeLessThanOrEqual(16)
})
// автоигрок нажимает; ученик толкает и трёт — проверяем сами жесты и ответ на ошибку
test('say-never: стакан едет от толчка пальцем; не тому — вежливый отказ, и можно ещё раз', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-24' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 320, height: 600 })
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=14`)
  const ready = () => page.waitForFunction(() => (window as any).__never && !(window as any).__never.busy, null, { timeout: 60_000 })
  await ready()
  const flick = async (i: number) => {
    const g = (await page.locator('.sn-glass').boundingBox())!, s = (await page.locator('.sn-seat').nth(i).boundingBox())!
    const x = g.x + g.width / 2, y = g.y + g.height / 2, tx = s.x + s.width / 2, ty = s.y + s.height - 10
    await page.mouse.move(x, y); await page.mouse.down()
    for (let k = 1; k <= 4; k++) await page.mouse.move(x + (tx - x) * k * 0.1, y + (ty - y) * k * 0.1)
    await page.mouse.up()
  }
  const [good, bad] = await page.evaluate(() => { const d = (window as any).__never.drinkers as number[]; return [d[0], [0, 1, 2, 3].find((i) => !d.includes(i))!] })
  await flick(bad)
  await expect(page.locator('.sn-ph small')).not.toHaveText(/Слушай/, { timeout: 10_000 })
  if (process.env.PW_SHOTS) await page.screenshot({ path: `${process.env.PW_SHOTS}/gest-never-wrong.png` })
  await ready()
  await flick(good)
  await page.waitForFunction(() => (window as any).__never.busy)
  await ready()
  // этому уже налито: повторный толчок не тратит ход
  await flick(good)
  await expect(page.locator('.md .tip, .tip').first()).toBeVisible()
  if (process.env.PW_SHOTS) await page.screenshot({ path: `${process.env.PW_SHOTS}/gest-never-good.png` })
})
test('say-never: фольга стирается пальцем; где не был — просыпается кот и заклеивает', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { fast: false, date: '2026-12-24' })
  await mockGameApi(page, ID, TITLE, 15)
  await page.setViewportSize({ width: 320, height: 600 })
  await page.goto(`/?playwright=1&moduleId=${ID}&lessonId=10`)
  const st = () => page.evaluate(() => { const s = (window as any).__scratch; return { safe: [...s.safe], ids: [...s.ids], opened: [...s.opened], round: s.round, busy: s.busy } })
  await page.waitForFunction(() => (window as any).__scratch && !(window as any).__scratch.busy, null, { timeout: 60_000 })
  // дойти до фразы «ни разу»: клады по дороге открываем пальцем
  const rub = async (sel: string, full: boolean) => {
    const b = (await page.locator(sel).first().boundingBox())!
    await page.mouse.move(b.x + 6, b.y + 8); await page.mouse.down()
    for (let r = 0; r < (full ? 8 : 3); r++) await page.mouse.move(r % 2 ? b.x + 6 : b.x + b.width - 6, b.y + 8 + (r * (b.height - 16)) / 7, { steps: 6 })
    if (process.env.PW_SHOTS && full) await page.screenshot({ path: `${process.env.PW_SHOTS}/gest-map-rub.png` })
    await page.mouse.up()
  }
  let cat = false, gold = false
  for (let i = 0; i < 14 && !(cat && gold); i++) {
    await page.waitForFunction(() => { const s = (window as any).__scratch; return !s.busy || document.querySelector('.sn-tile[data-go]') }, null, { timeout: 20_000 })
    const s = await st()
    if (s.busy) { await page.locator('.sn-tile[data-go]').first().click(); await page.waitForTimeout(150); continue }
    if (s.safe.length) {
      const n = s.opened.length; await rub('.sn-spot[data-go]', true)
      await page.waitForFunction((k) => (window as any).__scratch.opened.length > k, n, { timeout: 10_000 }); gold = true
    } else {
      // тут он не был: потёр — вылез кот, фраза открылась с переводом, место снова под фольгой и клада не прибавилось
      await rub(`.sn-spot[data-id="${s.ids[0]}"]`, false)
      await page.waitForFunction(() => (window as any).__scratch.busy, null, { timeout: 5_000 }); await page.waitForTimeout(900)
      if (process.env.PW_SHOTS) await page.screenshot({ path: `${process.env.PW_SHOTS}/gest-map-cat.png` })
      await expect(page.locator('.tip')).toContainText('Тут он не был', { timeout: 10_000 })
      expect((await st()).opened).toEqual(s.opened)
      await page.locator('.sn-done').click(); cat = true
    }
    await page.waitForTimeout(300)
  }
  expect([gold, cat]).toEqual([true, true])
})
