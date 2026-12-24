import { test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Снимки: каждый ход урока «Новости» на 390×844. Запуск только вручную:
//   PW_SHOTS=/путь/к/папке PW_LESSONS=1,5 npx playwright test e2e/real-news.shots.spec.ts
const OUT = process.env.PW_SHOTS
const LESSONS = (process.env.PW_LESSONS ?? '1,5,10,15').split(',').map(Number)
const SIZE = (process.env.PW_SIZE ?? '390x844').split('x').map(Number) as [number, number]
test.describe.configure({ mode: 'parallel' })

for (const n of LESSONS) {
  test(`real-news: снимки урока ${n}`, async ({ page }) => {
    test.skip(!OUT, 'только по запросу: PW_SHOTS=папка')
    test.setTimeout(600_000)
    mkdirSync(OUT!, { recursive: true })
    page.on('pageerror', (e) => console.log('ОШИБКА СТРАНИЦЫ', e.message))
    await prepareGame(page, { fast: false, date: '2026-12-20' })
    await mockGameApi(page, 'real-news', 'Новости', 15)
    let i = 0, busy = false
    const snap = async (tag: string) => page.screenshot({ scale: 'css', path: `${OUT}/L${String(n).padStart(2, '0')}-${String(++i).padStart(3, '0')}-${tag}.png` })
    // сценки живут меньше хода автоигрока — снимаем по часам
    const watch = setInterval(async () => {
      if (busy) return; busy = true
      try { const k = await page.evaluate(() => (document.querySelector('.md .game') as HTMLElement | null)?.dataset.step ?? 'x'); await snap(`s${Number(k) + 1}`) } catch { /* страница занята */ }
      busy = false
    }, Number(process.env.PW_EVERY ?? 900))
    try { await playLessonFit(page, 'real-news', n, { size: SIZE, handlers: [{ name: 'слово на лету', match: '.rn-word[data-go]', play: (p) => p.locator('.rn-word[data-go]').first().dispatchEvent('pointerdown') }], stuckMs: 40_000, timeoutMs: 580_000 }) } finally { clearInterval(watch) }
    await page.waitForTimeout(1500); await snap('end')
  })
}
