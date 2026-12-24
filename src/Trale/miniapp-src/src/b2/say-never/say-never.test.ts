// Проверки модуля «Ни разу не был»: план уроков, копилка, записи, истории, раунды обеих игр, «Пишу сам»
// и главное — весь грузинский взят из таблицы материала (2.11 плана B2.1, material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkWriteOpts } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./say-never.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/say-never/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/say-never/*'))
const KA = /[ა-ჿ]+/g
const rows = (material as { rows: { ka: string }[] }).rows.map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// кусочки слов, которые показывают мультики (ვ, გ, მი, გი, უ, ს, ვარ, ხარ), буква в кружке переписки (ნ)
// и второе «никогда» (en.wiktionary.org/wiki/არასოდეს) — его принимает разбор набранного текста
const PARTS = ['ვ', 'მ', 'გ', 'მი', 'გი', 'უ', 'ს', 'ნ', 'ხარ', 'ვარ', 'არასოდეს']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()

describe('say-never', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS.reduce((a, b) => a + b, 0)).toBe(35)
  })

  it('каждая фраза данных есть в материале целиком (или это одно слово из материала)', async () => {
    const { DATA } = await import('./data')
    const known = new Set(rows.map(norm))
    const bad = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].map((w) => norm(w.ka)).filter((s) => !known.has(s) && !(s.match(KA)?.length === 1 && words.has(s)))
    expect(bad).toEqual([])
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(12)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('истории: реплики, кадры, вопросы и записи; ступени по частям', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(5)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'say-never' })).toEqual([])
    expect(Object.fromEntries(Object.entries(STORY_QS).map(([k, v]) => [k, Object.keys(v).join()]))).toEqual({ khinkali: '1', where: '2', milk: '3,4', voice: '5', evening: '5' })
    for (const s of STORIES) for (const l of s.lines) expect(rows, l.ka).toContain(l.ka)
  })

  it('«Я никогда не…»: у дела есть фото и фраза, у рассказа о другом — верный хвостик', async () => {
    const { ACTS, HE, BUILD, VOICE_GUEST } = await import('./cues')
    const { THINGS } = await import('./art')
    const { DATA } = await import('./data')
    for (const [k, a] of Object.entries(ACTS)) {
      const w = DATA.WORDS[a.key]
      expect(THINGS[a.thing], k).toBeTruthy()
      expect(w.ka, k).toContain('არასდროს')
      expect(VOICE_GUEST[w.voice ?? 'nino'], `${k}: на экране говорит не тот, чей голос`).toBe(a.by)
    }
    for (const [k, b] of Object.entries(BUILD)) expect(norm(DATA.WORDS[ACTS[k].key].ka), k).toBe([b.obj, 'არასდროს', b.verb].filter(Boolean).join(' '))
    const name = { n: 'ნინო', c: 'კატა', b: 'ბომბორა' } as Record<string, string>
    for (const [k, h] of Object.entries(HE)) {
      const ka = norm(DATA.WORDS[h.key].ka), who = ka.split(' ')[0]
      expect(who.replace(/ს$/, ''), k).toBe(name[h.about])
      expect(who.endsWith('ს'), ka).toBe(!ka.endsWith('ყოფილა'))
    }
  })

  it('«Скретч-карта»: «был» — только у кладов, «ни разу / ещё не» — только у кота', async () => {
    const { PLACES, NEAR, MY_PLACES } = await import('./cues')
    const { THINGS } = await import('./art')
    const { DATA } = await import('./data')
    const no = /არასდროს|ჯერ არ|ერთხელაც არ/
    for (const [k, p] of Object.entries(PLACES)) {
      expect(THINGS[p.thing], k).toBeTruthy()
      for (const [list, dark] of [[p.yes, false], [p.no, true]] as const) for (const l of list) {
        const [q, a] = Array.isArray(l) ? l : [null, l]
        expect(DATA.WORDS[a], `${k}: ${a}`).toBeTruthy()
        // «ბევრჯერ არ…» не бывает: ищем «ещё не» отдельным словом
        expect(no.test(DATA.WORDS[a].ka.replace('ბევრჯერ', '')), `${k}: ${DATA.WORDS[a].ka}`).toBe(dark)
        // место названо вопросом или самой фразой
        expect(`${q ? DATA.WORDS[q].ka : ''} ${DATA.WORDS[a].ka}`, k).toContain(p.ka)
      }
    }
    for (const [a, b] of Object.entries(NEAR)) { expect(words.has(a)).toBe(true); expect(words.has(b), b).toBe(true) }
    for (const m of MY_PLACES) for (const s of [m.ask, ...Object.values(m.say)]) expect(DATA.WORDS[s], s).toBeTruthy()
  })

  it('картинки: у каждого слова и вопроса историй есть рисунок, у картинок модуля — разный рисунок', async () => {
    const { DATA } = await import('./data')
    const { ART } = await import('./art')
    const { BASE_ICONS } = await import('../../lessonkit/icons')
    const { STORY_QS } = await import('./stories')
    const miss = Object.entries(DATA.WORDS).filter(([, w]) => !(ART[String(w.ic)] ?? BASE_ICONS[String(w.ic)])).map(([k, w]) => `${k}: ${w.ic}`)
    for (const lv of Object.values(STORY_QS)) for (const qs of Object.values(lv)) for (const q of qs ?? []) {
      for (const ic of q.icons ?? []) if (!String(ic).startsWith('<svg')) miss.push(`вопрос «${q.ask}»: нет картинки`)
      if (q.icons) expect(new Set(q.icons).size, q.ask).toBe(q.icons.length)
    }
    expect(miss).toEqual([])
    // x_* — те же вещи без меток, для мультиков
    const own = Object.entries(ART).filter(([k]) => !k.startsWith('x_'))
    expect(own.filter(([, v], i) => own.findIndex(([, x]) => x === v) !== i).map(([k]) => k)).toEqual([])
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'it-test', words: {} })
    for (const o of Object.values(WRITES)) expect(kit.review(o.rules.sample!.join('\n'), o.rules).map((c) => c.innerHTML).join(' ')).not.toMatch(/<ins>/)
  })

  it('разбор: видел — «коту», бывал — «кот»; второе «никогда» тоже верно', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'it-test', words: {} })
    const txt = (s: string) => kit.review(s, WRITES.cat.rules).map((c) => c.innerHTML).join(' ')
    expect(txt('კატა თოვლი არასდროს უნახავს')).toMatch(/<ins>კატას/)
    expect(txt('კატას ზღვაზე არასდროს ყოფილა')).toMatch(/<ins>კატა</)
    expect(txt('კატას თოვლი არასდროს მინახავს')).toMatch(/<ins>უნახავს/)
    expect(txt('ხინკალი არასოდეს არ მიჭამია')).not.toMatch(/<ins>|<s>/)
  })

  it('разбор знает перевод каждого слова, которое сам предлагает', async () => {
    const { WRITES } = await import('./engine')
    const { DATA } = await import('./data')
    const ru = WRITES.map.rules.ru!
    const offered = [
      ...DATA.QUESTIONS.flatMap((q) => [...q.answer, ...(q.traps ?? [])]),
      ...Object.values(WRITES).flatMap((o) => [...(o.bank ?? []), ...(o.rules.verbs ?? []), ...(o.need ?? []).flatMap((n) => n.hasAny ?? []), ...(o.rules.sample ?? []).flatMap((x) => x.split(' '))]),
    ]
    expect([...new Set(offered)].filter((w) => !ru[w])).toEqual([])
  })

  it('разговор с Нино: верный ответ — «Всё верно», ловушка — поправка; слова прошлых модулей разбор знает', async () => {
    const { TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const { DATA: OWN } = await import('./data')
    const { DATA: BEFORE } = await import('../say-turns-out/data')
    const { DATA: ROAD } = await import('../../b1/before-road/data')
    const kit = createKit({ module: 'it-test', words: {} })
    const card = (w: string[]) => kit.review(w.join(' '), TALK_RULES)[1]!
    const bad: string[] = []
    for (const q of [...OWN.QUESTIONS, ...BEFORE.QUESTIONS, ...ROAD.QUESTIONS]) {
      const c = card(q.answer)
      if (!c.classList.contains('ok') || /не знаю|…/.test(c.textContent!)) bad.push(`верный: ${q.answer.join(' ')} → ${c.textContent}`)
      for (const t of q.traps ?? []) if (!TALK_RULES.ru![t]) bad.push(`нет перевода: ${t}`)
    }
    expect(bad).toEqual([])
    expect(card(['კატამ', 'ყველი', 'შეუჭამია']).innerHTML).toMatch(/<ins>კატას/)
    expect(card(['სვანეთში', 'არასდროს', 'ყოფილხარ']).innerHTML).toMatch(/<ins>ვყოფილვარ/)
    expect(card(['ბევრჯერ', 'ვნახე']).innerHTML).not.toMatch(/<ins>/)
  })
})
