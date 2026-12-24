// Проверки модуля «Для кого»: план уроков, копилка, записи, истории, «Пишу сам» и главное — весь грузинский
// взят из таблицы материала (17.6 плана B1 с «Проверкой 20.12», material.json рядом), а правило «себе / ему» соблюдено.
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkWriteOpts, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./like-gift.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/like-gift/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/like-gift/*'))
const KA = /[ა-ჿ]+/g
type Row = { ka: string }
const M = material as { rows: Row[]; repo: Row[]; compose: Row[]; wrong: Row[] }
const rows = [...M.rows, ...M.repo].map((r) => r.ka)
const words = new Set([...rows, ...M.compose.map((r) => r.ka)].flatMap((r) => r.match(KA) ?? []))
// кусочки, которые мультики, подсказки и разбор показывают отдельно: буквы «для кого» (ი, უ, გ, მ, ვ), хвосты -თვის
const PARTS = ['ი', 'უ', 'გ', 'მ', 'ვ', 'ა', 'ვი', 'ვუ', 'გი', 'მი', 'თვის', 'სთვის', 'ისთვის', 'გავუ', 'გამოგი', 'გამომი']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()
const known = new Set([...rows, ...M.compose.map((r) => r.ka)].map(norm))
const DATIVE = ['დედას', 'ნინოს', 'თამარს', 'მას', 'შვილს', 'მეგობარს', 'დედაჩემს']
const SELF_FORMS = ['ვიყიდე', 'ვიყიდი', 'ვიმზადებ', 'ვიკეთებ', 'ვიწერ']

describe('like-gift', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    // разминка урока 1 — витрина из «Нравится» (like-taste): пока её нет в main, идёт запасной шаг
    const { MECHANICS: LT } = await import('../like-taste/mechanics')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, allowFallback: !('showcaseLevel' in (LT ?? {})), hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS.reduce((a, b) => a + b, 0)).toBe(34)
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
    const ok = new Set([...words, ...PARTS, ...M.wrong.map((r) => r.ka)])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(8)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('«маме» — только с у-формой: нигде нет «кому» + ვიყიდე', async () => {
    const { DATA } = await import('./data')
    const { STORIES } = await import('./stories')
    const { WRITES } = await import('./engine')
    const texts = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].map((w) => w.ka)
      .concat(STORIES.flatMap((s) => s.lines.map((l) => l.ka)), M.rows.map((r) => r.ka), M.compose.map((r) => r.ka), Object.values(WRITES).flatMap((o) => o.rules.sample ?? []))
    const bad = texts.filter((t) => { const ws = t.match(KA) ?? []; return ws.some((w) => DATIVE.includes(w)) && ws.some((w) => SELF_FORMS.includes(w)) })
    expect(bad).toEqual([])
    expect(rows).toContain('დედას საჩუქარი ვუყიდე')
    expect(rows).not.toContain('დედაჩემს საჩუქარს ვიყიდი')
  })

  it('в одном задании картинки разные: у каждого слова своя', async () => {
    const { DATA } = await import('./data')
    const { ART } = await import('./art')
    const ics = Object.values(DATA.WORDS).map((w) => String(w.ic))
    expect(ics.filter((ic, i) => ics.indexOf(ic) !== i)).toEqual([])
    expect(ics.filter((ic) => !ART[ic])).toEqual([])
    const svgs = ics.map((ic) => ART[ic])
    expect(svgs.filter((s, i) => svgs.indexOf(s) !== i).length).toBe(0)
  })

  it('истории: реплики, кадры, вопросы и записи', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(5)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'like-gift' })).toEqual([])
    // картинки вариантов в одном вопросе — разные
    for (const per of Object.values(STORY_QS)) for (const qs of Object.values(per)) for (const q of qs ?? []) if (q.icons) expect(new Set(q.icons).size).toBe(q.icons.length)
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'lg-test', words: {} })
    for (const o of Object.values(WRITES)) {
      const cards = kit.review(o.rules.sample!.join('\n'), o.rules)
      expect(cards.map((c) => c.textContent).join(' ')).not.toMatch(/→|исправ/)
    }
  })

  it('разбор ловит ошибки «себе / ему» и «დედასთვის»', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'lg-test2', words: {} })
    const r = WRITES.final.rules
    const txt = (s: string) => kit.review(s, r).map((c) => c.innerHTML).join(' ')
    expect(txt('დედას ყვავილები ვიყიდე')).toContain('<ins>ვუყიდე</ins>')
    expect(txt('მას ვიკეთებ საჩუქარს')).toContain('<ins>ვუკეთებ</ins>')
    expect(txt('ჩემთვის ვუყიდე')).toContain('<ins>ვიყიდე</ins>')
    expect(txt('დედასთვის ვიყიდე')).toContain('დედისთვის')
    // «для мамы» + ვიყიდე — верно, не трогаем
    expect(txt('დედისთვის საჩუქარი ვიყიდე')).not.toContain('<ins>')
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
