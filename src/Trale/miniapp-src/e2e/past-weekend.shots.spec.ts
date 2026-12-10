import { test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Снимки для владельца: каждый ход урока на 390×844. Запуск только вручную:
//   PW_SHOTS=/путь/к/папке PW_LESSONS=1,5 npx playwright test e2e/past-weekend.shots.spec.ts
const OUT = process.env.PW_SHOTS
const LESSONS = (process.env.PW_LESSONS ?? '1,2,5,6,10,15').split(',').map(Number)
test.describe.configure({ mode: 'parallel' })

for (const n of LESSONS) {
  test(`past-weekend: снимки урока ${n}`, async ({ page }) => {
    test.skip(!OUT, 'только по запросу: PW_SHOTS=папка')
    test.setTimeout(600_000)
    mkdirSync(OUT!, { recursive: true })
    await prepareGame(page, { fast: false, date: '2026-12-11' })
    if (n >= 5) await page.addInitScript((k) => {
      localStorage.setItem('pw-visited', JSON.stringify(k >= 10 ? ['bat', 'sea', 'kut', 'vil', 'mta'] : ['bat', 'sea', 'kut']))
      localStorage.setItem('pw-album', JSON.stringify(k >= 10 ? ['sea', 'kut', 'vil', 'mta', 'ball', 'mtsvadi'] : ['sea', 'kut', 'tbi']))
    }, n)
    await mockGameApi(page, 'past-weekend', 'Выходные', 15)
    let i = 0
    const snap = async (tag: string) => page.screenshot({ path: `${OUT}/L${String(n).padStart(2, '0')}-${String(++i).padStart(3, '0')}-${tag}.png` })
    await playLessonFit(page, 'past-weekend', n, { size: [390, 844], stuckMs: 60_000, timeoutMs: 580_000, onTick: async (p, at) => {
      await snap(`s${at.step + 1}-${at.mech}`)
      if (/tripLevel|frameLevel|episode|album|mix|end/.test(at.mech)) { await p.waitForTimeout(650); await snap(`s${at.step + 1}-${at.mech}-b`); await p.waitForTimeout(900); await snap(`s${at.step + 1}-${at.mech}-c`) }
    } })
    await page.waitForTimeout(1500); await snap('end-late')
  })
}
