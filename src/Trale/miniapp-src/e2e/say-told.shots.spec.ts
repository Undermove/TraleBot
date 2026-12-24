import { test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Снимки модуля «Он сказал, что…» на 390×844 в обычном темпе. Запуск только вручную:
//   PW_SHOTS=/путь/к/папке PW_LESSONS=1,5 npx playwright test e2e/say-told.shots.spec.ts
const OUT = process.env.PW_SHOTS
const LESSONS = (process.env.PW_LESSONS ?? '1,5,10,15').split(',').map(Number)
const open = async (page: any) => { mkdirSync(OUT!, { recursive: true }); await prepareGame(page, { fast: false, date: '2026-12-24' }); await mockGameApi(page, 'say-told', 'Он сказал, что…', 15) }

for (const n of LESSONS) {
  test(`say-told: снимки урока ${n}`, async ({ page }) => {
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
        const h = (q: string) => !!document.querySelector(q), s = (document.querySelector('.md .game') as HTMLElement)?.dataset.step, p = (window as any).__phone?.state?.(), g = (window as any).__gossip?.state?.()
          return h('.sd-phone-stage') || h('[data-phase="hunt"]') || h('[data-phase="fix"]') ? `phone-${s}-${p?.i}-${p?.phase}` : h('.sd-push') ? `gossip-${s}-${g?.i}-${g?.busy}`
            : h('.reel') ? `ep-${document.querySelector('.tword')?.textContent}-${!!document.querySelector('.tnote:not([hidden])')}` : h('.lk-story') ? `story-${Date.now() >> 12}` : ''
        })
        if (k && k !== seen) { seen = k; await page.waitForTimeout(450); await snap(k.split('-')[0]) }
      } catch { /* страница занята */ }
      busy = false
    }, 150)
    await playLessonFit(page, 'say-told', n, { size: [390, 844], stuckMs: 60_000, timeoutMs: 880_000, onTick: async (p, at) => { if (at.step !== last) { last = at.step; await p.waitForTimeout(1200); await snap(`s${at.step + 1}-${at.mech}`) } } })
    await page.waitForTimeout(1200); await snap('end'); clearInterval(watch)
  })
}
