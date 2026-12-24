// Проверки модуля «Новости»: план уроков, копилка, записи, истории, раунды «Радио» и «Первой полосы», «Пишу сам»
// и главное — весь грузинский взят из таблицы материала (3.10 плана B2.2, material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkTalk, checkWriteOpts } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./real-news.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/real-news/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/real-news/*'))
const KA = /[ა-ჿ]+/g
const rows = (material as { rows: { ka: string }[] }).rows.map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// хвостики, о которых говорят правила: ება — будет, ა — было, მა — кто сделал, ში — где
const PARTS = ['ება', 'ა', 'მა', 'ში']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()

describe('real-news', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
  })

  it('каждая фраза данных есть в материале целиком (или куском фразы, или это одно слово из материала)', async () => {
    const { DATA } = await import('./data')
    const known = new Set(rows.map(norm)), flat = (s: string) => ` ${s.replace(/[.,!?]/g, '')} `
    const bad = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].map((w) => norm(w.ka))
      .filter((s) => !known.has(s) && !rows.some((x) => flat(x).includes(flat(s))) && !(s.match(KA)?.length === 1 && words.has(s)))
    expect(bad).toEqual([])
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS]), bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(12)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('истории: реплики, кадры, вопросы и записи; ступени по частям', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(5)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'real-news' })).toEqual([])
    expect(Object.fromEntries(Object.entries(STORY_QS).map(([k, v]) => [k, Object.keys(v).join()]))).toEqual({ beach: '1', hills: '2', concert: '3', field: '4', evening: '5' })
  })

  it('радио: у каждой нужной новости есть «завтра», а решающее слово и вещь — на месте', async () => {
    const { RADIO, FACTS, ITEMS, OUTCOME, shelfOf } = await import('./cases')
    const { ACTS } = await import('./acts')
    const { PLACES } = await import('./places')
    const { DATA } = await import('./data')
    for (const [k, f] of Object.entries(FACTS)) {
      expect(DATA.WORDS[k].ka.split(' '), k).toContain(f.hi)
      const shelf = shelfOf(k)
      expect(shelf.filter((x) => x === f.need), k).toHaveLength(1); expect(new Set(shelf).size, k).toBe(shelf.length)
      expect(PLACES[f.place], f.place).toBeTruthy(); expect(ITEMS[f.need], k).toBeTruthy()
      for (const a of Object.values(OUTCOME[f.kind])) expect((ACTS as Record<string, unknown>)[a], a).toBeTruthy()
    }
    for (const [set, rounds] of Object.entries(RADIO)) {
      for (const r of rounds) {
        expect(new Set(r.st).size, `${set} ${r.want}`).toBe(r.st.length)
        for (const k of r.st) expect(DATA.WORDS[k], k).toBeTruthy()
        if (r.word) expect(DATA.WORDS[r.want].ka.split(' ').filter((w) => w === r.word)).toHaveLength(1); else expect(FACTS[r.want], r.want).toBeTruthy()
        // в части города «запад/восток» решает слово: вторая половина — про другую сторону
        if (r.also) expect(DATA.WORDS[r.want].ka.includes('აღმოსავლეთ')).toBe(!DATA.WORDS[r.also].ka.includes('აღმოსავლეთ'))
      }
      expect(rounds.filter((r) => r.cat).length, set).toBeLessThanOrEqual(1)
    }
  })

  it('первая полоса: у каждой новости своё фото, у выдумки есть улика, и сама она на полосу не просится', async () => {
    const { PRESS, PHOTO, LEADS, HOAXES, BUILD_TRAPS } = await import('./cases')
    const { ACTS } = await import('./acts')
    const { PLACES } = await import('./places')
    const { DATA } = await import('./data')
    for (const [set, rounds] of Object.entries(PRESS)) for (const r of rounds) {
      const all = [...r.news, ...(r.flash ? [r.flash[1]] : [])]
      expect(new Set(all.map((k) => PHOTO[k])).size, set).toBe(all.length)
      for (const k of all) { expect(PLACES[PHOTO[k]], k).toBeTruthy(); expect(k).not.toBe(r.hoax) }
      if (r.hoax) { const h = HOAXES[r.hoax]; expect(h.proof.length).toBeGreaterThan(0); expect(DATA.WORDS[r.hoax].ka.split(' '), r.hoax).toContain(h.hi); expect((ACTS as Record<string, unknown>)[h.act], h.act).toBeTruthy(); for (const p of h.proof) expect(PLACES[p.place], p.place).toBeTruthy() }
      if (r.lead) { const l = r.news.map((k) => LEADS[k]).filter(Boolean); expect(l.length, set).toBeGreaterThan(0); expect(new Set(l).size).toBe(l.length); for (const k of l) { expect(DATA.WORDS[k], k).toBeTruthy(); expect(r.news).not.toContain(k) } }
      if (r.build) { expect(r.news).toContain(r.build); for (const t of BUILD_TRAPS[r.build]) expect(DATA.WORDS[r.build].ka.split(' ')).not.toContain(t) }
    }
  })

  it('повторение: по одному раунду каждой родной механики', async () => {
    const { MECHANICS, RECALL } = await import('./mechanics')
    expect(Object.keys(MECHANICS)).toEqual(['radioLevel', 'frontPageLevel'])
    expect(Object.keys(RECALL)).toEqual(['radio', 'press'])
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
    expect(Object.entries(ART).filter(([k, v], i, all) => all.findIndex(([, x]) => x === v) !== i).map(([k]) => k)).toEqual([])
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'it-test', words: {} })
    for (const o of Object.values(WRITES)) expect(kit.review(o.rules.sample!.join('\n'), o.rules).map((c) => c.innerHTML).join(' ')).not.toMatch(/<ins>/)
  })

  it('разбор: завтра — ება, вчера — ა, кто выиграл — с хвостиком, солнце не «ожидается»', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'it-test', words: {} })
    const txt = (s: string) => kit.review(s, WRITES.issue.rules).map((c) => c.innerHTML).join(' ')
    expect(txt('ხვალ ხიდი გაიხსნა')).toMatch(/<ins>გაიხსნება/)
    expect(txt('გუშინ კონცერტი გაიმართება')).toMatch(/<ins>გაიმართა</)
    expect(txt('გუნდი მოიგო')).toMatch(/<ins>გუნდმა/)
    expect(txt('ხვალ მოსალოდნელია მზიანი ამინდი')).toMatch(/<ins>იქნება/)
    expect(txt('ხვალ ხიდი გაიხსნება')).not.toMatch(/<ins>/)
    expect(txt('გუნდი ფინალში გავიდა')).not.toMatch(/<ins>/)
  })

  it('разговор: верный ответ принят, каждая ловушка поправлена — и в своих вопросах, и в чужих; условие вопроса видно сразу', async () => {
    const { TALK_QS, TALK_RULES, askQ } = await import('./engine')
    const { DATA } = await import('./data')
    const { DATA: SIGNS } = await import('../real-signs/data')
    const { createKit } = await import('../../lessonkit')
    const review = createKit({ module: 'rn-talk', words: {} }).review
    expect(TALK_QS).toHaveLength(18)
    expect(checkTalk(review, TALK_RULES, TALK_QS)).toEqual([])
    for (const q of DATA.QUESTIONS) { const t = askQ(q); expect(t.q, q.ru).not.toMatch(/[()]/); expect(!!t.note, q.ru).toBe(q.ru.includes('(')) }
    for (const q of SIGNS.QUESTIONS) expect(askQ(q, SIGNS.id).note, q.ru).toBeTruthy()
  })
})
