import { test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Снимки для владельца: каждый ход урока «Надо было…» на 390×844. Запуск только вручную:
//   PW_SHOTS=/путь/к/папке PW_LESSONS=1,5 npx playwright test e2e/mind-should.shots.spec.ts
const OUT = process.env.PW_SHOTS
const LESSONS = (process.env.PW_LESSONS ?? '1,5,10,15').split(',').map(Number)
test.describe.configure({ mode: 'parallel' })

for (const n of LESSONS) {
  test(`mind-should: снимки урока ${n}`, async ({ page }) => {
    test.skip(!OUT, 'только по запросу: PW_SHOTS=папка')
    test.setTimeout(600_000)
    mkdirSync(OUT!, { recursive: true })
    await prepareGame(page, { fast: false, date: '2026-12-20' })
    await mockGameApi(page, 'mind-should', 'Надо было…', 15)
    let i = 0
    const snap = async (tag: string) => page.screenshot({ path: `${OUT}/L${String(n).padStart(2, '0')}-${String(++i).padStart(3, '0')}-${tag}.png` })
    // награды живут меньше хода автоигрока — ловим их отдельным наблюдателем
    let seen = '', busy = false
    const watch = setInterval(async () => {
      if (busy) return; busy = true
      try {
        const k = await page.evaluate(() => { const g = document.querySelector('.md .game') as HTMLElement | null, w = window as any
          const rw = document.querySelector('.ms-rw') ? w.__rewind?.state() : null, pf = document.querySelector('.ms-pf') ? w.__platform?.state() : null
          return rw ? `${g?.dataset.step}-rw${rw.r}-${rw.phase}` : pf ? `${g?.dataset.step}-pf${pf.r}-${pf.busy ? 'b' : 'a'}` : `${g?.dataset.step}` })
        if (k !== seen) { seen = k; await page.waitForTimeout(700); await snap(`w${k}`) }
      } catch { /* страница занята */ }
      busy = false
    }, 250)
    await playLessonFit(page, 'mind-should', n, { size: [390, 844], stuckMs: 60_000, timeoutMs: 580_000, onTick: async (p, at) => {
      await snap(`s${at.step + 1}-${at.mech}`)
      if (/rewind|platform|episode|story|end/.test(at.mech)) { await p.waitForTimeout(700); await snap(`s${at.step + 1}-${at.mech}-b`) }
    } })
    await page.waitForTimeout(1500); await snap('end-late'); clearInterval(watch)
  })
}
