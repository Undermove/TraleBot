import { test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Снимки для владельца: каждый ход урока «Если бы я…» на 390×844. Запуск только вручную:
//   PW_SHOTS=/путь/к/папке PW_LESSONS=1,5 npx playwright test e2e/if-dream.shots.spec.ts
const OUT = process.env.PW_SHOTS
const LESSONS = (process.env.PW_LESSONS ?? '1,5,10,15').split(',').map(Number)
test.describe.configure({ mode: 'parallel' })

for (const n of LESSONS) {
  test(`if-dream: снимки урока ${n}`, async ({ page }) => {
    test.skip(!OUT, 'только по запросу: PW_SHOTS=папка')
    test.setTimeout(600_000)
    mkdirSync(OUT!, { recursive: true })
    await prepareGame(page, { fast: false, date: '2026-12-20' })
    await mockGameApi(page, 'if-dream', 'Если бы я…', 15)
    let i = 0
    const snap = async (tag: string) => page.screenshot({ path: `${OUT}/L${String(n).padStart(2, '0')}-${String(++i).padStart(3, '0')}-${tag}.png` })
    // награды живут меньше хода автоигрока — ловим их отдельным наблюдателем
    let seen = '', busy = false
    const watch = setInterval(async () => {
      if (busy) return; busy = true
      try {
        const k = await page.evaluate(() => { const has = (q: string) => !!document.querySelector(q); const g = document.querySelector('.md .game') as HTMLElement | null
          return has('.idr-head.fin') ? `fin-${g?.dataset.step}` : has('.idr-bag.cut') ? `drop-${Date.now() >> 12}` : has('.idr-dreamcloud.party') ? `party-${Date.now() >> 12}` : has('.idr-dreamcloud.on') ? `dream-${Date.now() >> 12}`
            : has('.lk-story') ? `story-${g?.dataset.step}` : has('.ep .morph, .ep .word.swap') ? `ep-${Date.now() >> 11}` : '' })
        if (k && k !== seen) { seen = k; await page.waitForTimeout(k.startsWith('fin') ? 1200 : 250); await snap(`reward-${k.split('-')[0]}`) }
      } catch { /* страница занята */ }
      busy = false
    }, 200)
    await playLessonFit(page, 'if-dream', n, { size: [390, 844], stuckMs: 60_000, timeoutMs: 580_000, onTick: async (p, at) => {
      await snap(`s${at.step + 1}-${at.mech}`)
      if (/balloon|would|episode|story|end/.test(at.mech)) { await p.waitForTimeout(700); await snap(`s${at.step + 1}-${at.mech}-b`) }
    } })
    await page.waitForTimeout(1500); await snap('end-late'); clearInterval(watch)
  })
}
