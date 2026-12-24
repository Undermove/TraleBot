// Проверки модуля «Как ты?»: план уроков, копилка, записи, истории, «Пишу сам» и главное — весь грузинский
// взят из таблицы материала (17.5 плана B1 с «Проверкой 20.12», material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkWriteOpts, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./like-feel.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/like-feel/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/like-feel/*'))
const KA = /[ა-ჿ]+/g
type Row = { ka: string; status?: string }
const M = material as { rows: Row[]; repo: Row[]; compose: Row[] }
const rows = [...M.rows, ...M.repo].map((r) => r.ka)
const words = new Set([...rows, ...M.compose.map((r) => r.ka)].flatMap((r) => r.match(KA) ?? []))
// буквы, которые мультики и разбор показывают отдельно: «мне» მ, «тебе» გ, «ему» ს / უ, неверная ვ
const PARTS = ['მ', 'გ', 'ს', 'უ', 'ვ']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()
const known = new Set([...rows, ...M.compose.map((r) => r.ka)].map(norm))

describe('like-feel', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    // разминки из «Нравится» (like-taste) идут запасным шагом, пока тот модуль не в main
    const { MECHANICS: LT } = await import('../like-taste/mechanics')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, allowFallback: !('tasteLevel' in (LT ?? {})), hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS.every((a) => a <= 4)).toBe(true)
  })

  it('каждая фраза данных и историй есть в материале целиком', async () => {
    const { DATA } = await import('./data')
    const { STORIES } = await import('./stories')
    const halves = new Set(rows.flatMap((r) => r.split(', ').map(norm)))
    const all = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].map((w) => w.ka)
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

  it('«Проверка 20.12»: «тебе жарко» нет нигде, «хочу спать» — მინდა დავიძინო', () => {
    // снятая форма собрана из букв, чтобы её не было в исходниках и тут
    const dropped = ['გ', 'ცხელა'].join('')
    for (const src of Object.values(SRC)) expect(src.includes(dropped)).toBe(false)
    expect(rows).not.toContain(dropped)
    expect(rows).toContain('მინდა დავიძინო')
    expect(rows).toContain('აქ ძალიან ცხელა')
    expect(M.rows.every((r) => ['✔', '✔¹', '✔п'].includes(String(r.status)))).toBe(true)
  })

  it('у каждого ощущения своя картинка: в одной игре картинки не повторяются', async () => {
    const { DATA } = await import('./data')
    const { ART } = await import('./art')
    // «мне …» Бомборы: разные ощущения — разные картинки
    const me = Object.entries(DATA.WORDS).filter(([, w]) => w.voice === 'bombora' && w.feel && !String(w.ka).endsWith('?'))
    const byIc = new Map<string, string[]>()
    for (const [k, w] of me) byIc.set(String(w.ic), [...(byIc.get(String(w.ic)) ?? []), k])
    expect([...byIc.values()].filter((ks) => ks.length > 1)).toEqual([])
    for (const w of Object.values(DATA.WORDS)) expect(ART[String(w.ic)], String(w.ic)).toBeTruthy()
    // и сами рисунки разные
    const svgs = Object.values(ART)
    expect(new Set(svgs).size).toBe(svgs.length)
  })

  it('истории: реплики, кадры, вопросы и записи', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(5)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'like-feel' })).toEqual([])
    // в одном вопросе картинки все разные
    for (const byLvl of Object.values(STORY_QS)) for (const qs of Object.values(byLvl)) for (const q of qs ?? []) if (q.icons) expect(new Set(q.icons).size).toBe(q.icons.length)
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'lf-test', words: {} })
    for (const o of Object.values(WRITES)) {
      const cards = kit.review(o.rules.sample!.join('\n'), o.rules)
      expect(cards.filter((c) => c.classList.contains('fix'))).toHaveLength(0)
    }
  })

  it('разбор ловит ошибки плана: «мне» не через ვ, მე + «тебе», მას + «мне»', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'lf-test2', words: {} })
    const r = WRITES.final.rules
    const txt = (s: string) => kit.review(s, r).map((c) => c.innerHTML).join(' ')
    expect(txt('ვ' + 'შია')).toContain('<ins>მშია</ins>')
    expect(txt('მე გცივა')).toContain('<ins>მცივა</ins>')
    expect(txt('მე ცივა')).toContain('<ins>მცივა</ins>')
    expect(txt('მას მშია')).toContain('<ins>შია</ins>')
    expect(txt('მას მცივა')).toContain('<ins>სცივა</ins>')
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES, feelReview } = await import('./engine')
    expect(checkTalk((t, _r, qs) => feelReview(t, qs as Parameters<typeof feelReview>[1]), TALK_RULES, TALK_QS)).toEqual([])
  })
})
