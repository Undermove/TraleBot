import { describe, expect, it } from 'vitest'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
// @ts-ignore
import { resolve } from 'node:path'
import { permutations } from './core'
import { plain, tokens } from './partsCore'
import * as C from './b2.content'
import {
  B2_KIND_TITLES, B2_PARTS, B2_POOL_SIZES, B2_RULES, MARKS, PLACES, THEME, allB2TasksOf, answersOf, buildB2Exam, buildB2Part, checkNote, explain, fits, groupLen, isReady, isRight,
  noteOpen, ownClips, sayWhy, shownStrings, tornScore, towerScore, type B2Kind, type B2Task, type PickTask, type SayTask, type WordTask, type EditTask,
} from './b2'
import { B2_DATA, has, norm } from './b2.modules'
import { DATA } from './b2.audio'
import { STORIES } from './b2.stories'
import { evidenceSvg, foldSvg, photoSvg } from './b2.art'
import { DOORS, REAL_SIGNS_DATA } from '../b2/real-signs/data'
import { isOpen } from '../b2/real-signs/street'

declare const process: any

declare const __dirname: string
const KINDS = Object.keys(B2_KIND_TITLES) as B2Kind[]
const all = KINDS.flatMap((k) => allB2TasksOf(k, 7))
const of = <T extends B2Task>(kind: B2Kind) => all.filter((t) => t.kind === kind) as T[]
const PUBLIC = resolve(__dirname, '../../public')
const geo = (s: string) => s.match(/[ა-ჰ]+/g) ?? []

describe('билет', () => {
  it('60 отметок: в каждой части 15; правила — как на сервере', () => {
    expect(B2_RULES).toEqual({ partTasks: 15, minPerPart: 11, minTotal: 48, tasks: 60 })
    for (const p of B2_PARTS) expect(buildB2Part(p.id, 5, 0).length, p.id).toBe(15)
    const src = readFileSync(resolve(__dirname, '../../../../Application/Exams/CourseExamRules.cs'), 'utf8')
    expect(src).toMatch(/B2Spec = new\(\s*B2,[^;]*Tasks: 60, AttemptsPerDay: 2, MistakesAllowed: 4, PassXp: 800, B2Modules,\s*new ExamByParts\(PartTasks: 15, MinPerPart: 11, MinTotal: 48, KeepPassedPartsDays: 7, ResumeHours: 24\)/)
    for (const id of Object.keys(B2_DATA)) expect(src).toContain(`"${id}"`)
  })

  it('на 200 сидах: каждый модуль не меньше 5 отметок, попытки 1 и 2 не пересекаются, тема — один раз, повторов нет', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const rounds = [0, 1, 2].map((r) => buildB2Exam(seed, r))
      for (const tasks of rounds) {
        expect(tasks).toHaveLength(60)
        const by = new Map<string, number>()
        for (const t of tasks) by.set(t.mod, (by.get(t.mod) ?? 0) + 1)
        for (const id of Object.keys(B2_DATA)) expect(by.get(id) ?? 0, `${seed} ${id}`).toBeGreaterThanOrEqual(5)
        const ids = tasks.map((t) => t.id)
        expect(new Set(ids).size, `${seed}`).toBe(60)
        const themes = [...new Set(ids.map((id) => id.split(':')[1]))].map((id) => THEME[id]).filter(Boolean)
        expect(new Set(themes).size, `${seed} ${themes}`).toBe(themes.length)
        // диктант не выдаёт ответ корректору
        const dict = tasks.filter((t) => t.kind === 'w-dict').map((t) => plain(t.right[0].ka))
        for (const t of tasks) if (t.kind === 'w-edit') expect(dict).not.toContain(plain(t.right[0].ka))
      }
      const first = new Set(rounds[0].map((t) => t.id))
      expect(rounds[1].filter((t) => first.has(t.id)).map((t) => t.id), `${seed}`).toEqual([])
    }
  })

  it('один сид и номер попытки — одни и те же задания; часть не зависит от остальных', () => {
    expect(buildB2Exam(42, 1)).toEqual(buildB2Exam(42, 1))
    expect(buildB2Part('speak', 42, 1)).toEqual(buildB2Exam(42, 1).slice(45))
  })

  it('большие задания — один экран на несколько отметок; суд идёт шагами', () => {
    for (const p of B2_PARTS) {
      const tasks = buildB2Part(p.id, 3, 0)
      for (let i = 0; i < tasks.length; i += groupLen(tasks, i)) expect(groupLen(tasks, i), tasks[i].kind).toBe(tasks[i].kind === 's-court' ? 1 : MARKS[tasks[i].kind] ?? 1)
    }
    expect(buildB2Part('speak', 3, 0).slice(-4).map((t) => [t.kind, t.type])).toEqual([['s-court', 'build'], ['s-court', 'pick'], ['s-court', 'build'], ['s-court', 'build']])
    expect(buildB2Part('write', 3, 0).slice(-1)[0].kind).toBe('w-refute')
    expect(B2_POOL_SIZES).toMatchObject({ 'l-map': 4, 'l-chain': 9, 'l-radio': 9, 'l-saw': 10, 'l-bluff': 6, 'r-pencil': 3, 'r-lineup': 9, 'r-street': 9, 'r-fold': 10, 'r-torn': 4, 'w-rewind': 12, 'w-quote': 10, 'w-dict': 8, 'w-edit': 10, 'w-refute': 3, 's-rope': 8, 's-cool': 6, 's-tower': 3, 's-court': 3, 's-ask': 8 })
  })
})

describe('материал', () => {
  it('каждая грузинская строка — из таблиц с вердиктом OK', () => {
    const lost = [...new Set(shownStrings(all).filter((s) => !has(s)))]
    // «ловушка» корректора — слово из проверенных, а вся неверная строка не показывается как верная
    expect(lost).toEqual([])
    expect([...C.DOOR_LINES.map((l) => l.ka), ...STORIES.flatMap((s) => s.lines.map((l) => l.ka))].filter((s) => !s.split(/(?<=[.!?])\s/).every(has))).toEqual([])
  })
  it('намеренно неверные строки не попали ни в верные ответы, ни в озвучку', () => {
    const traps = [...of<EditTask>('w-edit').map((t) => t.words.join(' ')), ...C.REWIND.flatMap((d) => d.traps.map((w) => plain(`${d.start} ${w}`)))]
    const right = new Set(all.flatMap((t) => t.right.map((l) => norm(l.ka))))
    const said = new Set(Object.values(DATA.AUDIO).map(norm))
    // «ქოლგა უნდა ამეღო» неверно, когда говорим Бомборе «ты», и верно, когда он о себе
    const both = new Set(C.REWIND.map((d) => plain(d.whole.ka)))
    for (const s of traps) { if (!both.has(s)) expect(right.has(s), s).toBe(false); expect(said.has(s), s).toBe(false) }
  })
  it('в объяснениях грузинские слова — тоже из материала (или та самая неверная форма)', () => {
    const lost = new Set<string>()
    const check = (why: string, ...wrong: string[]) => geo(why.replace(/-[ა-ჰ]+/g, ' ')).forEach((w) => { if (w.length > 1 && !has(w) && !wrong.some((x) => tokens(x).includes(w))) lost.add(w) })
    for (const t of all) {
      if (t.type === 'pick') t.whys.forEach((w) => check(w))
      if (t.type === 'build') Object.entries(t.traps).forEach(([k, w]) => check(w, k.split('>')[0]))
      if (t.type === 'type' || t.type === 'fix') { check(t.why); Object.entries(t.known).forEach(([k, w]) => check(w, k)) }
      if (t.type === 'torn') t.def.seams.forEach((w) => check(w))
      if (t.type === 'tower') t.def.foreign.forEach((w) => check(w.why))
      if (t.type === 'map') check(t.def.trap.why)
      if (t.type === 'pencil') t.def.lines.forEach((l) => check(l.lie ?? ''))
    }
    expect([...lost]).toEqual([])
  })
})

describe('«Слушаю» и «Читаю»: ответ один и его не видно без языка', () => {
  const picks = () => [1, 2, 3, 4, 5, 6].flatMap((s) => KINDS.flatMap((k) => allB2TasksOf(k, s))).filter((t): t is PickTask => t.type === 'pick')
  it('у каждого неверного варианта своё объяснение, у верного — нет; неверный не засчитывается', () => {
    for (const t of picks()) t.whys.forEach((w, i) => {
      expect(!w, `${t.id} ${i}`).toBe(i === t.answer)
      expect(isRight(t, i), `${t.id} ${i}`).toBe(i === t.answer)
      expect(explain(t, i)).toBe(w)
    })
  })
  it('место верного варианта случайное', () => {
    const at = new Map<string, Set<number>>()
    for (let s = 1; s <= 60; s++) for (const k of KINDS) for (const t of allB2TasksOf(k, s)) if (t.type === 'pick') { if (!at.has(t.id)) at.set(t.id, new Set()); at.get(t.id)!.add(t.answer) }
    for (const [id, set] of at) expect(set.size, id).toBeGreaterThanOrEqual(id.startsWith('l-bluff') ? 3 : 4)
  })
  it('«Хвастуны»: врёт то один, то другой, и любой снимок бывает и у вруна, и у честного', () => {
    for (const d of C.BLUFF) {
      const liars = new Set<string>()
      for (let s = 1; s <= 40; s++) { const t = allB2TasksOf('l-bluff', s).find((x) => x.id === `l-bluff:${d.id}`) as Extract<B2Task, { kind: 'l-bluff' }>; liars.add(t.says[t.answer].who); expect(t.says[t.answer].line.ka).toContain('არასდროს') }
      expect(liars.size, d.id).toBe(d.says.filter((x) => x.caught).length)
    }
  })
  it('«Который»: все трое улик сходятся у одного, у двух-трёх — ровно две; двенадцать разных', () => {
    for (let s = 1; s <= 40; s++) for (const t of allB2TasksOf('r-lineup', s) as Extract<B2Task, { kind: 'r-lineup' }>[]) {
      const d = C.LINEUP.find((x) => t.id.endsWith(`:${x.id}`))!
      const hits = t.people.map((p) => d.clues.filter((c) => fits(p, d.kind, c.t)).length)
      expect(t.people).toHaveLength(12)
      expect(new Set(t.people.map((p) => JSON.stringify([p.kind, p.do, p.has, p.did]))).size).toBe(12)
      expect(hits.filter((x) => x === 3), t.id).toHaveLength(1)
      expect(hits.filter((x) => x === 2).length, t.id).toBeGreaterThanOrEqual(2)
      expect(hits[t.answer]).toBe(3)
    }
  })
  it('«Успеть до закрытия»: подходит ровно одна дверь — и по правилам модуля тоже', () => {
    const line = { ...REAL_SIGNS_DATA.WORDS, ...REAL_SIGNS_DATA.PHRASES }
    const key = (ka: string) => Object.keys(line).filter((k) => norm(line[k].ka) === norm(ka))
    for (const d of C.STREET) {
      const t = d.h + d.m / 60, task = of<Extract<B2Task, { kind: 'r-street' }>>('r-street').find((x) => x.id === `r-street:${d.id}`)!
      expect(task.doors.filter((x) => x.open), d.id).toHaveLength(1)
      expect(task.doors[task.answer].note).toBe(d.doors[d.right].note)
      for (const x of d.doors) for (const s of DOORS.filter((s) => key(x.note).includes(s.key))) expect(isOpen({ sign: s } as never, t), `${d.id} ${x.note}`).toBe(noteOpen(x.note, t))
    }
  })
  it('«Кто где был»: место названо в записи, засчитывается каждый отдельно', () => {
    for (const t of of<Extract<B2Task, { kind: 'l-map' }>>('l-map')) {
      const right = t.def.figs.map((f) => PLACES.indexOf(f.place))
      expect(new Set(right).size).toBe(4)
      expect(isRight(t, right)).toBe(true)
      const wrong = right.map((x, i) => (i === t.n ? PLACES.indexOf(PLACES.find((p, k) => !right.includes(k))!) : x))
      expect(isRight(t, wrong)).toBe(false)
      expect(explain(t, wrong)).toBeTruthy()
      expect(explain(t, wrong).split('\n')).toHaveLength(1)
    }
    for (const d of C.MAPS) { const i = d.figs.findIndex((f) => f.who === d.trap.who); const t = of<Extract<B2Task, { kind: 'l-map' }>>('l-map').find((x) => x.def === d)!; expect(explain(t, d.figs.map((f, k) => PLACES.indexOf(k === i ? d.trap.place : f.place)))).toBe(d.trap.why) }
  })
  it('«Красный карандаш»: 12 строк и 4 выдумки, отметка за каждую; лишнее вычеркнуть нельзя', () => {
    for (const d of C.PAPERS) {
      const tasks = of<Extract<B2Task, { kind: 'r-pencil' }>>('r-pencil').filter((t) => t.def === d)
      const lies = d.lines.flatMap((l, i) => (l.lie ? [i] : []))
      expect(d.lines).toHaveLength(12); expect(lies).toHaveLength(4); expect(tasks.map((t) => t.mod)).toEqual(['real-signs', 'real-signs', 'real-news', 'real-news'])
      expect(tasks.every((t) => isRight(t, lies))).toBe(true)
      expect(isReady(tasks[0], lies.slice(1))).toBe(false)
      expect(tasks.some((t) => isRight(t, d.lines.map((_, i) => i)))).toBe(false)
      for (const x of lies) { const a = [...lies.filter((y) => y !== x), d.lines.findIndex((l) => !l.lie)]; expect(tasks.filter((t) => isRight(t, a))).toHaveLength(3); expect(explain(tasks[0], a)).toContain(d.lines[x].lie!) }
    }
  })
  it('«Порванное письмо»: все шесть — 3 отметки, сдвинутый кусок — не ноль, начальный порядок — ноль', () => {
    for (const t of of<Extract<B2Task, { kind: 'r-torn' }>>('r-torn')) {
      expect(tornScore(t.def, [0, 1, 2, 3, 4, 5])).toBe(3)
      expect(tornScore(t.def, t.order)).toBe(0)
      expect(tornScore(t.def, [1, 2, 3, 4, 5, 0])).toBe(2)
      expect(isRight(t, [0, 1, 2, 3, 4, 5])).toBe(true)
      for (const p of permutations([0, 1, 2, 3, 4, 5])) if (tornScore(t.def, p) < 3) expect(explain(t, p)).toBeTruthy()
    }
  })
})

describe('«Говорю»: засчитывается верное и только оно', () => {
  const builds = () => all.filter((t): t is SayTask => t.type === 'build')
  it('каждая ловушка отклоняется: на месте любого слова, вставленная и вместе с пропуском', () => {
    for (const t of builds()) {
      const traps = Object.keys(t.traps).filter((k) => !k.includes('>'))
      expect(traps).toHaveLength(3)
      for (const a of t.answers) for (const w of traps) {
        for (let i = 0; i < a.length; i++) {
          const x = [...a]; x[i] = w
          expect(isRight(t, x), x.join(' ')).toBe(false); expect(isRight(t, x.join(' '))).toBe(false)
          expect(explain(t, x), x.join(' ')).toContain(w)
        }
        for (let i = 0; i <= a.length; i++) expect(isRight(t, [...a.slice(0, i), w, ...a.slice(i)])).toBe(false)
      }
    }
  })
  it('из плиток не собрать второй верный ответ: верны только порядки слов одной фразы', () => {
    for (const t of builds()) {
      const need = [...t.answers[0]].sort().join()
      for (const a of t.answers) { const s = [...a].sort().join(); if (s !== need) expect(t.id).toBe('s-rope:r1') }
      expect(new Set(t.tiles).size, t.id).toBe(t.tiles.length)
      expect(isRight(t, tokens(t.right[0].ka))).toBe(true)
      expect(isRight(t, t.right[0].ka)).toBe(true)
    }
  })
  it('раздел 5.21: порядок внутри куска свободный, начала и частицы на месте', () => {
    const ask = builds().find((t) => t.id === 's-ask:p1')!, rope = builds().find((t) => t.id === 's-rope:r1')!
    expect(isRight(ask, 'არასდროს ვყოფილვარ სვანეთში, მაგრამ მინდა')).toBe(true)
    expect(isRight(ask, 'სვანეთში ვყოფილვარ არასდროს, მაგრამ მინდა')).toBe(false)
    expect(isRight(ask, 'მაგრამ მინდა სვანეთში არასდროს ვყოფილვარ')).toBe(false)
    expect(isRight(rope, 'მართალია, ძაღლი უფრო ერთგულია, მაგრამ კატა მირჩევნია')).toBe(true)
    expect(isRight(rope, 'მართალია, უფრო ერთგულია ძაღლი, მაგრამ მირჩევნია მე კატა')).toBe(true)
    for (const t of builds()) for (const a of t.answers) {
      const s = a.join(' ')
      for (const g of ['არ', 'უნდა', 'უფრო', 'ძალიან', 'ცოტა', 'არასდროს']) { const i = a.indexOf(g), r = tokens(t.right[0].ka), k = r.indexOf(g); if (i >= 0) expect(a[i + 1], s).toBe(r[k + 1]) }
      for (const h of ['მართალია', 'მართალი ხარ', 'თურმე', 'სიმართლე გითხრა', 'შეიძლება']) if (plain(t.right[0].ka).startsWith(h)) expect(s.startsWith(h), s).toBe(true)
    }
    expect(answersOf('ბომბორას უნდა ეთქვა').map((a) => a.join(' ')).sort()).toEqual(['ბომბორას უნდა ეთქვა', 'უნდა ეთქვა ბომბორას'])
  })
  it('объяснение — про свою ошибку: ловушка, пропуск, порядок, опечатка', () => {
    const t = builds().find((x) => x.id === 's-court:c1:2')!
    expect(explain(t, ['თურმე', 'ტორტი', 'ბომბორამ', 'შეუჭამია'])).toBe(t.traps['ბომბორამ'])
    expect(explain(t, ['თურმე', 'ტორტი', 'შეუჭამია'])).toBe('Не хватает слова ბომბორას.')
    expect(explain(t, ['ტორტი', 'თურმე', 'ბომბორას', 'შეუჭამია'])).toBe('Слова верные, а порядок другой.')
    expect(explain(t, 'თურმე ტორტი ბომბორას შეუჩამია')).toBe('В слове შეუჭამია буква ჭ, а не ჩ.')
    const c3 = builds().find((x) => x.id === 's-court:c3:0')!
    expect(explain(c3, ['კატამ', 'თქვა', 'რომ', 'კატას', 'ეძინა'])).toContain('ნინომ')
    expect(explain(c3, ['ნინომ', 'თქვა', 'რომ', 'კატამ', 'ეძინა'])).toContain('კატას')
    expect(sayWhy([['ა', 'ბ']], {}, ['ა', 'ბ', 'ბ'])).toContain('дважды')
  })
  it('«Башня»: 3, 2, 1 и 0 отметок', () => {
    expect([[0, 1, 2, 3], [0, 2, 1, 3], [1, 0, 2, 3], [0, 4, 2, 3], [0, 1, 2, 5], [3, 1, 2, 0], [0, 4, 2, 5], [4, 5, 0, 1]].map(towerScore)).toEqual([3, 2, 2, 1, 1, 0, 0, 0])
    let three = 0, total = 0
    for (const p of permutations([0, 1, 2, 3, 4, 5])) { const a = p.slice(0, 4); total++; if (towerScore(a) === 3) three++; else for (const t of of<Extract<B2Task, { kind: 's-tower' }>>('s-tower').slice(0, 1)) expect(explain(t, a)).toBeTruthy() }
    expect(three / total).toBeLessThan(1 / 50)
  })
})

describe('«Пишу»', () => {
  it('узнаваемые ошибки отклоняются, и у каждой своё объяснение', () => {
    for (const t of all.filter((x): x is WordTask => x.type === 'type')) {
      expect(isRight(t, t.answer)).toBe(true)
      t.also.forEach((x) => expect(isRight(t, x)).toBe(true))
      for (const [w, why] of Object.entries(t.known)) { expect(isRight(t, w), `${t.id} ${w}`).toBe(false); expect(why, `${t.id} ${w}`).toBeTruthy(); expect(explain(t, w)).toBe(why) }
    }
    for (const d of C.REWIND) for (const w of d.traps) { const t = of<WordTask>('w-rewind').find((x) => x.id === `w-rewind:${d.id}`)!; expect(explain(t, w)).toContain(d.right) }
  })
  it('дефис перед თქო не обязателен', () => {
    const t = of<WordTask>('w-quote').find((x) => x.id === 'w-quote:q10')!
    for (const a of ['მაგვიანდება-თქო', 'მაგვიანდებათქო', 'მაგვიანდება თქო']) expect(isRight(t, a), a).toBe(true)
  })
  it('у каждого верного ответа есть перевод', () => { for (const t of all) for (const l of t.right) expect(l.ru, `${t.id} ${l.ka}`).toBeTruthy() })
  it('диктант: одна буква — ошибка, и она названа', () => {
    const t = of<WordTask>('w-dict').find((x) => x.id === 'w-dict:i7')!
    expect(isRight(t, 'კატას ჩასძინებია')).toBe(true)
    expect(explain(t, 'ქატას ჩასძინებია')).toBe('В слове კატას буква კ, а не ქ.')
    expect(explain(t, 'კატას ჩაძინებია')).toBe('В слове ჩასძინებია пропущена буква ს.')
  })
  it('корректор: верное слово трогать нельзя, исправление одно', () => {
    for (const t of of<EditTask>('w-edit')) {
      expect(isRight(t, { at: t.at, text: t.answer })).toBe(true)
      expect(isRight(t, { at: t.at, text: t.words[t.at] })).toBe(false)
      t.words.forEach((w, i) => { if (i !== t.at) { expect(isRight(t, { at: i, text: t.answer })).toBe(false); expect(explain(t, { at: i, text: 'ა' })).toContain(w) } })
      for (const w of Object.keys(t.known)) { expect(isRight(t, { at: t.at, text: w })).toBe(false); expect(explain(t, { at: t.at, text: w })).toBe(t.known[w]) }
    }
  })
  it('заметка: образцы получают 3 из 3', () => {
    for (const d of C.NOTES) expect(checkNote(d.sample.map((l) => l.ka)).marks, d.id).toEqual([true, true, true])
  })
  it('заметка: ошибка подсвечена и пункт не закрывает; повтор и бессмыслица не считаются', () => {
    const fill = ['კატას თევზი უყვარს.', 'ეს სიმართლეა.', 'კატას ეძინა.', 'ასე რომ, კატა უდანაშაულოა.', 'ეს ტყუილია!']
    const bad = (s: string, w: string, i: number) => { const r = checkNote([s, ...fill]); expect(r.checks[i], s).toBe(false); const hit = r.sentences[0].find((x) => x.state === 'bad'); expect(hit?.w, s).toBe(w); expect(hit?.hint).toBeTruthy() }
    bad('ბომბორამ უნდა ეთქვა', 'ბომბორამ', 2)
    bad('ნინოს უნდა მოსულიყო', 'ნინოს', 2)
    bad('თურმე ტორტი ბომბორამ შეუჭამია', 'ბომბორამ', 0)
    bad('თურმე ტორტი ბომბორამ შეჭამა', 'შეჭამა', 0)
    bad('თურმე ნინოს წასულა', 'ნინოს', 0)
    bad('ნინომ თქვა, რომ ხვალ მოვალ', 'მოვალ', 1)
    bad('ნინომ თქვა, რომ ხვალ მოვალო', 'მოვალო', 1)
    expect(checkNote(['ნინომ თქვა, ხვალ მოვალო', ...fill]).checks[1]).toBe(true)
    const same = Array(6).fill('თურმე ტორტი ბომბორას შეუჭამია') as string[]
    expect(checkNote(same).marks).toEqual([false, false, false])
    expect(checkNote(['აბგ დევ', 'ზზზ თთთ', 'კკკ ლლლ', 'მმმ ნნნ', 'ოოო პპპ']).marks).toEqual([false, false, false])
    expect(checkNote(['თურმე ტორტი ბომბორას შეუჭამია', 'ნინომ თქვა, რომ კატას ეძინა', 'ბომბორას უნდა ეთქვა', 'ეს სიმართლეა']).marks.filter(Boolean)).toHaveLength(2)
  })
})

describe('ответ не выдают ни место, ни картинка', () => {
  it('верный вариант за много сидов встаёт на каждое место примерно поровну', () => {
    const at: Record<string, number[]> = {}
    for (let s = 1; s <= 600; s++) for (const t of buildB2Exam(s * 7919, 0)) if (t.type === 'pick') { const n = 'says' in t ? t.says.length : 'stations' in t ? t.stations.length : 'cells' in t ? t.cells.length : 'people' in t ? t.people.length : 'doors' in t ? t.doors.length : t.pics.length; (at[t.kind] ??= Array(n).fill(0))[t.answer]++ }
    expect(Object.keys(at)).toHaveLength(8)
    for (const [k, xs] of Object.entries(at)) { const mean = xs.reduce((a, b) => a + b) / xs.length; for (const x of xs) { expect(x, k).toBeGreaterThan(mean * 0.65); expect(x, k).toBeLessThan(mean * 1.35) } }
  })
  it('все картинки одного задания разные: двух верных ответов нет', () => {
    for (let s = 1; s <= 20; s++) {
      const diff = (xs: string[], id: string) => expect(new Set(xs).size, id).toBe(xs.length)
      for (const t of allB2TasksOf('r-fold', s) as Extract<B2Task, { kind: 'r-fold' }>[]) diff(t.pics.map((p) => foldSvg(p.scene, p.sub)), t.id)
      for (const t of allB2TasksOf('s-court', s)) if (t.type === 'pick' && 'pics' in t && t.kind === 's-court') diff(t.pics.map((p) => evidenceSvg(p.art)), t.id)
      for (const t of allB2TasksOf('r-lineup', s) as Extract<B2Task, { kind: 'r-lineup' }>[]) diff(t.people.map((p) => JSON.stringify(p)), t.id)
      for (const t of allB2TasksOf('l-saw', s) as Extract<B2Task, { kind: 'l-saw' }>[]) diff(t.cells.map((c) => `${c.who}${c.seen}`), t.id)
    }
    for (const b of C.BLUFF) for (const x of b.says) if ('caught' in x && x.caught) expect(photoSvg(x.caught.art, x.who), `${b.id} ${x.who}`).not.toBe(photoSvg(x.honest.art, x.who))
  })
})

describe('озвучка', () => {
  it('список своих записей не отстал (EXAM_B2_CLIPS=1 — обновить)', () => {
    const mine = ownClips()
    if (process.env.EXAM_B2_CLIPS) {
      writeFileSync(resolve(__dirname, 'b2.clips.json'), JSON.stringify(mine, null, 1) + '\n')
      const short = Object.values(mine.audio).join('').length, long = STORIES.flatMap((s) => s.lines.map((l) => l.ka)).join('').length
      console.log(`озвучить: ${Object.keys(mine.audio).length} коротких — ${short} знаков; ${STORIES.length} длинных — ${long}; всего ${short + long}`)
    } else expect({ audio: DATA.AUDIO, voices: DATA.VOICES }).toEqual(mine)
  })
  it('у каждого пересказа в «телефоне» есть два голоса, врун не привязан к одному', () => {
    for (const d of C.CHAINS) {
      const liar = new Set<string>()
      for (let s = 1; s <= 30; s++) { const t = allB2TasksOf('l-chain', s).find((x) => x.id === `l-chain:${d.id}`) as Extract<B2Task, { kind: 'l-chain' }>; liar.add(t.says[t.answer].face); expect(new Set(t.says.map((x) => x.face)).size).toBe(4) }
      expect(liar.size, d.id).toBeGreaterThanOrEqual(2)
    }
  })
  it('все записи на месте', () => {
    const urls = new Set<string>()
    const add = (u?: string) => { if (u) urls.add(u) }
    for (let s = 1; s <= 40; s++) for (const k of KINDS) for (const t of allB2TasksOf(k, s)) { add(t.audio); if (t.kind === 'l-chain' || t.kind === 'l-bluff') t.says.forEach((x) => add(x.audio)); if (t.kind === 'l-radio') t.stations.forEach((x) => add(x.audio)) }
    for (const s of STORIES) { add(`/audio/exam-b2/story-${s.id}.m4a`); add(`/audio/exam-b2/story-${s.id}.json`) }
    expect([...urls].filter((u) => !existsSync(PUBLIC + u))).toEqual([])
  })
})
