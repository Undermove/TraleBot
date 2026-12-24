// Проверки модуля «Надо было…»: план уроков, копилка, записи, истории, катушки, вещи на перроне, «Пишу сам»
// и главное — весь грузинский взят из таблицы материала (2.11 плана B2.3, material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkTalk, checkWriteOpts } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./mind-should.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/mind-should/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/mind-should/*'))
const KA = /[ა-ჿ]+/g
const rows = (material as { rows: { ka: string }[] }).rows.map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// кусочки слов, которые показывают мультики: мне — მ, тебе — გ, хвостик — ს; буквы в кружках переписки — ბ; начала слов в проверках
const PARTS = ['მ', 'გ', 'ს', 'ბ']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()

describe('mind-should', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
  })

  it('каждая фраза данных есть в материале целиком (или куском реплики, или это одно слово из материала)', async () => {
    const { DATA } = await import('./data')
    const known = new Set(rows.map(norm))
    const bad = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].filter((w) => !String(w.a ?? '').includes(':')).map((w) => norm(w.ka))
      .filter((s) => !known.has(s) && !rows.some((x) => ` ${x} `.replace(/[.,!?]/g, '').includes(` ${s.replace(/[.,!?]/g, '')} `)) && !(s.match(KA)?.length === 1 && words.has(s)))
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
    expect(STORIES).toHaveLength(5)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'mind-should' })).toEqual([])
    expect(Object.fromEntries(Object.entries(STORY_QS).map(([k, v]) => [k, Object.keys(v).join()]))).toEqual({ umbrella: '1', bus: '2', cake: '3,4', train: '5', mama: '5' })
  })

  it('катушки: фраза есть, ловушки — из материала и не слова ответа, «не надо было» помечено', async () => {
    const { REELS } = await import('./cues')
    const { DAYS } = await import('./reels')
    const { DATA } = await import('./data')
    for (const [k, r] of Object.entries(REELS)) {
      const w = DATA.WORDS[r.key], ans = w.ka.split(' ')
      expect(DAYS[r.day], k).toBeTruthy()
      expect(!!r.neg, k).toBe(ans.includes('არ'))
      const traps = Object.values(r.traps).flat()
      expect(traps.length, k).toBeGreaterThan(0)
      for (const t of traps) { expect(ans.includes(t), `${k}: ${t}`).toBe(false); expect(words.has(t), t).toBe(true) }
      // главное правило: взять, сказать, позвонить — «кому» с хвостиком; пойти, прийти, быть — «кто» без него
      const name = ans[0]
      if (/^(ნინო|კატა|ბომბორა)/.test(name)) expect(name.endsWith('ს'), w.ka).toBe(!/(წასულიყო|მოსულიყო)$/.test(w.ka))
    }
  })

  it('перрон: пары «надо / надо было» и ходы «кому» сходятся с фразами', async () => {
    const { HAULS, WHO_TURNS } = await import('./cues')
    const { THINGS } = await import('./art')
    const { DATA } = await import('./data')
    for (const [k, h] of Object.entries(HAULS)) {
      expect(DATA.WORDS[h.now].ka.split(' ').pop(), k).toBe(h.nowW)
      expect(DATA.WORDS[h.was].ka.split(' ').pop(), k).toBe(h.wasW)
      expect(DATA.WORDS[h.now].ka.replace(h.nowW, h.wasW), k).toBe(DATA.WORDS[h.was].ka)
      expect(THINGS[h.thing], k).toBeTruthy()
    }
    for (const [k, t] of Object.entries(WHO_TURNS)) {
      const ans = DATA.WORDS[t.key].ka.split(' ')
      expect(t.tiles.filter((x) => x === ans[t.gap]), k).toHaveLength(1)
      expect(new Set(t.tiles).size, k).toBe(t.tiles.length)
      for (const x of t.tiles) expect(words.has(x), x).toBe(true)
      expect(THINGS[t.thing], k).toBeTruthy()
    }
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

  it('разбор: вчера — «надо было»; кому — с хвостиком, кто идёт — без', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'it-test', words: {} })
    const txt = (s: string) => kit.review(s, WRITES.day.rules).map((c) => c.innerHTML).join(' ')
    expect(txt('ბილეთი გუშინ უნდა ვიყიდო')).toMatch(/<ins>მეყიდა/)
    expect(txt('დღეს ბილეთი უნდა ვიყიდო')).not.toMatch(/<ins>/)
    expect(txt('ნინო უნდა დაერეკა')).toMatch(/<ins>ნინოს/)
    expect(txt('ნინოს ადრე უნდა მოსულიყო')).toMatch(/<ins>ნინო</)
    expect(txt('ნინო ადრე უნდა მოსულიყო')).not.toMatch(/<ins>/)
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена; условие вопроса видно сразу', async () => {
    const { TALK_QS, TALK_RULES, askQ } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const review = createKit({ module: 'ms-talk', words: {} }).review
    expect(TALK_QS).toHaveLength(6)
    expect(checkTalk(review, TALK_RULES, TALK_QS)).toEqual([])
    for (const q of TALK_QS) { const t = askQ(q); expect(t.q, q.ru).not.toMatch(/[()]/); expect(!!t.note, q.ru).toBe(q.ru.includes('(')) }
  })
})
