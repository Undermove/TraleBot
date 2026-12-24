// Проверки модуля «И тут вдруг»: план уроков, копилка, записи, истории, «Пишу сам» и главное — весь грузинский
// взят из таблицы материала (17.2 плана B1 с «Проверкой 20.12», material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkWriteOpts, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./before-suddenly.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/before-suddenly/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/before-suddenly/*'))
const KA = /[ა-ჿ]+/g
type Row = { ka: string }
const M = material as { rows: Row[]; repo: Row[]; compose: Row[] }
const rows = [...M.rows, ...M.repo].map((r) => r.ka)
const words = new Set([...rows, ...M.compose.map((r) => r.ka)].flatMap((r) => r.match(KA) ?? []))
// кусочки, которые мультики и разбор показывают отдельно: хвосты დი / და, «кто сделал» მ, окончание ს
const PARTS = ['დი', 'და', 'მ', 'ს', 'ვ', 'ბ']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()
// составные фразы (⚑) записаны в material.json → compose: каждое их слово — из rows или repo
const known = new Set([...rows, ...M.compose.map((r) => r.ka)].map(norm))

describe('before-suddenly', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    // разминки из «В детстве» (before-child) идут запасным шагом, пока тот модуль не в main
    const { MECHANICS: BC } = await import('../before-child/mechanics')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, allowFallback: !('albumLevel' in (BC ?? {})), hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS.reduce((a, b) => a + b, 0)).toBe(30)
  })

  it('составные фразы (compose) собраны только из слов таблицы', () => {
    const base = new Set(rows.flatMap((r) => r.match(KA) ?? []))
    const bad = M.compose.flatMap((r) => (r.ka.match(KA) ?? []).filter((w) => !base.has(w)).map((w) => `${r.ka}: ${w}`))
    expect(bad).toEqual([])
  })

  it('каждая фраза данных и историй есть в материале целиком', async () => {
    const { DATA } = await import('./data')
    const { STORIES } = await import('./stories')
    const halves = new Set(rows.flatMap((r) => r.split(', ').map(norm)))
    const all = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].filter((w) => !String(w.a ?? '').includes(':')).map((w) => w.ka)
    const bad = [...all, ...STORIES.flatMap((s) => s.lines.map((l) => l.ka))].map(norm).filter((s) => !known.has(s) && !halves.has(s))
    expect(bad).toEqual([])
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(8)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('«было холодно» — только ციოდა', () => {
    for (const src of Object.values(SRC)) expect(src.includes('ცივოდა')).toBe(false)
    expect(rows).toContain('ციოდა')
  })

  it('истории: реплики, кадры, вопросы и записи', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(5)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'before-suddenly' })).toEqual([])
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'bs-test', words: {} })
    for (const o of Object.values(WRITES)) {
      const cards = kit.review(o.rules.sample!.join('\n'), o.rules)
      expect(cards.map((c) => c.textContent).join(' ')).not.toMatch(/→|исправ/)
    }
  })

  it('разбор ловит ошибки плана: უცებ წვიმდა, წავიკითხე перед როცა, ნინო дარეკა', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'bs-test2', words: {} })
    const r = WRITES.final.rules
    const txt = (s: string) => kit.review(s, r).map((c) => c.innerHTML).join(' ')
    expect(txt('უცებ წვიმდა')).toContain('<ins>წვიმა დაიწყო</ins>')
    expect(txt('წავიკითხე, როცა დარეკა')).toContain('<ins>ვკითხულობდი</ins>')
    expect(txt('ნინო დარეკა')).toContain('<ins>ნინომ</ins>')
    expect(txt('ნინომ მოვიდა')).toContain('<ins>ნინო</ins>')
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
