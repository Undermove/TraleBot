// Проверки модуля «Сделано, закрыто»: план уроков, копилка, записи, истории, «Пишу сам», обе игры и главное — весь
// грузинский взят из таблицы материала (раздел 2.10 плана B2, шаг 2; снимок — material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkTalk, checkWriteOpts } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./real-signs.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/*/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/real-signs/*'))
const KA = /[ა-ჿ]+/g
const rows = (material as { rows: { ka: string; status: string }[] }).rows
const words = new Set(rows.flatMap((r) => r.ka.match(KA) ?? []))
// хвосты «сделано» в мультиках; ბ — буква в кружке Бомборы
const PARTS = ['ა', 'ულია', 'ილია', 'ბ']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()
const known = new Set(rows.map((r) => norm(r.ka)))
const BAN = ['დაჭრილია', 'გახეხილია', 'დაკარგულია']

describe('real-signs', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows.map((x) => x.ka), hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS.reduce((a, b) => a + b)).toBe(35)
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
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(12)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w) || BAN.includes(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('«Дела в городе»: улица всегда проходима, у каждого дела есть двойник, два «закрыто» не стоят рядом', async () => {
    const { makeStreet, solve, isOpen, swapSigns, nextDoor } = await import('./street')
    const { DOORS, lineOf, DATA } = await import('./data')
    const { GAGS } = await import('./gags')
    for (const d of DOORS) { expect(lineOf(d.key), d.key).toBeTruthy(); if (!d.open) expect(GAGS[d.gag!], d.key).toBeTruthy(); expect(DATA.AUDIO[d.key], d.key).toBeTruthy() }
    const sets = [
      { errands: 2, doors: 4, level: 1 }, { errands: 2, doors: 5, level: 2, clock: 'break' as const, must: ['s_break', 'dayoff'] }, { errands: 3, doors: 5, level: 3, must: ['repair', 'soon', 'broken'] },
      { errands: 3, doors: 6, level: 5 }, { errands: 3, doors: 5, level: 7 }, { errands: 4, doors: 6, level: 12, clock: 'evening' as const }, { errands: 4, doors: 6, level: 14, clock: 'break' as const }, { errands: 2, doors: 4, level: 14 },
    ]
    for (const o of sets) for (let i = 0; i < 150; i++) {
      const st = makeStreet({ slack: 1, ...o }), at = JSON.stringify(o)
      expect(st.doors, at).toHaveLength(o.doors); expect(st.needs, at).toHaveLength(o.errands)
      expect(solve(st.doors, st.needs, st.start), at).toHaveLength(o.errands)
      expect(new Set(st.doors.map((d) => d.sign.key)).size, at).toBe(o.doors)
      const fam = new Set(st.doors.map((d) => d.sign.fam).filter(Boolean)); expect(fam.size, at).toBeLessThanOrEqual(1)
      // лишних получасов меньше, чем закрытых дверей: наугад всё не обойти
      expect(st.doors.filter((d) => !isOpen(d, st.start)).length + 1, at).toBeGreaterThan((st.end - st.start) * 2 - o.errands)
      // после порыва ветра улица всё ещё проходима, подсказка ведёт до конца
      swapSigns(st, st.needs)
      let left = [...st.needs], t = st.start, n = 0
      while (left.length && n++ < 12) { const d = st.doors[nextDoor(st.doors, left, t)]; if (isOpen(d, t)) left = left.filter((k) => k !== d.kind); t += 0.5 }
      expect(left, at).toEqual([]); expect(t, at).toBeLessThanOrEqual(st.end)
    }
  })

  it('«Хозяин»: у каждого случая верная табличка, а ловушки ведут толпу не туда', async () => {
    const { CASES, EFFECT, lineOf } = await import('./data')
    for (const c of CASES) {
      for (const k of [...c.ok, ...c.no]) { expect(lineOf(k), k).toBeTruthy(); expect(EFFECT[k], k).toBeTruthy() }
      expect(c.ok.some((k) => c.no.includes(k)), c.id).toBe(false)
      for (const k of c.no) expect(c.oops[EFFECT[k]] || c.oops.in, `${c.id}: ${k}`).toBeTruthy()
    }
    expect(CASES.filter((c) => c.lvl <= 10).length).toBeGreaterThanOrEqual(6)
  })

  it('«Пекарня»: на каждой станции есть бирки к каждому уроку', async () => {
    const { TAGS, lineOf, DATA } = await import('./data')
    for (const t of TAGS) { expect(lineOf(t.key), t.key).toBeTruthy(); expect(DATA.AUDIO[t.key], t.key).toBeTruthy() }
    const use: [number, string[]][] = [[6, ['table', 'oven', 'pack']], [7, ['table', 'oven', 'pack', 'door']], [8, ['table', 'oven', 'pack', 'counter']], [9, ['table', 'oven', 'pack', 'counter', 'door']]]
    for (const [lvl, sts] of use) for (const st of sts) expect(TAGS.some((t) => t.st === st && t.lvl <= lvl), `${lvl} ${st}`).toBe(true)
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
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'real-signs' })).toEqual([])
    for (const byLvl of Object.values(STORY_QS)) for (const qs of Object.values(byLvl)) for (const q of qs ?? []) {
      expect(q.icons!.every(Boolean), q.ask).toBe(true)
      expect(new Set(q.icons).size, q.ask).toBe(q.icons!.length)
    }
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) { expect(checkWriteOpts(o, k)).toEqual([]); expect((o.ask as { ka: string }).ka, k).toMatch(/[ა-ჿ]/) }
    const kit = createKit({ module: 'rs-test', words: {} })
    for (const o of Object.values(WRITES)) expect(kit.review(o.rules.sample!.join('\n'), o.rules).filter((c) => c.classList.contains('fix'))).toHaveLength(0)
  })

  it('разбор: «уже» просит готовую форму, лишнее არის убираем, верное не трогаем', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'rs-test2', words: {} }), r = WRITES.ready.rules
    const txt = (s: string) => kit.review(s, r).map((c) => c.outerHTML).join(' ')
    expect(txt('პური უკვე ცხვება')).toContain('<ins>გამომცხვარია</ins>')
    expect(txt('მაღაზია დაკეტილია არის')).toContain('<s>არის</s>')
    for (const good of ['ცომი მზად არის', 'პური ცხვება', 'ხაჭაპური უკვე გამომცხვარია', 'მაღაზია დახურულია']) expect(txt(good), good).not.toMatch(/<ins>|<s>/)
  })

  it('разговор: верный ответ принят, каждая ловушка поправлена — и в своих вопросах, и в чужих; условие вопроса видно сразу', async () => {
    const { TALK_QS, TALK_RULES, askQ } = await import('./engine')
    const { SEEN } = await import('./data')
    const { createKit } = await import('../../lessonkit')
    const review = createKit({ module: 'sg-talk', words: {} }).review
    expect(TALK_QS).toHaveLength(8)
    expect(checkTalk(review, TALK_RULES, TALK_QS)).toEqual([])
    for (const q of TALK_QS) { const own = q.audio! in SEEN, t = askQ(q, own ? 'real-signs' : 'x'); expect(t.q, q.ru).not.toMatch(/[()]/); expect(!!t.note, q.ru).toBe(own || q.ru.includes('(')) }
  })
})
