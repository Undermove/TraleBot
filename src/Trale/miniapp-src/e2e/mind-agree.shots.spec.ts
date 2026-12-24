import { test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Снимки модуля «Согласен, но…» на 390×844 в обычном темпе. Запуск только вручную:
//   PW_SHOTS=/путь/к/папке PW_LESSONS=1,5 npx playwright test e2e/mind-agree.shots.spec.ts
const OUT = process.env.PW_SHOTS
const LESSONS = (process.env.PW_LESSONS ?? '1,5,10,15').split(',').map(Number)
const open = async (page: any) => { mkdirSync(OUT!, { recursive: true }); await prepareGame(page, { fast: false, date: '2026-12-24' }); await mockGameApi(page, 'mind-agree', 'Согласен, но…', 15) }

for (const n of LESSONS) {
  test(`mind-agree: снимки урока ${n}`, async ({ page }) => {
    test.skip(!OUT, 'только по запросу: PW_SHOTS=папка')
    test.setTimeout(900_000)
    await open(page)
    let i = 0, seen = '', busy = false, last = -1
    const snap = (tag: string) => page.screenshot({ path: `${OUT}/L${String(n).padStart(2, '0')}-${String(++i).padStart(3, '0')}-${tag}.png`, scale: 'css' })
    // награды и кадры живут меньше хода автоигрока — ловим их отдельным наблюдателем
    const watch = setInterval(async () => {
      if (busy) return; busy = true
      try {
        const k = await page.evaluate(() => {
          const h = (q: string) => !!document.querySelector(q), s = (document.querySelector('.md .game') as HTMLElement)?.dataset.step, r = (window as any).__rope?.state?.(), c = (window as any).__cool?.state?.()
          return h('.ma-head.fin') ? `fin-${s}` : h('.ma-far:not([hidden])') ? `far-${s}-${r?.i}` : h('.ma-tray.off') ? `fly-${s}-${r?.i}` : h('.ma-say.good') ? `good-${s}-${c?.i}` : h('.ma-ends') ? `ends-${s}-${c?.i}`
            : h('.reel') ? `ep-${document.querySelector('.tword')?.textContent}-${!!document.querySelector('.tnote:not([hidden])')}` : h('.lk-story') ? `story-${Date.now() >> 12}` : ''
        })
        if (k && k !== seen) { seen = k; await page.waitForTimeout(450); await snap(k.split('-')[0]) }
      } catch { /* страница занята */ }
      busy = false
    }, 150)
    await playLessonFit(page, 'mind-agree', n, { size: [390, 844], stuckMs: 60_000, timeoutMs: 880_000, onTick: async (p, at) => { if (at.step !== last) { last = at.step; await p.waitForTimeout(1200); await snap(`s${at.step + 1}-${at.mech}`) } } })
    await page.waitForTimeout(1200); await snap('end'); clearInterval(watch)
  })
}

test('mind-agree: снимки неверных ходов', async ({ page }) => {
  test.skip(!OUT, 'только по запросу: PW_SHOTS=папка')
  test.setTimeout(180_000)
  await open(page); await page.setViewportSize({ width: 390, height: 844 })
  const snap = (n: string) => page.screenshot({ path: `${OUT}/${n}.png`, scale: 'css' })
  await page.goto('/?playwright=1&moduleId=mind-agree&lessonId=6')
  const tile = (q: string) => page.locator(`.ma-tray ${q}`)
  await tile('[data-go]').waitFor(); await page.waitForTimeout(900); await snap('wrong-rope-0-start')
  await tile('[data-kind="early"]').click(); await page.waitForTimeout(600); await snap('wrong-rope-1-early'); await page.waitForTimeout(1500)
  await tile('[data-kind="off"]').first().click(); await page.waitForTimeout(700); await snap('wrong-rope-2-off'); await page.waitForTimeout(1500)
  await tile('[data-go]').click(); await page.waitForTimeout(900); await snap('wrong-rope-3-bow')
  if (await tile('[data-kind="hug"]').count()) { await tile('[data-kind="hug"]').click(); await page.waitForTimeout(950); await snap('wrong-rope-4-hug') }
  await page.goto('/?playwright=1&moduleId=mind-agree&lessonId=9'); await page.locator('.ma-knob').waitFor(); await page.waitForTimeout(900)
  for (const [out, ms] of [['hot', 550], ['sweet', 1100], ['soft', 900]] as const) {
    const at = await page.evaluate((o: string) => (window as any).__cool.state().stops.findIndex((s: any) => s.out === o), out)
    if (at < 0) continue
    await page.locator(`.ma-stop[data-stop="${at}"]`).click(); await page.waitForTimeout(250); await page.locator('.ma-go').click(); await page.waitForTimeout(ms); await snap(`wrong-cool-${out}`)
    await page.locator('.ma-say.empty').waitFor({ timeout: 9000 }); await page.waitForTimeout(400); await snap(`wrong-cool-${out}-tip`)
  }
})
