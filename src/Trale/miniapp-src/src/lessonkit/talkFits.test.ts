// @vitest-environment jsdom
// Разговоры всех модулей разом: «тоже подходит» (talkFits.ts) живёт в настоящих вопросах, а примеры с прода поправляются.
import { beforeAll, describe, expect, it } from 'vitest'
import { createKit } from '.'
import { FITS } from './talkFits'
import { plain, type TrapQuestion } from './traps'
import type { ReviewRules } from './types'

const engines = import.meta.glob<{ TALK_QS?: TrapQuestion[]; TALK_RULES?: ReviewRules }>(['../a2/*/engine.ts', '../b1/*/engine.ts', '../b2/*/engine.ts'])
const all: { id: string; q: TrapQuestion; rules: ReviewRules }[] = []
beforeAll(async () => {
  for (const [id, load] of Object.entries(engines)) { const m = await load(); for (const q of m.TALK_QS ?? []) all.push({ id, q, rules: m.TALK_RULES! }) }
}, 120_000)
const see = (text: string, answer: string) => all.filter((x) => plain(...x.q.answer).join(' ') === answer).map(({ id, q, rules }) => {
  const c = createKit({ module: 'fits-test', words: {} }).review(text, rules, [{ ka: q.ka, words: [...q.answer, ...(q.traps ?? [])] }])[1]
  return { id, ok: c.classList.contains('ok'), text: c.textContent ?? '' }
})

describe('разговоры всех модулей', () => {
  it('каждое исключение собирается из плиток хотя бы одного вопроса', () => {
    const dead = Object.entries(FITS).flatMap(([a, list]) => list.filter((f) => !all.some(({ q }) => {
      const tiles = plain(...q.answer, ...(q.traps ?? []))
      return plain(...q.answer).join(' ') === a && plain(f).every((w) => tiles.includes(w))
    })).map((f) => `${a} → ${f}`))
    expect(dead).toEqual([])
  })
  it.each([
    ['ჯერ გამისინჯავს', 'ჯერ არ გამისინჯავს', 'არ'],
    ['ფანჯარა გავაღე', 'ქურთუკი ჩაიცვი', 'ქურთუკი ჩაიცვი'],
    ['პასპორტი დაკარგა', 'ტელეფონი დავკარგე', 'ტელეფონი დავკარგე'],
    ['ტელეფონი დავკარგე პასპორტი', 'ტელეფონი დავკარგე', 'лишнее'],
  ])('«%s» поправляется', (text, answer, need) => {
    const got = see(text, answer)
    expect(got.length).toBeGreaterThan(0)
    for (const g of got) { expect(g.ok, g.id).toBe(false); expect(g.text).toContain(need) }
  })
  it.each([
    ['წიგნი წავიკითხე', 'ყავა დავლიე'], ['დედისთვის ვახშამი მოვამზადე', 'დედას ვახშამი მოვუმზადე'], ['ვახშამი დედისთვის მოვამზადე', 'დედას ვახშამი მოვუმზადე'],
    ['სვანეთში ვყოფილვარ', 'სვანეთში არასდროს ვყოფილვარ'], ['ნინომ თქვა ხვალ მოვალო', 'ნინომ თქვა რომ ხვალ მოვა'], ['დავლიე ყავა', 'ყავა დავლიე'],
  ])('«%s» — верно, не поправляем', (text, answer) => {
    const got = see(text, answer)
    expect(got.length).toBeGreaterThan(0)
    for (const g of got) expect(g.ok, `${g.id}: ${g.text}`).toBe(true)
  })
})
