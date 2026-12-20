import { test, expect, type Page } from '@playwright/test'
import { VIEWPORTS, autoplayLesson, expectNoScroll, mockGameApi, playLessonFit, prepareGame } from './lessonkit/autoplayer'

// Основа B1 в демо-уроке набора (lk-demo, уроки 3–4): «Истории на слух» на всех пяти ступенях поддержки,
// «Пишу сам» на грузинской клавиатуре и новые ходы мультика (sepia, stretch, flash, swapAt, join).
// Автоигрок проходит оба урока на четырёх размерах экрана, страница нигде не прокручивается.

test.describe.configure({ mode: 'parallel' })

// Дойти автоигроком до шага step (с нуля) урока и остановиться: дальше — руками, как человек
async function playUntil(page: Page, lessonId: number, step: number, size: [number, number]) {
  await page.setViewportSize({ width: size[0], height: size[1] })
  await page.goto(`/?playwright=1&moduleId=lk-demo&lessonId=${lessonId}`)
  await autoplayLesson(page, { onTick: async (_p, at) => { if (at.step >= step) throw new Error('STOP') } }).catch((e) => { if (!String(e).includes('STOP')) throw e })
}


for (const size of VIEWPORTS) {
  test(`B1 демо: история (ступени 1–3), «Пишу сам» и мультик проходятся без прокрутки на ${size[0]}×${size[1]}`, async ({ page }) => {
    test.setTimeout(240_000)
    await prepareGame(page, { date: '2026-12-10' })
    await mockGameApi(page, 'lk-demo', 'Демо', 4)
    const r = await playLessonFit(page, 'lk-demo', 3, { size })
    expect(r.mechs).toEqual(['bubbleRounds', 'storyListen', 'writeLevel', 'storyListen', 'episode', 'storyListen'])
    await expect(page.locator('#level-next')).toBeInViewport()
    // история звучит одной записью из папки модуля (с фоном или без)
    const said: string[] = await page.evaluate(() => (window as any).__lkSaid)
    expect(said.some((u) => /^\/audio\/lk-demo\/story-saturday(-bed)?\.m4a$/.test(u))).toBe(true)
    // написанное сохранилось на устройстве
    const written = await page.evaluate(() => JSON.parse(localStorage.getItem('lk_written_lk-demo') ?? '{}'))
    expect(Object.values(written).flat()).toEqual(['გუშინ წავედი', 'ყავა დავლიე'])
    // история легла на полку модуля
    const shelf = await page.evaluate(() => JSON.parse(localStorage.getItem('lk_shelf_lk-demo') ?? '{}'))
    expect(shelf.saturday).toBe(3)
  })

  test(`B1 демо: верёвка с кадрами, «Пишу сам» со свёрнутым банком и голосовое на ${size[0]}×${size[1]}`, async ({ page }) => {
    test.setTimeout(240_000)
    await prepareGame(page, { date: '2026-12-10' })
    await mockGameApi(page, 'lk-demo', 'Демо', 4)
    const r = await playLessonFit(page, 'lk-demo', 4, { size })
    expect(r.mechs).toEqual(['pairsLevel', 'storyListen', 'writeLevel', 'storyListen'])
    await expect(page.locator('#level-next')).toBeInViewport()
    const shelf = await page.evaluate(() => JSON.parse(localStorage.getItem('lk_shelf_lk-demo') ?? '{}'))
    expect(shelf.saturday).toBe(5)
  })
}

// Ступень 1 по-человечески: история звучит, слова загораются по очереди, тап по слову — его перевод
test('B1 демо: караоке подсвечивает слова, тап по слову показывает перевод', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { date: '2026-12-10' })
  await mockGameApi(page, 'lk-demo', 'Демо', 4)
  await playUntil(page, 3, 1, [390, 700])
  const play = page.locator('.lk-story .lk-st-play')
  await expect(play).toBeVisible({ timeout: 15_000 })
  // тайминги — из json рядом с записью: первая реплика — одно слово «გამარჯობა»
  await expect(page.locator('.lk-st-ka .lk-st-w')).toHaveText(['გამარჯობა'])
  await play.click()
  await expect(page.locator('.lk-st-w.on').first()).toBeVisible({ timeout: 5000 })
  // дальше реплики сменяются: вторая — четыре слова, кадр тот же
  await expect(page.locator('.lk-st-ka .lk-st-w')).toHaveCount(4, { timeout: 8000 })
  const story = await page.evaluate(() => (window as any).__story)
  expect(story.level).toBe(1)
  // история дослушана — появляется кнопка «Вопросы»
  await expect(page.locator('.lk-st-qbtn')).toBeVisible({ timeout: 20_000 })
  await page.locator('.lk-st-ka .lk-st-w').first().click()
  await expect(page.locator('.lk-st-gloss')).toBeVisible()
  // ошибка ничего не отнимает: верный вариант мигает, вопрос остаётся
  await page.locator('.lk-st-qbtn').click()
  const wrong = page.locator('.lk-st-opt:not([data-go])').first()
  await wrong.click()
  await expect(page.locator('.lk-st-opt.blink')).toHaveCount(1)
  await expect(page.locator('.lk-st-opt[data-go]')).toHaveClass(/blink/)
})

// «Пишу сам» руками: одно слово — не предложение, меньше нужного — урок предлагает дописать, но пускает дальше
test('B1 демо: «Пишу сам» — одно слово не принимается, меньше нужного можно, но с вопросом', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { date: '2026-12-10' })
  await mockGameApi(page, 'lk-demo', 'Демо', 4)
  await playUntil(page, 4, 2, [360, 560])
  await expect(page.locator('.lk-write')).toBeVisible({ timeout: 8000 })
  await expect(page.locator('.lk-w-done')).toBeDisabled()
  // банк свёрнут: «Слова» открывает его
  await expect(page.locator('.lk-w-tiles')).toBeHidden()
  for (const ch of 'გუშინ') await page.locator(`.lk-key[data-k="${ch}"]`).click()
  await page.locator('.lk-w-send').click()
  await expect(page.locator('.lk-w-sheet .rv')).toHaveCount(0)
  await page.locator('.lk-w-open').click()
  await page.locator('.lk-w-tile[data-w="წავედი"]').click()
  await expect(page.locator('.lk-w-txt')).toHaveText('გუშინ წავედი')
  await page.locator('.lk-w-send').click()
  await expect(page.locator('.lk-w-sheet .rv.ok')).toHaveCount(1)
  await expect(page.locator('.lk-w-chk.on')).toHaveCount(2)
  await page.locator('.lk-w-done').click()
  await expect(page.locator('.lk-w-more')).toBeVisible()
  await page.locator('.lk-w-more .lk-w-go').click()
  await expect(page.locator('#lk-w-next')).toBeInViewport({ timeout: 5000 })
})

// Ступень 5: голосовое «записывает…», волна из 48 столбиков, скорость 1× / 0,8×, не больше трёх включений
test('B1 демо: голосовое как в Telegram — «записывает», волна, скорость, предел включений', async ({ page }) => {
  test.setTimeout(120_000)
  await prepareGame(page, { date: '2026-12-10' })
  await mockGameApi(page, 'lk-demo', 'Демо', 4)
  await playUntil(page, 4, 3, [360, 560])
  await expect(page.locator('.lk-vm-typing')).toBeVisible({ timeout: 8000 })
  await expect(page.locator('.lk-vm-msg')).toBeVisible({ timeout: 5000 })
  await expect(page.locator('.lk-vm-wave i')).toHaveCount(48)
  await expect(page.locator('.lk-vm-t')).toHaveText('0:15')
  await page.locator('.lk-vm-rate').click()
  await expect(page.locator('.lk-vm-rate')).toHaveText('0,8×')
  await expect(page.locator('.lk-vm-left')).toHaveText('ещё 3')
  await page.locator('.lk-vm-play').click()
  await expect(page.locator('.lk-vm-left')).toHaveText('ещё 2')
  await expect(page.locator('.lk-st-qbtn')).toBeVisible({ timeout: 15_000 })
  // после вопросов раскрывается комикс «вот что было»; неверно понятая реплика подсвечена
  await page.locator('.lk-st-qbtn').click()
  await page.locator('.lk-st-opt:not([data-go])').first().click()
  for (let i = 0; i < 3; i++) await page.locator('.lk-st-opt[data-go]').click({ timeout: 5000 })
  await page.locator('.lk-st-done button').click()
  await expect(page.locator('.lk-st-rcard')).toHaveCount(6)
  await expect(page.locator('.lk-st-rline.miss')).toHaveCount(1)
  await expectNoScroll(page, 'комикс «вот что было»')
})

test('B1 демо: в обычной сборке (без ?playwright=1) урок 3 демо — не игра', async ({ page }) => {
  await prepareGame(page)
  await mockGameApi(page, 'lk-demo', 'Демо', 4)
  await page.goto('/?moduleId=lk-demo&lessonId=3')
  await page.waitForTimeout(1500)
  await expect(page.locator('.md .game')).toHaveCount(0)
})
