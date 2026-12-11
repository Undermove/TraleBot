import { describe, expect, it, vi } from 'vitest'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs'
// @ts-ignore
import { resolve } from 'node:path'
import { CITY_HOME_DATA } from '../a2/city-home/data'
import MATERIAL from './a2.material.json'
import { FIXTURE_RU } from './a2.fixture'
import { CAN_DO_A2, GAPS, MODULE_TITLES, QA, REQUESTS, TALKS, TEXTS } from './a2.content'
import {
  A2_FIXTURE_IDS, A2_KIND_TITLES, A2_MODULES, A2_PARTS, A2_PLAN, A2_POOL_SIZES, A2_RULES, COMPOSED, allA2TasksOf, answersOf, authoredStrings, buildA2Exam, buildA2Part,
  clipOf, has, mistakesAllowed, modulesToReview, ownClips, partOver, plain, scoreByModule, tokens, trapsFor, type A2Kind, type A2Task,
} from './a2'
import { isRight } from './core'
import { CITY_DATA } from '../city/engine'
import { DATA as CLIPS } from './a2.audio'

// Проверка запаса экзамена «Рубеж A2»: каждое задание каждого вида на нескольких раскладах.
// Один верный ответ, варианты не повторяются, записи «Города» лежат на диске, грузинский — только из материала
// (снимок таблиц раздела 16 плана и данные «Города»), соседние попытки почти не пересекаются.

const KINDS = Object.keys(A2_POOL_SIZES) as A2Kind[]
const SEEDS = [1, 7, 42, 2026]
const GEO = /[Ⴀ-ჿ]/
// @ts-ignore
const audioFile = (url: string) => resolve(__dirname, '../../public', url.replace(/^\//, ''))
// проверка идёт по всему запасу на нескольких раскладах — это десятки тысяч заданий
vi.setConfig({ testTimeout: 120_000 })
let cache: A2Task[] | null = null
const everyTask = (): A2Task[] => (cache ??= SEEDS.flatMap((seed) => KINDS.flatMap((k) => allA2TasksOf(k, seed))))

type Row = { ka: string; ru?: string; flag?: string }
const rows = Object.values(MATERIAL as Record<string, Row[]>).flat()
const city = CITY_DATA as any
const cityStrings: string[] = [
  ...Object.values(city.WORD).map((w: any) => w.ka), ...Object.values(city.PHRASE), ...Object.values(city.PHRASE2),
  ...[...city.CHECK, ...city.FINAL2].flatMap((q: any) => [q.ka, ...q.words]).filter(Boolean),
] as string[]
/** Материал: строки таблиц плана, строки «Города» и данные модулей A2 — целиком и по словам. */
// плюс данные влитых модулей A2: их грузинский сверен с материалом в тестах самих модулей (a2/<id>/material.json)
const moduleStrings: string[] = [...A2_MODULES, CITY_HOME_DATA].flatMap((m) => [...Object.values(m.WORDS), ...Object.values(m.PHRASES)].map((e) => e.ka))
const WHOLE = new Set<string>([...rows.map((r) => r.ka), ...cityStrings, ...moduleStrings])
const WORDS = new Set<string>([...WHOLE].flatMap((s) => tokens(s)))
const FLAGGED = new Set(rows.filter((r) => r.flag === 'F').map((r) => r.ka))

/** Все грузинские строки задания: что показано, что звучит, что набирают. */
function geoStrings(t: A2Task): string[] {
  const out: (string | undefined)[] = [t.right.geo ? t.right.text : undefined]
  if (t.type === 'choice') out.push(t.stem?.geo ? t.stem.text : undefined, ...(t.text ?? []), ...t.options.filter((o) => o.geo).map((o) => o.text))
  if (t.type === 'type') out.push(t.answer, t.from?.text, t.ask?.text, ...(t.before ?? []), ...(t.after ?? []))
  if (t.type === 'build') out.push(t.ask?.geo, ...t.tiles, ...t.answers.flat())
  if (t.type === 'match') out.push(...t.left)
  if (t.type === 'fix') out.push(...t.words, t.answer)
  return out.filter((s): s is string => !!s && GEO.test(s))
}

describe('Рубеж A2: план и правила', () => {
  it('четыре части по 14 заданий, всего 56; зеркало серверных правил', () => {
    expect(A2_PARTS.map((p) => p.id)).toEqual(['listen', 'read', 'write', 'speak'])
    for (const p of A2_PLAN) expect(p.kinds.reduce((n, [, c]) => n + c, 0), p.part).toBe(A2_RULES.partTasks)
    expect(A2_PLAN.flatMap((p) => p.kinds).reduce((n, [, c]) => n + c, 0)).toBe(A2_RULES.tasks)
    expect(mistakesAllowed()).toBe(4)
    expect(KINDS.every((k) => A2_KIND_TITLES[k])).toBe(true)
  })

  it('часть заканчивается на 14-м ответе или на пятой ошибке', () => {
    expect(partOver(Array(14).fill(true))).toBe(true)
    expect(partOver(Array(13).fill(true))).toBe(false)
    expect(partOver([false, false, false, false])).toBe(false)
    expect(partOver([false, true, false, false, false, false])).toBe(true)
  })

  it('попытка — 56 заданий: части по порядку, в каждой 14, ключи не повторяются', () => {
    for (const seed of SEEDS) {
      for (const round of [0, 1, 2, 5]) {
        const exam = buildA2Exam(seed, round)
        expect(exam.length).toBe(56)
        expect(new Set(exam.map((t) => t.id)).size).toBe(56)
        for (const p of A2_PARTS) expect(exam.filter((t) => t.part === p.id).length, p.id).toBe(14)
        expect(exam.map((t) => t.part)).toEqual(A2_PARTS.flatMap((p) => Array(14).fill(p.id)))
        // тот же сид и та же попытка — те же задания: попытку можно продолжить после выхода
        expect(buildA2Exam(seed, round).map((t) => JSON.stringify(t))).toEqual(exam.map((t) => JSON.stringify(t)))
      }
    }
  })

  it('в каждой попытке есть задания по каждому модулю A2 и по «Городу»', () => {
    for (const seed of SEEDS) {
      const mods = new Set(buildA2Exam(seed, 0).map((t) => t.mod))
      for (const id of ['city', 'city-food']) expect(mods.has(id), `${seed}: ${id}`).toBe(true)
      expect(A2_MODULES.filter((m) => mods.has(m.id)).length, String(seed)).toBeGreaterThanOrEqual(6)
      for (const m of mods) expect(MODULE_TITLES[m!], m).toBeTruthy()
    }
    expect(CAN_DO_A2.flatMap((c) => c.mods).sort()).toEqual(Object.keys(MODULE_TITLES).sort())
  })
})

describe('Рубеж A2: запас', () => {
  it('запас каждого вида не меньше шести билетов (у текстов и разговоров — сколько написано)', () => {
    console.log('запас A2:', JSON.stringify(A2_POOL_SIZES))
    const perTicket = Object.fromEntries(A2_PLAN.flatMap((p) => p.kinds)) as Record<A2Kind, number>
    for (const k of KINDS) {
      const need = k === 'r-text' ? 8 : k === 'l-talk' ? 16 : k === 's-taxi' ? 6 : perTicket[k] * 6
      expect(A2_POOL_SIZES[k], k).toBeGreaterThanOrEqual(need)
    }
  })

  it('две попытки подряд пересекаются не больше чем на треть в каждой части', () => {
    for (const seed of [1, 2, 3, 7, 11, 42, 2026, 99991]) {
      for (const round of [0, 1, 2, 3, 6]) {
        for (const p of A2_PARTS) {
          const a = new Set(buildA2Part(p.id, seed, round).map((t) => t.id))
          const same = buildA2Part(p.id, seed, round + 1).filter((t) => a.has(t.id)).length
          expect(same, `${p.id}, сид ${seed}, попытки ${round} и ${round + 1}`).toBeLessThanOrEqual(Math.floor(14 / 3))
        }
      }
    }
  })

  it('у каждого задания один верный ответ, варианты разные, ловушки не совпадают с ключом', () => {
    for (const t of everyTask()) {
      expect(t.prompt.length, t.id).toBeGreaterThan(5)
      if (t.type === 'choice') {
        const texts = t.options.map((o) => o.text)
        expect(new Set(texts).size, `${t.id}: ${texts.join(' | ')}`).toBe(texts.length)
        expect(texts.length, t.id).toBeGreaterThanOrEqual(3)
        expect(t.answer, t.id).toBeGreaterThanOrEqual(0)
        expect(isRight(t, t.answer), t.id).toBe(true)
        expect(isRight(t, (t.answer + 1) % texts.length), t.id).toBe(false)
      } else if (t.type === 'type') {
        expect(isRight(t, t.answer), t.id).toBe(true)
        expect(isRight(t, t.answer + 'ა'), t.id).toBe(false)
        expect(t.tr, `${t.id}: в A2 транскрипции-подсказки нет`).toBe('')
        if (t.from) expect(t.from.text, t.id).not.toBe(t.answer)
      } else if (t.type === 'digits') {
        expect(isRight(t, t.answer), t.id).toBe(true)
      } else if (t.type === 'build') {
        expect(new Set(t.tiles).size, t.id).toBe(t.tiles.length)
        expect(t.tiles.length, t.id).toBeLessThanOrEqual(8)
        for (const a of t.answers) { expect(a.every((w) => t.tiles.includes(w)), `${t.id}: ${a.join(' ')}`).toBe(true); expect(isRight(t, a), t.id).toBe(true) }
        // среди плиток есть лишние, и одна лишняя плитка вместо нужной ответа не даёт
        const extra = t.tiles.filter((w) => !t.answers[0].includes(w))
        expect(extra.length, `${t.id}: нет ловушек`).toBeGreaterThanOrEqual(2)
        expect(isRight(t, [extra[0], ...t.answers[0].slice(1)]), t.id).toBe(false)
        expect(t.seconds, t.id).toBeGreaterThan(0)
      } else if (t.type === 'match') {
        expect(t.options.length, t.id).toBe(t.left.length + 1)
        expect(new Set(t.options).size, t.id).toBe(t.options.length)
        expect(new Set(t.left).size, t.id).toBe(t.left.length)
        expect(isRight(t, t.answer), t.id).toBe(true)
        expect(isRight(t, [...t.answer].reverse()), t.id).toBe(false)
      } else {
        expect(t.words[t.at], t.id).not.toBe(t.answer)
        expect(isRight(t, { at: t.at, text: t.answer }), t.id).toBe(true)
        expect(isRight(t, { at: (t.at + 1) % t.words.length, text: t.answer }), t.id).toBe(t.words.length === 1)
        expect(isRight(t, { at: t.at, text: t.words[t.at] }), t.id).toBe(false)
      }
    }
  })

  it('в «Слушаю» на экране нет ни грузинского текста, ни транскрипции — только запись', () => {
    for (const t of everyTask().filter((x) => x.part === 'listen')) {
      expect(t.audio || t.audios?.length, t.id).toBeTruthy()
      expect(GEO.test(JSON.stringify({ ...t, id: '', audio: null, audios: null })), t.id).toBe(false)
      expect(JSON.stringify(t)).not.toMatch(/"tr":"[^"]/)
    }
  })

  it('в «Читаю» нет звука и транскрипции под текстом; в «Говорю» ответ на время', () => {
    for (const t of everyTask()) {
      if (t.part === 'read') { expect(t.audio ?? t.audios, t.id).toBeUndefined(); if (t.type === 'choice') { expect(t.stem?.tr, t.id).toBeUndefined(); expect(t.options.every((o) => !o.tr), t.id).toBe(true) } }
      if (t.part === 'speak' && t.type === 'build') expect(t.seconds, t.id).toBeGreaterThan(0)
    }
  })

  it('ловушки пропусков есть среди того, что ученик путает; у «сейчас» и «завтра» одного глагола ловушки не общие', () => {
    expect(trapsFor('წავალ')).not.toContain('მივდივარ')
    expect(trapsFor('წავალ')).toContain('წავედი')
    expect(trapsFor('ყავა')).toContain('ყავას')
    expect(trapsFor('კატამ')).toContain('კატა')
    expect(trapsFor('ხვალ')).toContain('გუშინ')
    expect(trapsFor('ბაზარში')).toContain('ბანკში')
  })

  it('порядок слов: частица остаётся перед глаголом, фраза с «и» и вопрос — только как есть', () => {
    expect(answersOf('ყავა დავლიე').map((a) => a.join(' ')).sort()).toEqual(['დავლიე ყავა', 'ყავა დავლიე'])
    expect(answersOf('დრო არ მაქვს').map((a) => a.join(' ')).sort()).toEqual(['არ მაქვს დრო', 'დრო არ მაქვს'])
    expect(answersOf('პური და ყველი ვიყიდე.')).toEqual([['პური', 'და', 'ყველი', 'ვიყიდე']])
    expect(answersOf('სამწუხაროდ, ვერ მოვალ')).toEqual([['სამწუხაროდ', 'ვერ', 'მოვალ']])
    expect(answersOf('მომეცით პური, გთხოვთ').map((a) => a.join(' ')).sort()).toEqual(['მომეცით პური გთხოვთ', 'პური მომეცით გთხოვთ'])
  })
})

describe('Рубеж A2: грузинский только из материала', () => {
  it('переводы заглушки написаны к строкам снимка плана', () => {
    const material = new Set(rows.map((r) => r.ka))
    expect(Object.keys(FIXTURE_RU).filter((ka) => !material.has(ka))).toEqual([])
  })

  it('каждая фраза, написанная руками, целиком есть в материале и в данных модулей; каждое слово — тоже', () => {
    const { phrases, words } = authoredStrings()
    expect(phrases.filter((p) => !WHOLE.has(p)), 'фразы не из материала').toEqual([])
    expect(phrases.filter((p) => !has(p)), 'фраз нет в данных модулей (нет перевода?)').toEqual([])
    expect(words.filter((w) => !WORDS.has(w)), 'слова не из материала').toEqual([])
  })

  it('каждое грузинское слово каждого задания есть в материале', () => {
    const alien = new Set<string>()
    for (const t of everyTask()) for (const s of geoStrings(t)) for (const w of tokens(s.replace(/___|—|\n/g, ' '))) if (GEO.test(w) && !WORDS.has(w)) alien.add(`${w} (${t.id})`)
    expect([...alien]).toEqual([])
  })

  it('целые фразы заданий — строки материала (кроме фразы с нарочной ошибкой и фразы с пропуском)', () => {
    const wholes = new Set([...WHOLE].map(plain))
    const alien = new Set<string>()
    for (const t of everyTask()) {
      const shown: string[] = [t.right.geo && t.type !== 'match' ? t.right.text : '']
      // текст на экране — строки материала как есть; точка в конце строки без знака — единственное, что добавляет экран
      if (t.type === 'choice') shown.push(...(t.text ?? []), ...(t.stem?.geo && !t.stem.text.includes('___') ? [t.stem.text] : []), ...t.options.filter((o) => o.geo).map((o) => o.text))
      if (t.type === 'build') shown.push(t.ask?.geo ?? '', ...t.answers.map((a) => a.join(' ')).slice(0, 1))
      if (t.type === 'match') shown.push(...t.left)
      if (t.type === 'type') shown.push(t.ask?.text ?? '')
      for (const s of shown) if (s && GEO.test(s) && !wholes.has(plain(s))) alien.add(`${s} (${t.id})`)
    }
    expect([...alien]).toEqual([])
  })

  it('нарочно неверные фразы плана в задания как верные не попадают', () => {
    const wrong = ['ყავას დავლიე', 'არა მოვალ', 'სახლში გავდივარ', 'ნუ შეჭამე', 'ხვალ ააშენებს ის მას', 'გუშინ ააშენა მან ის']
    for (const w of wrong) expect(has(w), w).toBe(false)
  })

  it('записи «Города», которые берёт экзамен, лежат на диске; своих записей экзамена — сколько нужно', () => {
    const urls = new Set(everyTask().flatMap((t) => [t.audio, ...(t.audios ?? [])]).filter((u): u is string => !!u))
    const missing = [...urls].filter((u) => !u.startsWith('/audio/exam-a2/') && !(existsSync(audioFile(u)) && statSync(audioFile(u)).size > 500))
    expect(missing).toEqual([])
    const own = ownClips()
    for (const [id, ka] of Object.entries(own)) expect(clipOf(ka)).toBe(`/audio/exam-a2/${id}.m4a`)
    expect([...urls].filter((u) => u.startsWith('/audio/exam-a2/') && !own[u.slice(15, -4)])).toEqual([])
  })

  it('список записей экзамена (a2.clips.json — его читает скрипт озвучки) совпадает с тем, что звучит', () => {
    // обновить список: EXAM_A2_CLIPS=1 npx vitest run src/exam/a2.test.ts
    // @ts-ignore
    if ((globalThis as any).process?.env?.EXAM_A2_CLIPS) writeFileSync(resolve(__dirname, 'a2.clips.json'), JSON.stringify(ownClips(), null, 1) + '\n')
    expect(CLIPS.AUDIO).toEqual(ownClips())
  })

  it('свои записи экзамена озвучены', () => {
    const missing = Object.keys(ownClips()).filter((id) => !existsSync(audioFile(`/audio/exam-a2/${id}.m4a`)))
    expect(missing.length, `не озвучено: ${missing.slice(0, 5).join(', ')}`).toBe(0)
  })

  it('в папке записей экзамена нет лишнего: только то, что звучит', () => {
    const own = ownClips()
    // @ts-ignore
    const files: string[] = readdirSync(audioFile('/audio/exam-a2')).filter((f: string) => f.endsWith('.m4a'))
    expect(files.filter((f) => !own[f.slice(0, -4)])).toEqual([])
  })
})

describe('Рубеж A2: тексты, разговоры и счёт', () => {
  it('тексты «Читаю»: 5–6 предложений, шесть утверждений, есть и «да», и «нет», и «не сказано»', () => {
    expect(TEXTS.length).toBeGreaterThanOrEqual(8)
    for (const t of TEXTS) {
      expect(t.lines.length, t.id).toBeGreaterThanOrEqual(5)
      expect(t.facts.length, t.id).toBe(6)
      expect(new Set(t.facts.map((f) => f[1])).size, t.id).toBe(3)
    }
    expect(TALKS.length).toBeGreaterThanOrEqual(16)
    for (const t of TALKS) { expect(t.lines.length, t.id).toBeGreaterThanOrEqual(2); expect(new Set(t.options).size, t.id).toBe(3) }
    expect(new Set(QA.map((x) => x.q)).size).toBe(QA.length)
    expect(new Set(GAPS.map((g) => g.p)).size).toBe(GAPS.length)
    expect(new Set(REQUESTS.flat()).size).toBeGreaterThanOrEqual(40)
  })

  it('что повторить и что умею считаются по модулям заданий', () => {
    const tasks = buildA2Part('speak', 1, 0)
    const marks = tasks.map((_, i) => i !== 0 && i !== 1)
    expect(modulesToReview(tasks, marks)).toEqual([...new Set([tasks[0].mod, tasks[1].mod])].length === 1 ? [tasks[0].mod] : expect.arrayContaining([tasks[0].mod, tasks[1].mod]))
    const by = scoreByModule(tasks, marks)
    expect([...by.values()].reduce((n, [, all]) => n + all, 0)).toBe(14)
    expect([...by.values()].reduce((n, [ok]) => n + ok, 0)).toBe(12)
  })

  it('список для носителя: составные тексты и разговоры и фразы с пометкой ⚑ из плана', () => {
    const used = new Set<string>()
    for (const t of everyTask()) for (const s of geoStrings(t)) if (FLAGGED.has(s)) used.add(s)
    for (const s of authoredStrings().phrases) if (FLAGGED.has(s)) used.add(s)
    const report = {
      texts: COMPOSED.texts.map((t) => ({ id: t.id, title: t.title, lines: t.lines })),
      talks: COMPOSED.talks.map((t) => ({ id: t.id, lines: t.lines })),
      flagged: [...used].sort(),
      ownClips: Object.keys(ownClips()).length,
      pool: A2_POOL_SIZES,
    }
    // @ts-ignore
    const out = (globalThis as any).process?.env?.EXAM_A2_REPORT
    if (out) writeFileSync(out, JSON.stringify(report, null, 1))
    expect(report.texts.length + report.talks.length).toBeGreaterThan(20)
  })
})
