// Проверки модуля «Оказывается…»: план уроков, копилка, записи, истории, дела фонарика, плёнка, «Пишу сам»
// и главное — весь грузинский взят из таблицы материала (1.11 плана B2.1, material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkTalk, checkWriteOpts } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./say-turns-out.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/say-turns-out/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/say-turns-out/*'))
const KA = /[ა-ჿ]+/g
const rows = (material as { rows: { ka: string }[] }).rows.map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// кусочки слов, которые показывают мультики: видел сам — მ, по следам — ს, ты — გ
const PARTS = ['მ', 'გ', 'ს', 'ნ']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()

describe('say-turns-out', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    // урок 12 по плану добавляет пять слов: две пары «я / ты» и вилку
    expect(r.problems.filter((p) => !/^урок 12: 5 новых единиц/.test(p))).toEqual([])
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
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'say-turns-out' })).toEqual([])
    expect(Object.fromEntries(Object.entries(STORY_QS).map(([k, v]) => [k, Object.keys(v).join()]))).toEqual({ cheese: '1', cup: '2', guest: '3,4', khach: '5', party: '5' })
  })

  it('дела фонарика: вывод складывается из слов фразы, хвостик на месте, ловушки — из материала и не слова ответа', async () => {
    const { CASES, WOWS, WHO, DID, WHAT } = await import('./cases')
    const { THINGS } = await import('./art')
    const { SPOTS } = await import('./rooms')
    const { DATA } = await import('./data')
    for (const [k, c] of Object.entries(CASES)) {
      const ans = DATA.WORDS[c.key].ka.replace(/!/g, '').split(' ')
      const who = ans.find((w) => WHO[w])!, did = ans.find((w) => DID[w])!
      expect(WHO[who]?.who, k).toBe(c.who); expect(DID[did]?.act, k).toBe(c.act)
      // главное правило: съел, принёс, купил — с хвостиком ს; пришёл, ушёл, был — без
      expect(WHO[who].form, k).toBe(DID[did].need)
      const what = ans.find((w) => WHAT[w]); if (what) expect(WHAT[what][0], k).toBe(c.thing)
      expect(THINGS[c.what.ic], k).toBeTruthy(); expect(c.alike, k).not.toBe(c.who)
      if (c.what.at) expect(SPOTS[c.room][c.what.at], k).toBeTruthy()
      expect(c.traps.length, k).toBeGreaterThanOrEqual(3)
      for (const t of c.traps) { expect(ans.includes(t), `${k}: ${t}`).toBe(false); expect(words.has(t), t).toBe(true); expect(!!(WHO[t] ?? DID[t] ?? WHAT[t]), t).toBe(true) }
    }
    for (const [k, w] of Object.entries(WOWS)) { expect(DATA.WORDS[w.key].ka, k).toContain(w.adj); for (const t of w.traps) expect(words.has(t), t).toBe(true) }
  })

  it('плёнка: «видел сам» и «по следам» — одно и то же дело в двух формах; рядом с каждым есть обманка', async () => {
    const { DEEDS, WHO, DID, OTHER_WHO } = await import('./cases')
    const { SOUND } = await import('./cameraScene')
    const { THINGS } = await import('./art')
    const { DATA } = await import('./data')
    for (const [k, d] of Object.entries(DEEDS)) {
      const words2 = (key: string) => DATA.WORDS[key].ka.replace(/!/g, '').split(' ')
      const did = words2(d.trace).map((w) => DID[w]).find(Boolean)!
      expect(did.act, k).toBe(d.act); expect(did.as === 'saw', k).toBe(false)
      if (d.saw) { const x = words2(d.saw); expect(x.map((w) => DID[w]).find(Boolean)!.as, k).toBe('saw'); expect(x.map((w) => WHO[w]).find(Boolean)!.who, k).toBe(d.who) }
      expect((SOUND as Record<string, string>)[d.act], k).toBeTruthy()
      for (const t of d.after) expect(THINGS[t], t).toBeTruthy()
      for (const t of d.traps) expect(words.has(t), t).toBe(true)
      if (d.say) expect(OTHER_WHO[d.trace], k).toHaveLength(2)
    }
  })

  it('повторение: по одному раунду каждой родной механики', async () => {
    const { MECHANICS, RECALL } = await import('./mechanics')
    expect(Object.keys(MECHANICS)).toEqual(['torchLevel', 'cameraLevel'])
    expect(Object.keys(RECALL)).toEqual(['torch', 'camera'])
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

  it('разбор: съел — с хвостиком, пришёл — без, «по следам» вместо «видел сам»', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'it-test', words: {} })
    const txt = (s: string) => kit.review(s, WRITES.night.rules).map((c) => c.innerHTML).join(' ')
    expect(txt('კატა რძე დაულევია')).toMatch(/<ins>კატას/)
    expect(txt('კატამ რძე დაულევია')).toMatch(/<ins>კატას/)
    expect(txt('ბებიას მოსულა')).toMatch(/<ins>ბებია</)
    expect(txt('კატას ყველი შეჭამა')).toMatch(/<ins>შეუჭამია/)
    expect(txt('კატამ ყველი შეჭამა')).not.toMatch(/<ins>/)
    expect(txt('ბებია მოსულა')).not.toMatch(/<ins>/)
  })

  it('разговор с Нино: верный ответ принят, каждая ловушка поправлена, у всех слов есть перевод', async () => {
    const { TALK_RULES, TALK_QS, FINE } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'it-test', words: {} })
    expect(TALK_QS).toHaveLength(11)
    expect(checkTalk(kit.review, TALK_RULES, TALK_QS, { fine: FINE })).toEqual([])
    const html = (s: string) => kit.review(s, TALK_RULES)[1]!.innerHTML
    expect(html('კატას ყველი შემიჭამია')).toMatch(/<ins>შეუჭამია/)
    expect(html('თურმე ჩასძინებია')).toMatch(/<ins>ჩამძინებია/)
    expect(html('ეს ნინოს')).toMatch(/<ins>ნინოსთვის/)
    // ответ другими словами, но верный — не трогаем
    expect(html('კატამ ყველი შეჭამა')).not.toMatch(/<ins>/)
    expect(html('დედისთვის ყვავილები ვიყიდე')).not.toMatch(/<ins>|не знаю/)
  })
})

// Первый модуль B2 включился: «Местоимения в падежах» остаются на месте, но в счёт ступени B2.1 больше не идут.
describe('say-turns-out в каталоге: «Курс» и карта', () => {
  const lessons = (n: number) => Array.from({ length: n }, (_, i) => ({ id: i + 1 }))
  const setup = async (done: Record<string, number[]>) => {
    const { computeCourse, LEVELS } = await import('../../course/levels')
    const { buildLine, stationsOf } = await import('../../coursemap/line')
    const before = LEVELS.slice(0, 3).flatMap((l) => l.steps.flatMap((s) => s.ids))
    const catalog = [...before.map((id) => ({ id, title: id, lessons: lessons(15) })), { id: 'pronoun-declension', title: 'Местоимения', lessons: lessons(6) }, { id: 'say-turns-out', title: 'Оказывается…', lessons: lessons(15) }] as never[]
    const c = computeCourse(catalog, done, { A1: '2026-12-09T10:00:00Z', A2: '2026-12-11T10:00:00Z', B1: '2026-12-21T10:00:00Z' })
    const { line, unplaced } = buildLine({ botUsername: '', miniAppEnabled: true, modules: catalog } as never, done, { passedExams: ['A1', 'A2', 'B1'] })
    return { c, step: c.levels[3].steps[0], say: stationsOf(line).filter((s) => s.program === 'say'), unplaced }
  }
  const six = [1, 2, 3, 4, 5, 6]
  it('новичок B2: ступень из 15 уроков, продолжаем «Оказывается…»', async () => {
    const { c, step, say, unplaced } = await setup({})
    expect([step.done, step.total, step.status, c.nextModuleId, c.rank?.code]).toEqual([0, 15, 'now', 'say-turns-out', 'B1'])
    expect(step.modules.map((m) => [m.module.id, m.counted])).toEqual([['say-turns-out', true], ['pronoun-declension', false]])
    expect(say.map((s) => [s.state, s.total, s.done])).toEqual([['open', 15, 0]])
    expect(unplaced).toEqual([])
  })
  it('прежний модуль пройден: уроки остались пройденными, но ступень ждёт новых', async () => {
    const { c, step, say } = await setup({ 'pronoun-declension': six })
    expect([step.done, step.total, step.status, c.nextModuleId]).toEqual([0, 15, 'now', 'say-turns-out'])
    expect(step.modules[1]).toMatchObject({ done: 6, total: 6, counted: false })
    // на карте у станции со своими уроками старых тем нет — решение владельца 11.12
    expect(say.flatMap((s) => s.exits)).toEqual([])
    expect(say.map((s) => s.done)).toEqual([0])
  })
  it('пройдены все 15 — ступень B2.1 закрыта', async () => {
    const { c, step } = await setup({ 'say-turns-out': lessons(15).map((l) => l.id) })
    expect([step.done, step.status, c.rank?.code]).toEqual([15, 'done', 'B2.1'])
  })
})
