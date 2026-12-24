// Проверки модуля «Если…»: план уроков, копилка, записи, истории, пары прогноза, дела «надо и можно», «Пишу сам»
// и главное — весь грузинский взят из таблицы материала (17.7 плана B1 с «Проверкой 20.12», material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkWriteOpts, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./if-then.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/if-then/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/if-then/*'))
const KA = /[ა-ჿ]+/g
const rows = (material as { rows: { ka: string }[] }).rows.map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// кусочки слов, которые показывают мультики: хвосты ალ, იდე, ედი, ი, ო (წავალ → წავიდე, ვიყიდი → ვიყიდო)
const PARTS = ['ალ', 'იდე', 'ედი', 'ი', 'ო']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()

describe('if-then', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
  })

  it('каждая фраза данных есть в материале целиком (или это одно слово из материала)', async () => {
    const { DATA } = await import('./data')
    const known = new Set(rows.map(norm))
    const bad = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].filter((w) => !String(w.a ?? '').includes(':')).map((w) => norm(w.ka))
      .filter((s) => !known.has(s) && !(s.match(KA)?.length === 1 && words.has(s)))
    expect(bad).toEqual([])
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(10)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('истории: реплики, кадры, вопросы и записи; ступени по частям', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(6)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'if-then' })).toEqual([])
    expect(Object.keys(STORY_QS.forecast)).toEqual(['1'])
    expect(Object.keys(STORY_QS.rain)).toEqual(['2'])
    expect(Object.keys(STORY_QS.snow)).toEqual(['3'])
    expect(Object.keys(STORY_QS.guests)).toEqual(['4'])
    expect(Object.keys(STORY_QS.call)).toEqual(['5'])
    expect(Object.keys(STORY_QS.weekend)).toEqual(['5'])
  })

  it('прогноз: у каждой пары половинки — куски целой фразы, слова правой — по порядку', async () => {
    const { PAIRS, WORD_TRAPS } = await import('./pairs')
    const { DATA } = await import('./data')
    for (const [k, p] of Object.entries(PAIRS)) {
      const [l, r, f] = [DATA.WORDS[p.left], DATA.WORDS[p.right], DATA.WORDS[p.full]]
      expect(l && r && f, k).toBeTruthy()
      expect(norm(f.ka), k).toBe(`${l.ka}, ${r.ka}`)
      expect(p.words.join(' '), k).toBe(r.ka)
      for (const t of WORD_TRAPS[k] ?? []) expect(p.words.includes(t), `${k}: ловушка ${t} — слово ответа`).toBe(false)
    }
    // у всех половинок в лотке разные картинки
    const ics = Object.values(PAIRS).map((p) => String(DATA.WORDS[p.right].ic))
    expect(new Set(ics).size).toBe(ics.length)
    const lics = Object.values(PAIRS).map((p) => String(DATA.WORDS[p.left].ic))
    expect(new Set(lics).size).toBe(lics.length)
  })

  it('надо и можно: фраза дела = значок + (немного) + форма «чтобы», ловушки — другие формы', async () => {
    const { DEEDS, STAMP_KA } = await import('./pairs')
    const { DATA } = await import('./data')
    for (const d of DEEDS) {
      const w = DATA.WORDS[d.key]
      expect(w, d.key).toBeTruthy()
      expect(norm(w.ka)).toBe([STAMP_KA[d.stamp], d.pre, d.form].filter(Boolean).join(' '))
      expect(w.ka.endsWith('?')).toBe(d.post === '?')
      for (const t of d.traps) { expect(t).not.toBe(d.form); expect(words.has(t), t).toBe(true) }
    }
    // у дел разные картинки
    const ics = DEEDS.map((d) => String(DATA.WORDS[d.key].ic))
    expect(new Set(ics).size).toBe(ics.length)
  })

  it('картинки: у каждого слова и вопроса историй есть рисунок, у картинок модуля — разный рисунок', async () => {
    const { DATA } = await import('./data')
    const { ART } = await import('./art')
    const { BASE_ICONS } = await import('../../lessonkit/icons')
    const { STORY_QS } = await import('./stories')
    const has = (k: string) => !!(ART[k] ?? BASE_ICONS[k])
    const miss = Object.entries(DATA.WORDS).filter(([, w]) => w.ic && !has(String(w.ic))).map(([k, w]) => `${k}: ${w.ic}`)
    for (const lv of Object.values(STORY_QS)) for (const qs of Object.values(lv)) for (const q of qs ?? []) {
      for (const ic of q.icons ?? []) if (!String(ic).startsWith('<svg')) miss.push(`вопрос «${q.ask}»: нет картинки`)
      if (q.icons) expect(new Set(q.icons).size, q.ask).toBe(q.icons.length)
    }
    expect(miss).toEqual([])
    const dup = Object.entries(ART).filter(([k, v], i, all) => all.findIndex(([, x]) => x === v) !== i).map(([k]) => k)
    expect(dup).toEqual([])
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'it-test', words: {} })
    for (const o of Object.values(WRITES)) {
      const cards = kit.review(o.rules.sample!.join('\n'), o.rules)
      expect(cards.map((c) => c.textContent).join(' ')).not.toMatch(/→|исправ/)
    }
  })

  it('разбор: после «надо» — форма «чтобы»; с «если» — не «если бы»', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'it-test', words: {} })
    const txt = (s: string) => kit.review(s, WRITES.must.rules).map((c) => c.innerHTML).join(' ')
    expect(txt('უნდა ვიყიდი')).toMatch(/ვიყიდო/)
    expect(txt('შეიძლება წავედი')).toMatch(/წავიდე/)
    expect(txt('თუ წავიდოდი')).toMatch(/წავალ/)
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
