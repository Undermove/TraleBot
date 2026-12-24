import { expect, type Page } from '@playwright/test'

// Игрок «Рубежа B2»: проходит части настоящими нажатиями. Общий для e2e/ (сервер подменён) и e2e-real/ (сервер и база настоящие).

export const exam = (page: Page) => page.evaluate(() => (window as any).__exam)
export const geoOnly = (s: string) => s.replace(/[^Ⴀ-ჿ ]/g, '').replace(/\s+/g, ' ').trim()
export const typeGeo = async (page: Page, word: string) => {
  for (const ch of [...geoOnly(word)]) {
    if (ch === ' ') await page.locator('.geo-keyboard button[aria-label="Пробел"]').click()
    else await page.locator('.geo-keyboard button', { hasText: new RegExp(`^${ch}$`) }).first().click()
  }
}

/** Выставить ответ на текущее задание настоящими нажатиями (без «Проверить»). */
export async function fill(page: Page, right: boolean) {
  const t = (await exam(page)).task
  const tap = (id: string) => page.getByTestId(id).click()
  if (t.type === 'pick') {
    const n = (t.says ?? t.stations ?? t.cells ?? t.people ?? t.doors ?? t.pics).length
    const i = right ? t.answer : (t.answer + 1) % n
    await tap(`exam-option-${i}`)
    // в дверь входят вторым нажатием: первое — подойти и прочитать табличку
    if (t.kind === 'r-street') await tap(`exam-option-${i}`)
  } else if (t.type === 'map') {
    const figs = t.def.figs
    for (let i = 0; i < figs.length; i++) { await tap(`exam-fig-${figs[i].who}`); await tap(`exam-place-${figs[right ? i : (i + 1) % figs.length].place}`) }
  } else if (t.type === 'pencil') {
    const at = t.def.lines.map((l: any, i: number) => (!!l.lie === right ? i : -1)).filter((i: number) => i >= 0).slice(0, 4)
    for (const i of at) await tap(`exam-line-${i}`)
  } else if (t.type === 'torn') {
    for (const i of right ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0]) await tap(`exam-scrap-${i}`)
  } else if (t.type === 'tower') {
    for (const i of right ? [0, 1, 2, 3] : [3, 2, 1, 0]) await tap(`exam-block-${i}`)
  } else if (t.type === 'note') {
    for (const s of right ? t.def.sample : t.def.sample.slice(0, 1)) { await typeGeo(page, s.ka); await tap('exam-letter-add') }
  } else if (t.type === 'type') {
    await typeGeo(page, right ? t.answer : 'ა')
  } else if (t.type === 'build') {
    const words: string[] = right ? t.answers[0] : [t.tiles.find((w: string) => !t.answers[0].includes(w))]
    for (const w of words) await page.locator(`[data-testid="exam-tile"][data-word="${w}"]:not([disabled])`).first().click()
  } else {
    await tap(`exam-fix-word-${right ? t.at : (t.at + 1) % t.words.length}`)
    await typeGeo(page, t.answer)
  }
  return t
}

export async function answer(page: Page, right: boolean) {
  const t = await fill(page, right)
  await page.getByTestId('exam-check').click()
  await expect(page.getByTestId('exam-feedback')).toHaveAttribute('data-right', right ? '1' : '0')
  return t
}
export const next = (page: Page) => page.getByTestId('exam-next').click()

/** В тестах звук идёт вчетверо быстрее, и озвученная дверь листала бы реплики раньше теста: у двери — темп как у людей. */
export const realTempo = (page: Page) => page.evaluate(() => { (window as any).__fast = false })

/** Пройти часть: wrong — сколько первых одиночных заданий ответить с ошибкой. Возвращает id заданий. */
export async function playPart(page: Page, part: string, wrong: number, each?: (t: any, i: number) => Promise<void>) {
  await expect(page.getByTestId('exam-part-intro')).toHaveAttribute('data-part', part)
  await page.getByTestId('exam-part-go').click()
  return playOn(page, part, wrong, each)
}
export async function playOn(page: Page, part: string, wrong: number, each?: (t: any, i: number) => Promise<void>) {
  const ids: string[] = []
  let bad = 0
  for (;;) {
    await expect(page.getByTestId('exam-run')).toHaveAttribute('data-part', part)
    const { task: t, index } = await exam(page)
    if (each) await each(t, index)
    const right = !!t.group || bad >= wrong
    if (!right) bad++
    await answer(page, right)
    ids.push(t.id)
    const last = await page.getByTestId('exam-next').textContent()
    await next(page)
    if (last?.includes('К итогу')) break
    await expect(page.getByTestId('exam-run')).not.toHaveAttribute('data-index', String(index))
  }
  return ids
}
