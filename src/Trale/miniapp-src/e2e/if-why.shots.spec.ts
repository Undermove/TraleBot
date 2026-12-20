import { test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Снимки для владельца: каждый ход урока «Потому что и чтобы» на 390×844. Запуск только вручную:
//   PW_SHOTS=/путь/к/папке PW_LESSONS=1,5 npx playwright test e2e/if-why.shots.spec.ts
const OUT = process.env.PW_SHOTS
const LESSONS = (process.env.PW_LESSONS ?? '1,5,10,15').split(',').map(Number)
test.describe.configure({ mode: 'parallel' })

for (const n of LESSONS) {
  test(`if-why: снимки урока ${n}`, async ({ page }) => {
    test.skip(!OUT, 'только по запросу: PW_SHOTS=папка')
    test.setTimeout(600_000)
    mkdirSync(OUT!, { recursive: true })
    await prepareGame(page, { fast: false, date: '2026-12-20' })
    await mockGameApi(page, 'if-why', 'Потому что и чтобы', 15)
    let i = 0
    const snap = async (tag: string) => page.screenshot({ path: `${OUT}/L${String(n).padStart(2, '0')}-${String(++i).padStart(3, '0')}-${tag}.png` })
    // награды живут меньше хода автоигрока — ловим их отдельным наблюдателем
    let seen = '', busy = false
    const watch = setInterval(async () => {
      if (busy) return; busy = true
      try {
        const k = await page.evaluate(() => { const has = (q: string) => !!document.querySelector(q); const g = document.querySelector('.md .game') as HTMLElement | null
          const ch = (window as any).__chain
          return has('.iw-head.fin') ? `fin-${g?.dataset.step}` : ch?.done ? `fell-${ch.r}-${g?.dataset.step}` : has('.iw-slot.got') ? `mid-${document.querySelectorAll('.iw-slot.got').length}-${g?.dataset.step}`
            : has('.iw-saw .blk.b') ? `blk-${document.querySelectorAll('.iw-saw .blk').length}` : has('.iw-head.hot') ? `hot-${Date.now() >> 12}`
            : has('.lk-story') ? `story-${g?.dataset.step}` : has('.ep .morph, .ep .word.swap, .ep .lk-gap') ? `ep-${Date.now() >> 11}` : '' })
        if (k && k !== seen) { seen = k; await page.waitForTimeout(k.startsWith('fin') ? 1200 : 250); await snap(`reward-${k.split('-')[0]}`) }
      } catch { /* страница занята */ }
      busy = false
    }, 200)
    await playLessonFit(page, 'if-why', n, { size: [390, 844], stuckMs: 60_000, timeoutMs: 580_000, onTick: async (p, at) => {
      await snap(`s${at.step + 1}-${at.mech}`)
      if (/chain|catArgue|episode|story|end/.test(at.mech)) { await p.waitForTimeout(700); await snap(`s${at.step + 1}-${at.mech}-b`) }
    } })
    await page.waitForTimeout(1500); await snap('end-late'); clearInterval(watch)
  })
}
