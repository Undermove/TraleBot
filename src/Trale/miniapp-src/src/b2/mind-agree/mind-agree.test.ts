// Проверки модуля «Согласен, но…»: план уроков, копилка, записи, истории, «Пишу сам», раунды двух игр и главное — весь
// грузинский взят из таблицы материала (step-3, раздел 1.11; снимок — material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkTalk, checkWriteOpts } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./mind-agree.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/*/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/mind-agree/*'))
const KA = /[ა-ჿ]+/g
const rows = (material as { rows: { ka: string; status: string }[] }).rows
const text = rows.map((r) => r.ka)
const words = new Set(text.flatMap((r) => r.match(KA) ?? []))
const bare = (s: string) => s.replace(/[.!?,]+$/g, '').trim()
const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const kit = { shuffle, deck: <T,>(p: T[]) => { let b: T[] = []; return () => { if (!b.length) b = shuffle(p); return b.shift()! } } }
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]

describe('mind-agree', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: text, hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
  }, 30_000)

  it('каждая фраза данных и историй — строка таблицы или её целый кусок', async () => {
    const { DATA } = await import('./data')
    const { STORIES } = await import('./stories')
    const all = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES), ...STORIES.flatMap((s) => s.lines)].map((w) => w.ka)
    expect(all.filter((s) => !text.some((r) => ` ${r.replace(/[,.!?]/g, ' $& ')} `.replace(/\s+/g, ' ').includes(` ${bare(s).replace(/[,.!?]/g, ' $& ')} `.replace(/\s+/g, ' '))))).toEqual([])
    expect(rows.every((r) => ['✔', '✔¹', '✔п'].includes(r.status))).toBe(true)
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(7)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!words.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('канат: ровно один верный ход среди плиток, плитки разные, поворот не предсказать', async () => {
    const { ropeRounds, giveTiles, pullTiles } = await import('./mechanics')
    for (const mode of ['one', 'pair', 'ear', 'double'] as const) for (const twist of [false, true]) for (let k = 0; k < 40; k++) {
      for (const r of ropeRounds(kit, { rounds: 4, mode, twist })) {
        const g = giveTiles(r, { mode, twist }, pick)
        expect(g.filter((t) => t.kind === 'ok')).toHaveLength(1)
        expect(new Set(g.map((t) => t.k)).size).toBe(g.length)
        expect(g.length).toBe(mode === 'one' ? 2 : 3)
        // стрелка на плитке не выдаёт ответ: рядом с верной уступкой всегда лежит другая уступка
        if (!r.twist) expect(g.filter((t) => t.side === 'give').length).toBeGreaterThanOrEqual(2)
        // в уровнях с поворотом «полностью согласен» лежит в каждом раунде или в нём верно
        if (twist && !r.twist) expect(g.some((t) => t.k === 'srul_getankhmebi' && t.kind === 'hug')).toBe(true)
        if (r.twist) continue
        const p = pullTiles(r, pick)
        expect(p.filter((t) => t.kind === 'ok')).toHaveLength(mode === 'double' ? 2 : 1)
        expect(new Set(p.map((t) => t.k)).size).toBe(p.length)
        expect(p.length).toBe(mode === 'one' ? 2 : 3)
      }
    }
  })

  it('чайник: верное деление одно, стоит на разных местах, похвала тоже бывает к месту', async () => {
    const { coolRounds } = await import('./mechanics')
    const at = [0, 0, 0]; let sweet = 0
    for (let k = 0; k < 60; k++) {
      const list = coolRounds(kit, { rounds: 4, mode: 'three' })
      expect(list.some((r) => r.ask!.right === 'sweet')).toBe(true)
      for (const r of list) {
        const i = r.stops.findIndex((s) => s.out === 'ok'); at[i]++
        expect(r.stops.filter((s) => s.out === 'ok')).toHaveLength(1)
        expect(new Set(r.stops.map((s) => s.k)).size).toBe(3)
        if (r.ask!.right === 'sweet') sweet++
      }
      for (const r of coolRounds(kit, { rounds: 4, mode: 'join' })) expect(r.ask!.join).toBeTruthy()
      for (const r of coolRounds(kit, { rounds: 4, mode: 'party', soften: true })) expect(r.stops).toHaveLength(3)
    }
    expect(Math.min(...at)).toBeGreaterThan(40)
    expect(sweet).toBeGreaterThanOrEqual(60)
  })

  it('картинки: есть у каждого слова, у слов разные', async () => {
    const { DATA, TOPICS, ASKS } = await import('./data')
    const { ART } = await import('./art')
    const ics = Object.values(DATA.WORDS).map((w) => String(w.ic))
    for (const k of [...ics, ...TOPICS.map((t) => t.pic), ...ASKS.flatMap((a) => [a.pic, a.flood])]) expect(ART[k], k).toBeTruthy()
    expect(ics.filter((k, i) => ics.indexOf(k) !== i)).toEqual(['bulb'].filter((k) => ics.filter((x) => x === k).length > 1))
  })

  it('истории: реплики, кадры, вопросы и записи', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(5)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'mind-agree' })).toEqual([])
    for (const byLvl of Object.values(STORY_QS)) for (const qs of Object.values(byLvl)) for (const q of qs ?? []) if (q.icons) {
      expect(q.icons.every(Boolean)).toBe(true)
      expect(new Set(q.icons).size).toBe(q.icons.length)
    }
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений; разбор ловит «согласился и замолчал»', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const k = createKit({ module: 'ma-test', words: {} })
    for (const [n, o] of Object.entries(WRITES)) {
      expect(checkWriteOpts(o, n)).toEqual([])
      expect(k.review(o.rules.sample!.join('\n'), o.rules).filter((c) => c.classList.contains('fix') || c.classList.contains('unk'))).toHaveLength(0)
    }
    const html = (s: string) => k.review(s, WRITES.final.rules).map((c) => c.innerHTML).join(' ')
    expect(html('მართალია ზღვა ლამაზია')).toContain('<ins>მაგრამ…</ins>')
    expect(html('კატა უფრო ჭკვიანია')).toContain('ვიდრე')
    expect(html('შენ ცდები')).toContain('Можно мягче')
    expect(html('შენ ცდები')).not.toContain('<ins>')
  })

  it('разговоры: верный ответ принят, ловушки поправлены, другой вкус — не ошибка; условие вопроса видно сразу', async () => {
    const { FINE, TALK_QS, TALK_RULES, askQ } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const review = createKit({ module: 'ma-talk', words: {} }).review
    expect(TALK_QS).toHaveLength(9)
    expect(checkTalk(review, TALK_RULES, TALK_QS, { fine: FINE })).toEqual([])
    // свой вкус — «Всё верно», а не только «не поправлено»
    for (const s of ['ჩემი აზრით მთაში უკეთესია', 'ჩემი აზრით კატა უფრო ერთგულია', 'ჩემი აზრით ძაღლი უფრო ჭკვიანია', 'ჩემი აზრით კატა უფრო ჭკვიანია', 'ყავა მირჩევნია']) expect(review(s, TALK_RULES)[1].className, s).toContain('ok')
    for (const q of TALK_QS) { const t = askQ(q); expect(t.q, q.ru).not.toMatch(/[()]/); expect(!!t.note, q.ru).toBe(q.ru.includes('(')) }
  })
})
