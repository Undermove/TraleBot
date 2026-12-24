// Проверки модуля «Если бы я…»: план уроков, копилка, записи, истории, «Пишу сам», картинки и главное — весь грузинский
// взят из материала (таблица 17.8 плана B1 с «Проверкой 20.12», material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkWriteOpts, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./if-dream.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/*/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/if-dream/*'))
const KA = /[ა-ჿ]+/g
type Row = { ka: string; status?: string }
const M = material as { rows: Row[]; tatoeba: Row[]; repo: Row[]; parts: Row[]; composed: Row[] }
const rows = [...M.rows, ...M.tatoeba, ...M.repo, ...M.parts, ...M.composed].map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// кусочки, которые мультики и разбор показывают отдельно: хвост «бы» (დი), «ты бы поехал» (ხვ), «живой» (ყავ / ქონ),
// «купил» без последней буквы (ვიყიდ), буквы «я», «он» (ვ, ა, ი)
const PARTS = ['დი', 'ხვ', 'ყავ', 'ქონ', 'ვიყიდ', 'ვ', 'ა', 'ი', 'დეს']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()

describe('if-dream', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
  })

  it('материал: только строки ✔, ✔¹, ✔п; «воздушный шар» — საჰაერო ბურთი', () => {
    expect(M.rows.every((r) => ['✔', '✔¹', '✔п'].includes(String(r.status)))).toBe(true)
    expect(rows.some((r) => r.includes('ჰაერის'))).toBe(false)
    expect(rows).toContain('საჰაერო ბურთი')
  })

  it('каждая фраза данных есть в материале целиком (без знаков в конце)', async () => {
    const { DATA } = await import('./data')
    const known = new Set(rows.map(norm))
    const bad = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].filter((w) => !String(w.a ?? '').includes(':')).map((w) => norm(w.ka)).filter((s) => !known.has(s))
    expect(bad).toEqual([])
  })

  it('реплики историй — целые строки материала', async () => {
    const { STORIES } = await import('./stories')
    const known = new Set(rows.map(norm))
    const bad = STORIES.flatMap((s) => s.lines.map((l) => norm(l.ka))).filter((s) => !known.has(s))
    expect(bad).toEqual([])
  })

  it('половинки и ловушки «Воздушного шара» — из материала', async () => {
    const { DREAMS } = await import('./mechanics')
    const known = new Set(rows.map(norm))
    const bad = DREAMS.flatMap((d) => [d.L, d.R, ...d.trapsR, ...(d.trapsL ?? [])]).map(norm).filter((s) => !known.has(s) && !s.split(' ').every((w) => words.has(w)))
    expect(bad).toEqual([])
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(9)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('истории: реплики, кадры, вопросы и записи', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(6)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'if-dream' })).toEqual([])
  })

  it('картинки в вопросах историй есть и не повторяются', async () => {
    const { STORY_QS } = await import('./stories')
    for (const byLvl of Object.values(STORY_QS)) for (const qs of Object.values(byLvl)) for (const q of qs ?? []) {
      if (!q.icons) continue
      for (const svg of q.icons) expect(String(svg)).toMatch(/^\s*<svg/)
      expect(new Set(q.icons).size).toBe(q.icons.length)
    }
  })

  it('все картинки модуля разные, у каждого слова картинка есть', async () => {
    const { PICS } = await import('./pics')
    const { DATA } = await import('./data')
    const seen = new Map<string, string>()
    const dup: string[] = []
    for (const [k, svg] of Object.entries(PICS)) { const o = seen.get(svg); if (o) dup.push(`${o} = ${k}`); else seen.set(svg, k) }
    expect(dup).toEqual([])
    expect(Object.entries(DATA.WORDS).filter(([, w]) => !PICS[String(w.ic)]).map(([k]) => k)).toEqual([])
  })

  it('ситуации «Что бы ты сделал»: ответы и ловушки — слова модуля, сборка собирается из плиток', async () => {
    const { SITS } = await import('./mechanics')
    const { DATA } = await import('./data')
    for (const s of SITS) {
      for (const k of [...s.good, ...s.bad]) expect(DATA.WORDS[k], k).toBeTruthy()
      if (s.tiles) expect(s.good.some((k) => DATA.WORDS[k].ka.replace(/[.!?,]+/g, '').split(' ').every((t) => s.tiles!.includes(t))), s.ru).toBe(true)
    }
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'idr-test', words: {} })
    for (const o of Object.values(WRITES)) {
      const cards = kit.review(o.rules.sample!.join('\n'), o.rules)
      expect(cards.map((c) => c.textContent).join(' ')).not.toMatch(/→|исправ/)
    }
  })

  it('разбор ловит «куплю» вместо «купил бы» и «есть» вместо «был бы»', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'idr-test', words: {} })
    const text = (s: string, k = 'final') => kit.review(s, WRITES[k].rules).map((c) => c.innerHTML).join(' ')
    expect(text('ძაღლს ვიყიდი')).toContain('ვიყიდდი')
    expect(text('მთაში წავალ')).toContain('წავიდოდი')
    expect(text('ნეტავ დიდი სახლი მაქვს', 'wish')).toContain('მქონდეს')
    expect(text('ფული რომ მქონდეს, დიდ სახლს ვიყიდე', 'if')).toContain('ვიყიდდი')
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
