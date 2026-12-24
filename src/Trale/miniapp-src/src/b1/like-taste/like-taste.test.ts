// Проверки модуля «Нравится»: план уроков, копилка, записи, истории, «Пишу сам», картинки и главное — весь грузинский
// взят из таблицы материала (17.4 плана B1, material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkWriteOpts, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./like-taste.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/like-taste/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/like-taste/*'))
const KA = /[ა-ჿ]+/g
type Row = { ka: string }
const M = material as { rows: Row[]; tatoeba: Row[]; repo: Row[] }
const rows = [...M.rows, ...M.tatoeba, ...M.repo].map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// кусочки, которые мультики показывают отдельно: буквы «кому» (მ, გ, ს), «და» перед ними, имя ნინო до хвоста ს
const PARTS = ['მ', 'გ', 'ს', 'და', 'ნინო']
// неверная форма, которую ловит разбор (план 8.6): «рыба» с ს; вопрос финала «В детстве» (его запись)
const KNOWN = ['თევზს', 'გიყვარდა']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()

describe('like-taste', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS.reduce((a, b) => a + b, 0)).toBe(28)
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

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS, ...KNOWN])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(9)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('истории: реплики, кадры, вопросы и записи', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(6)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'like-taste' })).toEqual([])
  })

  it('картинки в вопросах историй есть и не повторяются', async () => {
    const { STORY_QS } = await import('./stories')
    for (const byLvl of Object.values(STORY_QS)) for (const qs of Object.values(byLvl)) for (const q of qs ?? []) {
      if (!q.icons) continue
      for (const svg of q.icons) expect(String(svg)).toMatch(/^\s*<svg/)
      expect(new Set(q.icons).size).toBe(q.icons.length)
    }
  })

  it('все картинки модуля разные: у разных ключей — разный рисунок', async () => {
    const { PICS } = await import('./pics')
    const seen = new Map<string, string>()
    const dup: string[] = []
    for (const [k, svg] of Object.entries(PICS)) { const o = seen.get(svg); if (o) dup.push(`${o} = ${k}`); else seen.set(svg, k) }
    expect(dup).toEqual([])
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'lt-test', words: {} })
    for (const o of Object.values(WRITES)) {
      const cards = kit.review(o.rules.sample!.join('\n'), o.rules)
      expect(cards.map((c) => c.textContent).join(' ')).not.toMatch(/→|исправ/)
    }
  })

  it('разбор ловит «главный тот, кому»', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'lt-test', words: {} })
    const text = (s: string) => kit.review(s, WRITES.final.rules).map((c) => c.innerHTML).join(' ')
    expect(text('ნინოს მომწონს')).toContain('მოსწონს')
    expect(text('ნინო მოსწონს')).toContain('ნინოს')
    expect(text('კატას თევზს მოსწონს')).toContain('თევზი')
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
