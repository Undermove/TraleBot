// Проверки модуля «Потому что и чтобы»: план уроков, копилка, записи, истории, «Пишу сам», цепочки и главное — весь
// грузинский взят из таблицы материала (17.9 плана B1 с «Проверкой 20.12», material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkWriteOpts, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./if-why.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/*/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/if-why/*'))
const KA = /[ა-ჿ]+/g
type Row = { ka: string; status?: string }
const M = material as { rows: Row[]; repo: Row[]; compose: Row[] }
const rows = [...M.rows, ...M.repo].map((r) => r.ka)
const words = new Set([...rows, ...M.compose.map((r) => r.ka)].flatMap((r) => r.match(KA) ?? []))
// кусочки, которые мультик «чтобы» меняет в слове: «пойду» წავ-ალ → «чтобы пошёл» წავ-იდე
const PARTS = ['ალ', 'იდე']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()
const known = new Set([...rows, ...M.compose.map((r) => r.ka)].map(norm))

describe('if-why', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    // разминки из «Если…» (if-then) идут запасным шагом, пока тот модуль не в main
    const { MECHANICS: IT } = await import('../if-then/mechanics')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, allowFallback: !('mustLevel' in (IT ?? {})), hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS.every((a) => a <= 4)).toBe(true)
  })

  it('каждая фраза данных, цепочек и историй есть в материале целиком', async () => {
    const { DATA, CHAINS } = await import('./data')
    const { STORIES } = await import('./stories')
    const halves = new Set(rows.flatMap((r) => r.split(', ').map(norm)))
    const all = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].map((w) => w.ka)
    const pieces = CHAINS.flatMap((c) => [...c.parts, ...(c.decoy ?? [])])
    const bad = [...all, ...pieces, ...STORIES.flatMap((s) => s.lines.map((l) => l.ka))].map(norm).filter((s) => !known.has(s) && !halves.has(s))
    expect(bad).toEqual([])
    expect(M.compose.every((c) => (c.ka.match(KA) ?? []).every((w: string) => rows.some((r) => ((r.match(KA) ?? []) as string[]).includes(w))))).toBe(true)
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(8)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('«Проверка 20.12»: вместо «почему нет?» — «почему бы и нет?», строки таблицы только ✔, ✔¹, ✔п', async () => {
    const { DATA } = await import('./data')
    const dropped = ['რატომ', 'არა?'].join(' ')
    for (const src of Object.values(SRC)) expect(src.includes(dropped)).toBe(false)
    expect(DATA.WORDS.ratomac_ara.ka).toBe('რატომაც არა?')
    expect(rows).toContain('რატომაც არა?')
    expect(M.rows.every((r) => ['✔', '✔¹', '✔п'].includes(String(r.status)))).toBe(true)
  })

  it('цепочки: у каждой нужное число звеньев, обманки не совпадают с ответом, запись есть', async () => {
    const { DATA, CHAINS } = await import('./data')
    const { chainsFor } = await import('./mechanics')
    for (const c of CHAINS) {
      expect(c.parts.length, c.id).toBeGreaterThanOrEqual(3)
      for (const d of c.decoy ?? []) expect(c.parts, c.id).not.toContain(d)
      expect(DATA.AUDIO[c.a] ?? DATA.WORDS[c.a] ?? DATA.PHRASES[c.a], c.id).toBeTruthy()
    }
    // каждый урок находит себе цепочки
    for (const [glue, links] of [[['because'], 3], [['so'], 3], [['to'], 3], [['because', 'so'], 4], [['so'], 5], [['that'], 3], [['that'], 4], [['which'], 3], [['because', 'so', 'to'], 3]] as const)
      expect(chainsFor([...glue], links).length, `${glue} × ${links}`).toBeGreaterThanOrEqual(2)
  })

  it('у каждого довода своя картинка: в одном раунде картинки не повторяются', async () => {
    const { DATA, WHY, STANCE, AGREE, DISAGREE } = await import('./data')
    const { ART } = await import('./art')
    const ic = (k: string) => String(DATA.WORDS[k].ic)
    for (const t of WHY) for (const r of t.right) { const opts = [r, ...t.bad]; expect(new Set(opts.map(ic)).size, t.say).toBe(opts.length) }
    expect(new Set([...AGREE, ...DISAGREE].map(ic)).size).toBe(4)
    for (const t of STANCE) expect(ART[t.pic], t.pic).toBeTruthy()
    for (const w of Object.values(DATA.WORDS)) expect(ART[String(w.ic)], String(w.ic)).toBeTruthy()
    const own = Object.entries(ART).filter(([k]) => !['win_open', 'win_close', 'jacket', 'pillow', 'khach', 'catcheese', 'cat_fish', 'grandma', 'early', 'call', 'old_house'].includes(k))
    expect(own.length).toBeGreaterThan(30)
  })

  it('истории: реплики, кадры, вопросы и записи', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(5)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'if-why' })).toEqual([])
    for (const byLvl of Object.values(STORY_QS)) for (const qs of Object.values(byLvl)) for (const q of qs ?? []) if (q.icons) {
      expect(q.icons.every(Boolean)).toBe(true)
      expect(new Set(q.icons).size).toBe(q.icons.length)
    }
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'iw-test', words: {} })
    for (const o of Object.values(WRITES)) {
      const cards = kit.review(o.rules.sample!.join('\n'), o.rules)
      expect(cards.filter((c) => c.classList.contains('fix'))).toHaveLength(0)
    }
  })

  it('разбор ловит ошибки плана: после რომ — «чтобы»-форма, «потому что» без რომ', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'iw-test2', words: {} })
    const r = WRITES.final.rules
    const txt = (s: string) => kit.review(s, r).map((c) => c.innerHTML).join(' ')
    expect(txt('ხვალ ქალაქში წავალ რომ ქურთუკი ვიყიდი')).toContain('<ins>ვიყიდო</ins>')
    expect(txt('ხვალ ქალაქში წავალ')).not.toContain('<ins>')
    expect(txt('ფანჯარა გავაღე იმიტომ მცხელა')).toContain('<ins>რომ</ins>')
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
