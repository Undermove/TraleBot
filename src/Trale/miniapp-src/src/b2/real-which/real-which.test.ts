// Проверки модуля «Который»: план уроков, копилка, записи, истории, «Пишу сам», раунды обеих игр и главное — весь
// грузинский взят из таблицы материала (раздел 1.10 плана B2, шаг 2; снимок — material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkTalk, checkWriteOpts } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./real-which.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/*/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/real-which/*'))
const KA = /[ა-ჿ]+/g
const rows = (material as { rows: { ka: string; status: string }[] }).rows
const words = new Set(rows.flatMap((r) => r.ka.match(KA) ?? []))
// кусочки слов в мультиках и подсказках: ი → სა → მა, хвосты შიც и ზეც, буква ც; ვინც и ვისაც только принимаем от ученика
const PARTS = ['ი', 'ს', 'სა', 'მა', 'მ', 'ც', 'შიც', 'ზეც', 'რომელ', 'ელ', 'ლებ', 'ძაღლ', 'იც', 'საც', 'ვინც', 'ვისაც', 'სახელი',
  // начала слов «человек» в разборе письма
  'კაც', 'ქალ', 'ბიჭ', 'გოგ', 'ბაბუ', 'მეგობარ', 'მეზობ']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()
const known = new Set(rows.map((r) => norm(r.ka)))

describe('real-which', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows.map((x) => x.ka), hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS.every((a) => a <= 4)).toBe(true)
    expect(ADDS.reduce((a, b) => a + b)).toBe(32)
  })

  it('каждая фраза данных и историй есть в материале целиком', async () => {
    const { DATA } = await import('./data')
    const { STORIES } = await import('./stories')
    const all = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].map((w) => w.ka)
    expect([...all, ...STORIES.flatMap((s) => s.lines.map((l) => l.ka))].map(norm).filter((s) => !known.has(s))).toEqual([])
    expect(rows.every((r) => /^✔/.test(r.status))).toBe(true)
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS]), bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(10)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('«Угадай»: 36 улик на месте, у каждого раунда один хозяин, пары «кто + признак» только из материала', async () => {
    const { DATA, CAN, TRAITS, KIND_KA } = await import('./data')
    const { makeRound, fits, allPeople } = await import('./lineup')
    const { ALL_TRAITS } = await import('./mechanics')
    let n = 0
    for (const [k, g] of Object.entries(CAN)) for (const t of Object.values(g).flat()) {
      n++
      const w = DATA.WORDS[`${k}_${t}`]
      expect(w?.ka, `${k}_${t}`).toBe(`${KIND_KA[k as keyof typeof KIND_KA]}, ${TRAITS[t].form} ${TRAITS[t].ka}.`)
    }
    expect(n).toBe(36)
    expect(allPeople(ALL_TRAITS).length).toBeGreaterThan(30)
    const T3 = ['laugh', 'sing', 'draw', 'dance', 'news', 'coffee', 'sit', 'stand'], T6 = [...T3, 'hat', 'dress'], T7 = [...T6, 'dog', 'cat', 'hair', 'glass']
    const T9 = [...T7, 'sleep', 'umb', 'book', 'flow'], T11 = [...T9, 'door', 'key', 'found', 'win']
    const sets: Record<string, unknown>[] = [
      { windows: 4, known: T3.slice(0, 4), ask: ['laugh', 'sing'] }, { windows: 6, known: T3.slice(0, 4) }, { windows: 9, known: T3 }, { windows: 9, known: T3, nots: 2 },
      { windows: 6, known: T6, clues: 2 }, { windows: 6, known: T6, clues: 2, first: 'has' }, { windows: 9, known: T7, pick: true }, { windows: 9, known: T7, clues: 2 }, { windows: 12, known: T9, pick: true },
      { windows: 9, known: T9, reverse: true }, { windows: 9, known: T11, clues: 2 }, { windows: 12, known: ALL_TRAITS, pick: true }, { windows: 12, known: ALL_TRAITS, reverse: true }, { windows: 9, known: ALL_TRAITS, clues: 2 },
    ]
    for (const o of sets) for (let i = 0; i < 25; i++) {
      const r = makeRound({ rounds: 1, ...o })!, at = JSON.stringify(o)
      expect(r, at).toBeTruthy()
      expect(r.house, at).toHaveLength(o.windows as number)
      expect(new Set(r.house.map((p: any) => [p.kind, p.do, p.has, p.did].join())).size, at).toBe(o.windows)
      if (o.reverse) continue
      const step = r.clues.map((c: any) => (open: any[]) => open.filter((p) => (c.not ? !fits(p, c) : fits(p, c))))
      const left = step.reduce((op: any[], f: any) => f(op), r.house)
      expect(left, at).toHaveLength(1)
      expect(left[0], at).toBe(r.house[r.target])
      // первая улика никогда не сужает «в ноль»: закрывать есть кого
      expect(step[0](r.house).length, at).toBeLessThan(r.house.length)
      if (o.clues === 2) expect(r.clues.length, at).toBeGreaterThanOrEqual(1)
      if (o.pick) expect(r.clues.length, at).toBeGreaterThanOrEqual(2)
    }
  })

  it('«Гармошка»: у каждой фразы запись и сцена, куски складываются ровно в неё', async () => {
    const { DATA, PLACES, SWAPS, FORMS, BUILDS } = await import('./data')
    const { SCENES, swapScene } = await import('./folds')
    const { blankTail } = await import('./accordion')
    const kaOf = (k: string) => norm((DATA.PHRASES[k] ?? DATA.WORDS[k]).ka)
    for (const t of PLACES) for (const e of t.ends) {
      const end = e.at === t.base.length - 1
      expect(`${t.base.slice(0, e.at + 1).join(' ')}, ${t.fold}${end ? '' : ', ' + t.base.slice(e.at + 1).join(' ')}`).toBe(kaOf(e.key))
      expect(SCENES[e.scene]).toBeTruthy()
    }
    for (const t of SWAPS) expect(`${t.head}, ${t.fold}, ${t.tail}`).toBe(kaOf(t.key))
    for (const t of FORMS) for (const f of t.forms) { expect(`${t.head}, ${f.form} ${f.tail}`).toBe(kaOf(f.key)); expect(SCENES[f.scene], f.scene).toBeTruthy() }
    for (const t of BUILDS) { expect(`${t.head}, ${t.pieces.join(' ')}${t.tail ? ', ' + t.tail : ''}`).toBe(kaOf(t.key)); expect(t.pieces).not.toContain(t.trap); expect(SCENES[t.scene]).toBeTruthy() }
    expect(blankTail(['ძაღლს ელოდება', 'ძაღლი ელოდება'])).toBe('ძაღლ_ ელოდება')
    expect(blankTail(['იცინის', 'ქუდი ახურავს'])).toBe('…')
    // девять сцен «вещь × складка» в тройке — все разные
    for (const [set, ids] of [['things', ['book', 'umb', 'coffee', 'cake']], ['places', ['house', 'chair', 'cafe', 'city']], ['people', ['lady', 'opener', 'chair']]] as const) {
      const all = ids.flatMap((h) => ids.map((f) => swapScene(set, h, f)))
      expect(new Set(all).size).toBe(all.length)
    }
  })

  it('картинки: у каждого слова своя, без повторов', async () => {
    const { DATA } = await import('./data')
    const { ART } = await import('./art')
    for (const w of Object.values(DATA.WORDS)) expect(ART[String(w.ic)], String(w.ic)).toBeTruthy()
    expect(new Set(Object.values(ART)).size).toBe(Object.keys(ART).length)
  })

  it('истории: реплики, кадры, вопросы и записи', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(5)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'real-which' })).toEqual([])
    for (const byLvl of Object.values(STORY_QS)) for (const qs of Object.values(byLvl)) for (const q of qs ?? []) {
      expect(q.icons!.every(Boolean), q.ask).toBe(true)
      expect(new Set(q.icons).size, q.ask).toBe(q.icons!.length)
    }
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'rw-test', words: {} })
    for (const o of Object.values(WRITES)) expect(kit.review(o.rules.sample!.join('\n'), o.rules).filter((c) => c.classList.contains('fix'))).toHaveLength(0)
  })

  it('разбор: რომელსაც у «на нём», რომელმაც у «сделал»; რომლის без ც и ვინც — не ошибки', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'rw-test2', words: {} }), r = WRITES.party.rules
    const txt = (s: string) => kit.review(s, r).map((c) => c.outerHTML).join(' ')
    expect(txt('ეს ის კაცია რომელიც ქუდი ახურავს')).toContain('<ins>რომელსაც</ins>')
    expect(txt('ეს ის ქალია რომელიც ყვავილები იყიდა')).toContain('<ins>რომელმაც</ins>')
    expect(txt('ეს ის ბიჭია რომელსაც ქოლგა იპოვა')).toContain('<ins>რომელმაც</ins>')
    for (const good of ['ეს ის ბიჭია რომლის სახელი არ ვიცი', 'ეს ის ბიჭია რომლის სახელიც არ ვიცი', 'ეს ის კაცია ვინც იცინის', 'წიგნი რომელიც გუშინ ვიყიდე საინტერესოა', 'მეგობარი რომელსაც ველოდები იგვიანებს']) expect(txt(good), good).not.toContain('<ins>')
  })

  it('разговор: верный ответ принят, каждая ловушка поправлена — и в своих вопросах, и в чужих; условие вопроса видно сразу', async () => {
    const { FINE, TALK_QS, TALK_RULES, askQ } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const review = createKit({ module: 'rw-talk', words: {} }).review
    expect(TALK_QS).toHaveLength(8)
    expect(checkTalk(review, TALK_RULES, TALK_QS, { fine: FINE })).toEqual([])
    for (const q of TALK_QS) { const t = askQ(q, 'real-which'); expect(t.q, q.ru).not.toMatch(/[()]/); expect(!!t.note, q.ru).toBe(q.ru.includes('(')) }
  })
})
