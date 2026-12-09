import { describe, expect, it } from 'vitest'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { existsSync, statSync } from 'node:fs'
// @ts-ignore
import { resolve } from 'node:path'
import { ALPHABET_LETTERS, EXAM_PARTS, EXAM_PLAN, EXAM_TASKS, POOL_SIZES, TALK_RULES, allTasksOf, buildExam, isRight, lookalikes, numWord, scoreByPart, seeded, toReview, type BuildTask, type ExamTask, type TaskKind } from './pool'
import { LESSON_WORDS } from '../alphabet/games/data'
import { PHRASES, COUNTRIES, CITIES, ALIVE, THINGS } from '../intro/story'
import { MY_DAY_DATA } from '../myday/engine'

// Проверка пула экзамена «Рубеж A1»: каждое задание каждого вида, на нескольких раскладах.
// У задания ровно один верный ответ, варианты не повторяются, записи лежат на диске, грузинский — из данных модулей.

const KINDS = Object.keys(POOL_SIZES) as TaskKind[]
const SEEDS = [1, 2, 3, 7, 11, 42, 2026]
// @ts-ignore
const audioFile = (url: string) => resolve(__dirname, '../../public', url.replace(/^\//, ''))
const everyTask = (): ExamTask[] => SEEDS.flatMap((seed) => KINDS.flatMap((k) => allTasksOf(k, seeded(seed))))

/** Всё грузинское, что есть в данных модулей: слова, фразы, формы, плитки. */
const GEO = /[Ⴀ-ჿ]/
const day = MY_DAY_DATA as any
const KNOWN = new Set<string>([
  ...LESSON_WORDS.flat().map(([geo]) => geo),
  ...Object.values(PHRASES).map((p) => p.geo),
  ...COUNTRIES.flatMap((c) => [c.base, c.from]), ...CITIES.flatMap((c) => [c.base, c.in]),
  ...[...ALIVE, ...THINGS].map((w) => w.geo),
  ...Object.values(day.ACT).flatMap((a: any) => [a.ka, a.she]),
  ...day.PHRASES.flatMap((p: any) => p.tiles.map((t: string[]) => t[0])),
  ...day.FQ.flatMap((q: any) => [q.ka, ...q.words]),
  ...Array.from({ length: 99 }, (_, i) => numWord(i + 1)),
])

describe('пул экзамена «Рубеж A1»', () => {
  it('попытка — 30 заданий: пять частей по порядку, состав как в плане', () => {
    expect(EXAM_TASKS).toBe(30)
    for (const seed of SEEDS) {
      const exam = buildExam(seeded(seed))
      expect(exam).toHaveLength(30)
      expect(exam.map((t) => t.part).filter((p, i, a) => p !== a[i - 1])).toEqual(EXAM_PARTS.map((p) => p.id))
      for (const part of EXAM_PLAN) for (const [kind, count] of part.kinds) expect(exam.filter((t) => t.kind === kind), kind).toHaveLength(count)
      expect(new Set(exam.map((t) => t.id)).size, 'задания в попытке не повторяются').toBe(30)
    }
  })

  it('пересдача отличается: две попытки подряд — разные задания', () => {
    const a = buildExam(seeded(1)).map((t) => t.id), b = buildExam(seeded(2)).map((t) => t.id)
    expect(a.filter((id) => b.includes(id)).length).toBeLessThan(15)
  })

  it('пулы не пустые и больше, чем берёт одна попытка', () => {
    console.log('Пулы экзамена:', JSON.stringify(POOL_SIZES))
    for (const part of EXAM_PLAN) for (const [kind, count] of part.kinds) expect(POOL_SIZES[kind], kind).toBeGreaterThan(count)
  })

  it('выбор: четыре разных варианта и ровно один верный', () => {
    for (const t of everyTask()) {
      if (t.type !== 'choice') continue
      expect(t.options, t.id).toHaveLength(4)
      expect(new Set(t.options.map((o) => o.text)).size, `${t.id}: варианты повторяются — ${t.options.map((o) => o.text).join(' / ')}`).toBe(4)
      expect(t.options.filter((_, i) => isRight(t, i)), t.id).toHaveLength(1)
      expect(t.answer, t.id).toBeGreaterThanOrEqual(0)
    }
  })

  it('выбор по смыслу: ни одна ловушка не значит то же, что верный ответ', () => {
    const ruOf = new Map<string, Set<string>>()
    const add = (geo: string, ru: string) => ruOf.set(geo, (ruOf.get(geo) ?? new Set()).add(ru))
    LESSON_WORDS.flat().forEach(([geo, ru]) => add(geo, ru))
    Object.values(PHRASES).forEach((p) => add(p.geo, p.ru))
    for (const t of everyTask()) {
      if (t.type !== 'choice') continue
      const right = t.options[t.answer]
      for (const o of t.options) {
        if (o === right) continue
        // ловушка-слово с тем же переводом, что у верного слова, была бы вторым верным ответом
        if (o.geo && right.geo) for (const ru of ruOf.get(o.text) ?? []) expect(ruOf.get(right.text)?.has(ru) ?? false, `${t.id}: ${o.text} = ${right.text}`).toBe(false)
      }
    }
  })

  it('набор слова: ответ однозначен по транскрипции и набирается с грузинской клавиатуры', () => {
    for (const t of everyTask()) {
      if (t.type !== 'type') continue
      expect(t.answer, t.id).toMatch(/^[ა-ჰ]{4,8}$/)
      expect(t.answer, t.id).not.toMatch(/[ჰძჯ]/)
      expect(isRight(t, t.answer)).toBe(true)
      expect(isRight(t, ` ${t.answer} `)).toBe(true)
      expect(isRight(t, t.answer.slice(0, -1))).toBe(false)
    }
  })

  it('цена цифрами: ответ — число 11–99', () => {
    for (const t of everyTask()) {
      if (t.type !== 'digits') continue
      expect(Number(t.answer)).toBeGreaterThanOrEqual(11)
      expect(Number(t.answer)).toBeLessThanOrEqual(99)
      expect(isRight(t, t.answer)).toBe(true)
      expect(isRight(t, String(Number(t.answer) + 10))).toBe(false)
    }
  })

  it('плитки: каждый засчитываемый ответ собирается из плиток, плитки не повторяются, есть лишние', () => {
    for (const t of everyTask()) {
      if (t.type !== 'build') continue
      expect(new Set(t.tiles).size, `${t.id}: плитки повторяются`).toBe(t.tiles.length)
      expect(t.answers.length, t.id).toBeGreaterThan(0)
      const used = new Set(t.answers.flat())
      for (const a of t.answers) {
        expect(new Set(a).size, `${t.id}: слово дважды в ответе`).toBe(a.length)
        for (const w of a) expect(t.tiles, `${t.id}: нет плитки ${w}`).toContain(w)
        expect(isRight(t, a)).toBe(true)
      }
      expect(t.tiles.some((w) => !used.has(w)), `${t.id}: нет ни одной ловушки`).toBe(true)
      expect(isRight(t, []), t.id).toBe(false)
      expect(isRight(t, t.tiles), `${t.id}: все плитки подряд — не ответ`).toBe(false)
    }
  })

  it('«Мой день»: ловушка вместо нужного слова — ошибка', () => {
    for (const t of allTasksOf('day-build', seeded(5)) as BuildTask[]) {
      const need = t.answers[0]
      const traps = t.tiles.filter((w) => !need.includes(w))
      for (const trap of traps) for (let i = 0; i < need.length; i++) {
        expect(isRight(t, need.map((w, j) => (j === i ? trap : w))), `${t.id}: ${trap} вместо ${need[i]}`).toBe(false)
      }
    }
  })

  it('«Разговор с Нино»: правила зачёта написаны только словами с плиток вопроса; формы «она», без -ს и с лишним -ი не засчитываются', () => {
    const he = Object.keys(day.HE), bare = Object.keys(day.THING)
    for (const q of day.FQ) {
      const rule = TALK_RULES[q.audio]
      expect(rule, `нет правила для ${q.audio}`).toBeTruthy()
      const words = new Set([...rule.sets.flat(), ...(rule.fixed ?? []).flat()])
      for (const w of words) expect(q.words, `${q.audio}: слова ${w} нет на плитках вопроса`).toContain(w)
      for (const w of rule.drop ?? []) expect(q.words).toContain(w)
      for (const w of words) expect(he, `${q.audio}: форма «она» ${w} в зачёте`).not.toContain(w)
      // слово без -ს годится только после «люблю»
      if (q.audio !== 'f8') for (const w of words) expect(bare, `${q.audio}: ${w} без -ს в зачёте`).not.toContain(w)
      // час с лишним -ი (შვიდი საათზე) — ловушка
      for (const w of words) expect(Object.values(day.HOURS).some(([full, short]: any) => full !== short && w.startsWith(`${full} `)), `${q.audio}: ${w}`).toBe(false)
    }
    expect(POOL_SIZES.talk).toBe(day.FQ.length)
  })

  it('записи заданий лежат в public/audio и не пустые', () => {
    const urls = new Set(everyTask().map((t) => t.audio).filter((u): u is string => !!u))
    expect(urls.size).toBeGreaterThan(150)
    for (const url of urls) {
      expect(existsSync(audioFile(url)), `нет записи ${url}`).toBe(true)
      expect(statSync(audioFile(url)).size, url).toBeGreaterThan(1000)
    }
    // задания «на слух» без записи не бывает
    for (const t of everyTask()) if (['read-ear', 'meet-ear', 'num-ear', 'num-price', 'talk'].includes(t.kind)) expect(t.audio, t.id).toBeTruthy()
  })

  it('грузинский текст заданий — только из данных модулей', () => {
    const seen = (text: string, id: string) => {
      if (!GEO.test(text)) return
      // фраза с пропуском и составные фразы («у меня есть …», «я из …») проверяются по словам
      const whole = text.replace(' ___', '')
      if (KNOWN.has(whole)) return
      const known = [...KNOWN].flatMap((k) => k.split(/\s+/)).map((w) => w.replace(/[.,!?…]/g, ''))
      for (const w of whole.split(/\s+/)) expect(known, `${id}: слова «${w}» нет в данных модулей (${text})`).toContain(w.replace(/[.,!?…«»]/g, ''))
    }
    for (const t of everyTask()) {
      seen(t.right.text, t.id)
      if (t.type === 'choice') { t.options.forEach((o) => seen(o.text, t.id)); if (t.stem) seen(t.stem.text, t.id) }
      if (t.type === 'type') seen(t.answer, t.id)
      if (t.type === 'build') { t.tiles.forEach((w) => seen(w, t.id)); if (t.ask) seen(t.ask.geo, t.id) }
    }
  })

  it('числа: слово каждого числа своё, похожие числа — три разных и не само число', () => {
    expect(new Set(Array.from({ length: 99 }, (_, i) => numWord(i + 1))).size).toBe(99)
    for (let n = 11; n <= 99; n++) {
      const l = lookalikes(n, seeded(n))
      expect(new Set(l).size, String(n)).toBe(3)
      expect(l).not.toContain(n)
    }
  })

  it('в алфавите 33 буквы — столько и обещает карточка «Что я умею»', () => {
    expect(ALPHABET_LETTERS).toBe(33)
  })

  it('счёт по частям и что повторить', () => {
    const exam = buildExam(seeded(3))
    // ошибки: две в «Числах», одна в «Разговоре»; до конца дошли
    const results = exam.map((_, i) => ![13, 14, 29].includes(i))
    const score = scoreByPart(exam, results)
    expect(score.map((s) => s.total)).toEqual([6, 7, 6, 6, 5])
    expect(score.reduce((n, s) => n + s.total - s.correct, 0)).toBe(3)
    expect(toReview(score).map((p) => p.moduleId)).toEqual(['numbers', 'my-day'])

    // попытка оборвалась на третьей части: дальше — «не дошли»
    const cut = scoreByPart(exam, exam.map((t, i) => (i < 15 ? i % 3 !== 0 : undefined)))
    expect(cut.map((s) => s.total)).toEqual([6, 7, 2, 0, 0])
    // «Мой день» и «Разговор» ведут в один модуль — в списке он один раз
    expect(toReview([{ id: 'day', correct: 4, total: 6 }, { id: 'talk', correct: 4, total: 5 }] as any).map((p) => p.moduleId)).toEqual(['my-day'])
  })
})
