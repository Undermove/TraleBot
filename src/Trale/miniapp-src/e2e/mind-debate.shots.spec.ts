import { test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Снимки модуля «Спор до конца» на 390×844 в обычном темпе. Запуск только вручную:
//   PW_SHOTS=/путь/к/папке PW_LESSONS=1,5 npx playwright test e2e/mind-debate.shots.spec.ts
const OUT = process.env.PW_SHOTS
const LESSONS = (process.env.PW_LESSONS ?? '1,5,10,15').split(',').map(Number)
const SIZE = (process.env.PW_SIZE ?? '390x844').split('x').map(Number) as [number, number]
const open = async (page: any) => { mkdirSync(OUT!, { recursive: true }); await prepareGame(page, { fast: false, date: '2026-12-24' }); await mockGameApi(page, 'mind-debate', 'Спор до конца', 15) }

for (const n of LESSONS) {
  test(`mind-debate: снимки урока ${n}`, async ({ page }) => {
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
          const h = (q: string) => !!document.querySelector(q), s = (document.querySelector('.md .game') as HTMLElement)?.dataset.step, t = (window as any).__tower?.state?.(), c = (window as any).__court?.state?.()
          return h('.db-fin') ? `fin-${s}-${c?.c}` : h('.db-tr') && h('.db-tw') ? `climb-${s}-${t?.r}` : h('.db-tw') ? `tower-${s}-${t?.r}-${t?.placed.length}` : h('.db-ct') ? `court-${s}-${c?.c}-${c?.at}-${c?.busy}`
            : h('.reel') ? `ep-${document.querySelector('.tword')?.textContent}-${!!document.querySelector('.tnote:not([hidden])')}` : h('.lk-story') ? `story-${Date.now() >> 12}` : ''
        })
        if (k && k !== seen) { seen = k; await page.waitForTimeout(450); await snap(k.split('-')[0]) }
      } catch { /* страница занята */ }
      busy = false
    }, 150)
    await playLessonFit(page, 'mind-debate', n, { size: SIZE, stuckMs: 60_000, timeoutMs: 880_000, onTick: async (p, at) => { if (at.step !== last) { last = at.step; await p.waitForTimeout(1200); await snap(`s${at.step + 1}-${at.mech}`) } } })
    await page.waitForTimeout(1200); await snap('end'); clearInterval(watch)
  })
}

test('mind-debate: снимки неверных ходов', async ({ page }) => {
  test.skip(!OUT, 'только по запросу: PW_SHOTS=папка')
  test.setTimeout(600_000)
  await open(page); await page.setViewportSize({ width: SIZE[0], height: SIZE[1] })
  const snap = (n: string) => page.screenshot({ path: `${OUT}/wrong-${n}.png`, scale: 'css' })
  const tile = (k: string) => page.locator(`.db-tray [data-k="${k}"]`)
  const free = (g: string) => page.waitForFunction((x) => (window as any)[x]?.state().busy === false, g, { timeout: 30_000 })
  const wrong = async (sel: any, name: string, ms: number[]) => { if (!(await sel.count())) return; await free('__tower').catch(() => {}); await sel.first().click(); let was = 0; for (const t of ms) { await page.waitForTimeout(t - was); was = t; await snap(`${name}-${t}`) } }
  // башня: чужой блок, ранняя крыша, ранний кирпич
  await page.goto('/?playwright=1&moduleId=mind-debate&lessonId=2')
  await page.locator('.db-tray .db-tile').first().waitFor(); await page.waitForTimeout(1500)
  for (const k of ['sea_so', 'sea_1', 'sea_ex', 'mt_1']) await wrong(tile(k), `tower-${k}`, [500, 1000, 1700])
  // весы: своё не на ту чашу и чужое
  await page.goto('/?playwright=1&moduleId=mind-debate&lessonId=7')
  await page.locator('.db-tray .db-tile').first().waitFor(); await page.waitForTimeout(1200)
  await wrong(tile('სუფთა ჰაერია'), 'arms-plus', [450, 900, 1600]); await wrong(tile('მეტრო ახლოს არის'), 'arms-alien', [450, 900, 1700])
  // суд: фигурка не туда, лапа не та, фото не то, слово без хвостика
  const at = async (n: number, act: string) => { await page.waitForFunction((a) => { const s = (window as any).__court?.state(); return s && s.act === a && !s.busy }, act, { timeout: 40_000 }); await page.waitForTimeout(900); await snap(`court-L${n}-${act}`) }
  const hit = async (q: string, name: string, ms: number[]) => { await page.locator(q).first().click(); let was = 0; for (const t of ms) { await page.waitForTimeout(t - was); was = t; await snap(`court-${name}-${t}`) } await page.waitForTimeout(700) }
  const good = async () => { await page.locator('.db-ct [data-go]').first().click() }
  for (const n of [9, 11]) {
    await playLessonFit(page, 'mind-debate', n, { size: SIZE, stuckMs: 60_000, timeoutMs: 200_000, onTick: async (_p, a) => { if (a.mech === 'courtLevel') throw new Error('дошли') } }).catch((e: Error) => { if (e.message !== 'дошли') throw e })
    await at(n, 'witness'); for (const s of await page.locator('.db-spot[data-w]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.spot))) await hit(`.db-spot[data-spot="${s}"]`, `spot-${s}`, [500, 1000, 2000])
    await good()
    if (n === 9) { await at(n, 'object'); await hit('.db-paw[data-w]', 'paw', [400, 1300]); await good(); await page.waitForTimeout(900); await snap('court-paw-right') } else {
      await at(n, 'proof'); await page.locator('.db-photo[data-w]').first().click(); await page.waitForTimeout(500); await snap('court-photo-open'); await hit('.db-photo[data-w]', 'photo', [600, 1700]); await good(); await good()
    }
    if (n === 9) { await page.waitForTimeout(2500); await good() }
    await at(n, 'twist'); await hit('.db-tile[data-w]', 'twist', [600, 1600])
  }
})
