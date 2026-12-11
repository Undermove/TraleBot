import { test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Снимки для владельца: ходы урока на 390×844. Запуск только вручную:
//   PW_SHOTS=/путь/к/папке PW_LESSONS=1,5 npx playwright test e2e/city-home.shots.spec.ts --workers=1
const OUT = process.env.PW_SHOTS
const LESSONS = (process.env.PW_LESSONS ?? '1,4,5,8,10,12,15').split(',').map(Number)
test.describe.configure({ mode: 'parallel' })

for (const n of LESSONS) {
  test(`city-home: снимки урока ${n}`, async ({ page }) => {
    test.skip(!OUT, 'только по запросу: PW_SHOTS=папка')
    test.setTimeout(900_000)
    mkdirSync(OUT!, { recursive: true })
    await prepareGame(page, { fast: false, date: '2026-12-11' })
    await mockGameApi(page, 'city-home', 'Дом и адрес', 15)
    page.on('pageerror', e => console.log(`[урок ${n}] ошибка страницы: ${e.stack ?? e.message}`))
    page.on('console', m => { if (m.type() === 'error') console.log(`[урок ${n}] console.error: ${m.text()}`) })
    let i = 0
    const snap = async (tag: string) => page.screenshot({ path: `${OUT}/L${String(n).padStart(2, '0')}-${String(++i).padStart(3, '0')}-${tag}.png` })
    // награда механики живёт полторы секунды между ходами — ловим её отдельным наблюдателем
    let over = false
    const watch = (async () => { while (!over) { try { if (await page.locator('.md .hreward').isVisible()) { await page.waitForTimeout(450); await snap('reward'); await page.waitForTimeout(1300) } else await page.waitForTimeout(120) } catch { /* страница закрылась */ } } })()
    let last = ''
    await playLessonFit(page, 'city-home', n, { size: [390, 844], stuckMs: 60_000, timeoutMs: 880_000, onTick: async (p, at) => {
      const key = `${at.step}-${at.mech}`
      if (key !== last) { last = key; await snap(`s${at.step + 1}-${at.mech}`) } else if (/furnishLevel|addressLevel|episode|party/.test(at.mech)) await snap(`s${at.step + 1}-${at.mech}-m`)
      if (/party|end/.test(at.mech)) { await p.waitForTimeout(900); await snap(`s${at.step + 1}-${at.mech}-b`); await p.waitForTimeout(1200); await snap(`s${at.step + 1}-${at.mech}-c`) }
    } })
    await page.waitForTimeout(1500); await snap('end-late')
    over = true; await watch
  })
}
