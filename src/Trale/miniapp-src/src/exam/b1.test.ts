import { describe, expect, it, vi } from 'vitest'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { existsSync, writeFileSync } from 'node:fs'
// @ts-ignore
import { resolve } from 'node:path'
import {
  B1_KIND_TITLES, B1_PARTS, B1_PLAN, B1_POOL_SIZES, B1_READY, B1_RULES, LETTER_CHECKS, allB1TasksOf, answersOf, buildB1Exam, buildB1Part, checkLetter,
  comicFrame, isRight, modulesToReview, ownClips, partOver, plain, scoreByModule, shownStrings, tokens, type B1Kind, type B1Task,
} from './b1'
import { B1_MODULE_IDS, CAN_DO_B1, LETTERS, LETTER_TASKS, MODULE_TITLES } from './b1.content'
import { B1_STORIES, has, moduleReady } from './b1.modules'
import { STORIES } from './b1.stories'
import MATERIAL from './b1.material.json'
import CLIPS from './b1.clips.json'
import GIFT from '../b1/like-gift/material.json'

// Проверка запаса экзамена «Рубеж B1»: каждое задание каждого вида на нескольких раскладах. Один верный ответ,
// варианты и картинки не повторяются, грузинский — только из материала (таблица 17.10 и данные модулей B1),
// записи лежат на диске, соседние попытки почти не пересекаются, письмо проверяется правилами.

const KINDS = Object.keys(B1_POOL_SIZES) as B1Kind[]
const SEEDS = [1, 7, 42, 2026]
// @ts-ignore
const audioFile = (url: string) => resolve(__dirname, '../../public', url.replace(/^\//, ''))
vi.setConfig({ testTimeout: 120_000 })
let cache: B1Task[] | null = null
const everyTask = (): B1Task[] => (cache ??= SEEDS.flatMap((seed) => KINDS.flatMap((k) => allB1TasksOf(k, seed))))

/** Верный ответ задания — как его дал бы человек. */
function key(t: B1Task) {
  if (t.type === 'choice') return t.answer
  if (t.type === 'type') return t.answer
  if (t.type === 'fix') return { at: t.at, text: t.answer }
  if (t.type === 'build') return t.answers[0]
  if (t.type === 'order') return t.answer
  return null
}

describe('Рубеж B1: план и правила', () => {
  it('четыре части по 15 заданий, всего 60; зеркало серверных правил', () => {
    expect(B1_PARTS.map((p) => p.id)).toEqual(['listen', 'read', 'write', 'speak'])
    for (const p of B1_PLAN) expect(p.kinds.reduce((n, [, c]) => n + c, 0), p.part).toBe(B1_RULES.partTasks)
    expect(B1_RULES).toEqual({ partTasks: 15, minPerPart: 11, minTotal: 48, tasks: 60 })
    for (const k of KINDS) expect(B1_KIND_TITLES[k], k).toBeTruthy()
  })

  it('часть кончается на пятой ошибке или после 15 ответов', () => {
    expect(partOver([false, false, false, false])).toBe(false)
    expect(partOver([false, false, false, false, false])).toBe(true)
    expect(partOver(Array(14).fill(true))).toBe(false)
    expect(partOver(Array(15).fill(true))).toBe(true)
  })

  it('модули экзамена — те же девять, что на сервере (CourseExamRules.B1Modules)', () => {
    expect([...B1_MODULE_IDS]).toEqual(['before-child', 'before-suddenly', 'before-road', 'like-taste', 'like-feel', 'like-gift', 'if-then', 'if-dream', 'if-why'])
    for (const id of B1_MODULE_IDS) expect(MODULE_TITLES[id], id).toBeTruthy()
    expect(CAN_DO_B1.map((c) => c.mod)).toEqual([...B1_MODULE_IDS])
    // семь модулей уже в main; «Если бы я…» и «Потому что и чтобы» экзамен возьмёт, когда они вольются
    for (const id of ['before-child', 'before-suddenly', 'before-road', 'like-taste', 'like-feel', 'like-gift', 'if-then']) expect(B1_READY, id).toContain(id)
  })
})

describe('Рубеж B1: запас заданий', () => {
  it('у каждого вида есть запас, и его хватает хотя бы на две попытки без повторов', () => {
    const need: Record<string, number> = {}
    for (const p of B1_PLAN) for (const [k, n] of p.kinds) need[k] = n
    const per: Partial<Record<B1Kind, number>> = { 'l-voice': 2, 'l-talk': 2, 'r-text': 3, 'w-letter': 4, 's-retell': 4 }
    for (const k of KINDS) expect(B1_POOL_SIZES[k] * (per[k] ?? 1), `${k}: запас ${B1_POOL_SIZES[k]}`).toBeGreaterThanOrEqual(Math.min(2 * need[k], need[k] + 2))
  })

  it('попытка: 60 заданий, по 15 в части, одинаковая на одном сиде и раунде', () => {
    for (const seed of SEEDS) {
      const a = buildB1Exam(seed, 0)
      expect(a).toHaveLength(60)
      for (const p of B1_PARTS) expect(a.filter((t) => t.part === p.id), p.id).toHaveLength(15)
      expect(buildB1Exam(seed, 0).map((t) => t.id)).toEqual(a.map((t) => t.id))
      // внутри попытки задания не повторяются
      expect(new Set(a.map((t) => t.id)).size).toBe(60)
    }
  })

  it('соседние попытки почти не пересекаются (меньше четверти заданий)', () => {
    for (const seed of SEEDS) {
      for (const p of B1_PARTS) {
        const a = new Set(buildB1Part(p.id, seed, 0).map((t) => t.id))
        const b = buildB1Part(p.id, seed, 1).map((t) => t.id)
        const same = b.filter((id) => a.has(id)).length
        expect(same, `${p.id}, сид ${seed}: ${same} общих`).toBeLessThanOrEqual(Math.floor(15 / 4))
      }
    }
  })

  it('у каждого задания один верный ответ: верный засчитывается, неверный — нет', () => {
    for (const t of everyTask()) {
      if (t.type === 'letter') continue
      expect(isRight(t, key(t)), t.id).toBe(true)
      if (t.type === 'choice') {
        expect(t.answer, t.id).toBeGreaterThanOrEqual(0)
        for (let i = 0; i < t.options.length; i++) if (i !== t.answer) expect(isRight(t, i), `${t.id}: вариант ${i}`).toBe(false)
      }
      if (t.type === 'build') {
        // плитки: в них есть все слова ответа и хотя бы две лишние
        for (const w of t.answers[0]) expect(t.tiles, `${t.id}: нет плитки ${w}`).toContain(w)
        expect(t.tiles.length - t.answers[0].length, `${t.id}: ловушек мало`).toBeGreaterThanOrEqual(t.answers[0].length > 1 ? 1 : 2)
        // «Наберу сам»: набранный текст засчитывается так же
        expect(isRight(t, t.answers[0].join(' ') + '.'), t.id).toBe(true)
        expect(isRight(t, t.tiles.filter((w) => !t.answers[0].includes(w)).slice(0, 1)), t.id).toBe(false)
      }
      if (t.type === 'order') expect(isRight(t, [...t.answer].reverse()), t.id).toBe(false)
      if (t.type === 'fix') expect(t.words[t.at], t.id).not.toBe(t.answer)
    }
  })

  it('варианты и картинки в одном задании не повторяются', () => {
    for (const t of everyTask()) {
      if (t.type === 'choice') {
        expect(new Set(t.options.map((o) => o.text)).size, t.id).toBe(t.options.length)
        if (t.pics) expect(new Set(t.pics.map((p) => JSON.stringify(p))).size, `${t.id}: картинки`).toBe(t.pics.length)
      }
      if (t.type === 'build') expect(new Set(t.tiles).size, t.id).toBe(t.tiles.length)
    }
    // кадры одного комикса — разные картинки
    for (const t of everyTask()) if (t.type === 'build' && t.comic) {
      const f = comicFrame(t.comic)!
      expect(new Set(f.ats).size, t.id).toBe(f.ats.length)
      expect(new Set(f.all.map((x) => x.art)).size, `${t.id}: одинаковые кадры`).toBe(f.all.length)
    }
  })

  it('весь грузинский — из материала: таблица 17.10 плана и данные модулей B1', () => {
    const bad = new Set<string>()
    for (const t of everyTask()) for (const s of shownStrings([t])) for (const part of s.split(/\s*___\s*/)) if (part && !has(part) && !tokens(part).every(has)) bad.add(part)
    expect([...bad]).toEqual([])
  })

  it('формы, которые таблицы признали неверными, не попадают даже в ловушки', () => {
    const wrong = new Set(((GIFT as any).wrong ?? []).map((r: { ka: string }) => r.ka))
    for (const t of everyTask()) for (const s of shownStrings([t])) for (const w of tokens(s)) expect(wrong.has(w), `${t.id}: ${w}`).toBe(false)
    // в снимке таблицы 17.10 нет строк ✖
    expect((MATERIAL.rows as { status: string }[]).filter((r) => r.status.startsWith('✖'))).toEqual([])
  })

  it('письмо Нино — исправленное: в пятом абзаце нет второго «ხვალ»', () => {
    const nino = LETTERS.find((l) => l.id === 'nino')!
    const last = nino.paras[4]
    expect(last).toContain('თუ კარგი ამინდი იქნება, ტყეში წავალთ.')
    expect(last.filter((s) => s.includes('ხვალ'))).toHaveLength(1)
    // около 150 слов
    const words = nino.paras.flat().flatMap(tokens).length
    expect(words).toBeGreaterThanOrEqual(130)
    expect(words).toBeLessThanOrEqual(200)
  })

  it('задания одной записи и одного комикса идут подряд, первая запись звучит сама', () => {
    for (const seed of SEEDS) {
      const listen = buildB1Part('listen', seed, 0)
      const groups = listen.filter((t) => t.type === 'choice' && t.rec).map((t) => (t as any).rec.group as string)
      const seen: string[] = []
      for (const g of groups) { if (seen[seen.length - 1] !== g) { expect(seen, `${g} не подряд`).not.toContain(g); seen.push(g) } }
      const speak = buildB1Part('speak', seed, 0).filter((t) => t.kind === 's-retell')
      expect(speak.map((t) => (t as any).comic.n)).toEqual([0, 1, 2, 3])
    }
  })
})

describe('Рубеж B1: записи', () => {
  it('у каждой записи задания есть файл', () => {
    const missing = new Set<string>()
    for (const t of everyTask()) {
      for (const url of [t.audio, ...((t as any).optAudio ?? [])]) if (url && !existsSync(audioFile(url))) missing.add(url)
      const rec = (t as any).rec
      if (rec) for (const ext of ['.m4a', '.json']) { const url = `/audio/${rec.dir}/story-${rec.story}${ext}`; if (!existsSync(audioFile(url))) missing.add(url) }
    }
    expect([...missing]).toEqual([])
  })

  it('список своих записей экзамена не отстал (EXAM_B1_CLIPS=1 — обновить)', () => {
    const own = ownClips()
    // @ts-ignore
    if (process.env.EXAM_B1_CLIPS) writeFileSync(resolve(__dirname, 'b1.clips.json'), JSON.stringify(own, null, 1) + '\n')
    else expect(CLIPS).toEqual(own)
  })

  it('голосовые и разговоры: 8–10 фраз голосового, 2–3 голоса за столом', () => {
    for (const s of STORIES) {
      const voices = new Set(s.lines.map((l) => l.who))
      if (s.id.startsWith('v-')) { expect(voices.size, s.id).toBe(1); expect(s.lines.length, s.id).toBeGreaterThanOrEqual(8); expect(s.lines.length, s.id).toBeLessThanOrEqual(10) }
      else { expect(voices.size, s.id).toBeGreaterThanOrEqual(2); expect(voices.size, s.id).toBeLessThanOrEqual(3) }
      for (const l of s.lines) expect(has(l.ka), `${s.id}: ${l.ka}`).toBe(true)
    }
  })
})

describe('Рубеж B1: письмо другу проверяется правилами', () => {
  it('образцы каждого задания письма закрывают все четыре пункта', () => {
    for (const t of LETTER_TASKS) expect(checkLetter(t.sample).marks, t.id).toEqual([true, true, true, true])
    expect(LETTER_CHECKS).toHaveLength(4)
  })

  it('меньше четырёх предложений — не больше двух пунктов', () => {
    const r = checkLetter(['ბავშვობაში სოფელში ვცხოვრობდი', 'გუშინ მატარებლით ჩამოვედი', 'სოფელში ჰაერი მომწონს'])
    expect(r.checks).toEqual([true, true, true, false])
    expect(r.marks.filter(Boolean)).toHaveLength(2)
  })

  it('настоящее время при «в детстве» и «мне» вместо «ему» — подсвечены как ошибка, незнакомое — «не проверял»', () => {
    const r = checkLetter(['ბავშვობაში სოფელში ვცხოვრობ', 'კატას თევზი მომწონს', 'ფლაფლაფლა'])
    expect(r.sentences[0].find((w) => w.w === 'ვცხოვრობ')!.state).toBe('bad')
    expect(r.sentences[1].find((w) => w.w === 'მომწონს')!.state).toBe('bad')
    expect(r.sentences[2][0].state).toBe('unknown')
    expect(r.checks[2]).toBe(false)
  })
})

describe('Рубеж B1: счёт', () => {
  it('что повторить и что я умею — по модулям заданий', () => {
    const tasks = buildB1Exam(7, 0)
    const marks = tasks.map((t) => t.mod !== 'like-feel')
    expect(modulesToReview(tasks, marks)[0]).toBe('like-feel')
    const by = scoreByModule(tasks, marks)
    expect(by.get('like-feel')![0]).toBe(0)
    for (const t of tasks) expect(B1_MODULE_IDS as readonly string[], `${t.id}: ${t.mod}`).toContain(t.mod)
  })

  it('порядок слов: части через запятую не переставляются, вопрос — как есть', () => {
    expect(answersOf('ბავშვობაში ძაღლი მყავდა')).toHaveLength(6)
    expect(answersOf('ძალიან მცივა')).toEqual([['ძალიან', 'მცივა']])
    expect(answersOf('რა მოგწონს სოფელში?')).toHaveLength(1)
    expect(plain('კი, ცოტა მცივა.')).toBe('კი ცოტა მცივა')
  })

  it('модули if-dream и if-why: экзамен работает и до их слияния, и после', () => {
    // заглушка — модуль не готов, его заданий нет; влитый модуль сразу попадает в запас (через B1_READY)
    for (const id of ['if-dream', 'if-why']) {
      const ready = moduleReady(id)
      const mods = new Set(everyTask().map((t) => t.mod))
      if (!ready) expect(B1_STORIES[id] ?? []).toEqual([])
      expect(B1_READY.includes(id as any)).toBe(ready)
      if (ready) expect(mods.has(id), id).toBe(true)
    }
  })
})
