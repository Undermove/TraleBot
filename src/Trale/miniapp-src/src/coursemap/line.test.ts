import { describe, expect, it } from 'vitest'
import type { CatalogDto } from '../types'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { readFileSync } from 'node:fs'
import { PART_SKILLS } from '../course/skills'
import { B2_EXAM_BUILT, B2_EXAM_READY, OPEN_EXAMS, buildLine, COURSE_LINE, FALLBACK_STATION, PART_TITLES, modulesBeforeExam, ownStationOf, reachableModules, STOP_MAX, stationOfModule, stationsOf, stopSizes, withPassedExams } from './line'
import { hasPartArt, hasStationArt, partArtSvg } from './stationArt'
import { B1_MODULE_IDS as B1_IDS, B2_MODULES, B2_MODULE_IDS as B2_IDS } from '../lessonkit/modules'
import { examCodeOf } from '../exam/api'

// Список модулей берём из настоящего реестра бэкенда: появится новый модуль — тест проверит, что он виден с карты.
const registry: string = readFileSync(`${(globalThis as any).process.cwd()}/../MiniApp/ModuleRegistry.cs`, 'utf8')
// И модули из словаря, и модули «по файлам уроков» (ByLessonFiles): записи вида new("id", "Lessons/…", N).
const REGISTRY_IDS = [...registry.matchAll(/new\("([a-z0-9-]+)",\s*"Lessons\/[^"]+",\s*(\d+)\)/g)].map((m: RegExpMatchArray) => ({ id: m[1], lessons: +m[2] }))

const lessons = (n: number) => Array.from({ length: n }, (_, i) => ({ id: i + 1, title: `Урок ${i + 1}`, short: '', theory: { title: '', goal: '', blocks: [] } }))
const catalogOf = (mods: { id: string; lessons: number }[]): CatalogDto => ({
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [...mods.map((m) => ({ id: m.id, title: m.id, emoji: '', description: '', lessons: lessons(m.lessons) })),
    { id: 'my-vocabulary', title: 'Мой словарь', emoji: '', description: '', lessons: [] }],
} as unknown as CatalogDto)

describe('линия курса из каталога', () => {
  it('у каждой темы на карте есть иконка', () => {
    const { line } = buildLine(catalogOf(REGISTRY_IDS), {})
    for (const st of stationsOf(line)) expect(hasStationArt(st.lessons[0]?.moduleId ?? st.program), `${st.id} «${st.title}»`).toBe(true)
  })

  it('реестр модулей прочитан', () => {
    expect(REGISTRY_IDS.length).toBeGreaterThanOrEqual(24)
    expect(REGISTRY_IDS.map((m) => m.id)).toContain('alphabet-progressive')
  })

  it('каждый модуль каталога стоит в таблице; старые темы видны только на станциях без своих уроков', () => {
    const { line, unplaced } = buildLine(catalogOf(REGISTRY_IDS), {})
    const reachable = reachableModules(line)
    expect(unplaced).toEqual([])
    for (const st of stationsOf(line)) if (st.lessons.length) expect(st.exits, `на улице «${st.title}» остались старые темы`).toEqual([])
    // свои модули станций видны всегда, старые темы станций с новыми уроками — нет (решение юзера 11.12)
    for (const d of COURSE_LINE) if (!('exam' in d)) for (const id of d.main) if (REGISTRY_IDS.some((m) => m.id === id)) expect(reachable.has(id), id).toBe(true)
    expect(reachable.has('pronouns')).toBe(false)
    // Каждый модуль стоит ровно на одной станции (а его части — на её остановках подряд).
    const programOf = new Map<string, Set<string>>()
    for (const s of stationsOf(line)) for (const id of [...s.lessons.map((l) => l.moduleId), ...s.exits.map((x) => x.id)]) programOf.set(id, (programOf.get(id) ?? new Set()).add(s.program))
    for (const [id, ps] of programOf) expect(ps.size, id).toBe(1)
    // Личный словарь — не модуль курса.
    expect(reachable.has('my-vocabulary')).toBe(false)
  })

  it('уроков на карте столько же, сколько у видимых с карты модулей', () => {
    const { line } = buildLine(catalogOf(REGISTRY_IDS), {})
    const reachable = reachableModules(line)
    const onMap = stationsOf(line).reduce((s, st) => s + st.lessons.length + st.exits.reduce((a, x) => a + x.total, 0), 0)
    expect(onMap).toBe(REGISTRY_IDS.filter((m) => reachable.has(m.id)).reduce((s, m) => s + m.lessons, 0))
  })

  it('незнакомый модуль попадает в unplaced; на запасной станции свои уроки, поэтому на улицу он не встаёт', () => {
    const { line, unplaced } = buildLine(catalogOf([...REGISTRY_IDS, { id: 'brand-new', lessons: 3 }]), {})
    expect(unplaced).toEqual(['brand-new'])
    expect(stationsOf(line).find((s) => s.id === FALLBACK_STATION)!.lessons.length).toBeGreaterThan(0)
    expect(stationOfModule(line, 'brand-new')).toBeNull()
  })

  it('двенадцать станций по лестнице и четыре рубежа; большие станции идут несколькими остановками', () => {
    const { line } = buildLine(catalogOf(REGISTRY_IDS), {})
    expect([...new Set(stationsOf(line).map((s) => s.program))]).toEqual(['read', 'meet', 'day', 'city', 'past', 'plans', 'before', 'like', 'if', 'say', 'real', 'mind'])
    expect(line.filter((x) => x.kind === 'exam').map((x) => (x as any).code)).toEqual(['A1', 'A2', 'B1', 'B2'])
    expect(line.map((x) => x.kind === 'exam' ? x.code : x.id)).toEqual(['start',
      'read', 'read-2', 'read-3', 'meet', 'meet-2', 'meet-3', 'meet-4', 'day', 'day-2', 'A1',
      'city', 'city-2', 'city-3', 'city-4', 'past', 'past-2', 'past-3', 'plans', 'plans-2', 'plans-3', 'plans-4', 'A2',
      'before', 'before-2', 'before-3', 'like', 'like-2', 'like-3', 'if', 'if-2', 'if-3', 'B1',
      'say', 'say-2', 'say-3', 'real', 'real-2', 'real-3', 'mind', 'mind-2', 'mind-3', 'B2'])
    expect(stationsOf(line).map((s) => s.title)).toEqual([
      'Все 33 буквы', 'Первые слова', 'Кафе и улица', 'Привет и имя', 'Страна и работа', 'Семья и о себе', 'numbers', 'Утро и часы', 'Еда и выходные',
      'city', 'city-food', 'city-home', 'city-compare', 'past-yesterday', 'past-who', 'past-weekend', 'plans-tomorrow', 'plans-requests', 'plans-directions', 'plans-doctor',
      'before-child', 'before-suddenly', 'before-road', 'like-taste', 'like-feel', 'like-gift', 'if-then', 'if-dream', 'if-why',
      ...B2_IDS])
    // номер на кружке идёт по всей линии; грузинская подпись и «что я смогу» — от станции
    expect(stationsOf(line).map((s) => s.n)).toEqual(Array.from({ length: 38 }, (_, i) => i + 1))
    expect(stationsOf(line).filter((s) => s.program === 'city').map((s) => s.ka)).toEqual(['ქალაქი', 'ქალაქი', 'ქალაქი', 'ქალაქი'])
    expect(COURSE_LINE.length).toBe(16)
  })

  it('на остановке 10–15 уроков: модуль режется ровно, без огрызков; уроки и их порядок прежние', () => {
    expect(STOP_MAX).toBe(15)
    expect(stopSizes(31)).toEqual([11, 10, 10])
    expect(stopSizes(33)).toEqual([11, 11, 11])
    expect(stopSizes(30)).toEqual([15, 15])
    expect(stopSizes(15)).toEqual([15])
    expect(stopSizes(11)).toEqual([11])
    expect(stopSizes(2)).toEqual([2])
    expect(stopSizes(16)).toEqual([8, 8])
    const { line } = buildLine(catalogOf(REGISTRY_IDS), {})
    for (const s of stationsOf(line)) if (s.state === 'open') { expect(s.total, s.id).toBeLessThanOrEqual(15); expect(s.total, s.id).toBeGreaterThanOrEqual(10) }
    // уроки каждого модуля идут подряд, со своими номерами 1..N, ни один не потерян и не повторён
    for (const m of REGISTRY_IDS) {
      const ls = stationsOf(line).flatMap((s) => s.lessons).filter((l) => l.moduleId === m.id)
      if (ls.length) expect(ls.map((l) => l.n), m.id).toEqual(Array.from({ length: m.lessons }, (_, i) => i + 1))
    }
    // уроки одной остановки — из одного модуля
    for (const s of stationsOf(line)) expect(new Set(s.lessons.map((l) => l.moduleId)).size, s.id).toBeLessThanOrEqual(1)
  })

  it('каждая точка со своими уроками говорит, чему научит именно она; разбитый модуль — своей строкой на каждую часть', () => {
    const { line } = buildLine(catalogOf(REGISTRY_IDS), {})
    for (const st of stationsOf(line)) if (st.lessons.length) expect(st.learn.length, `${st.id}: нет «Научишься»`).toBeGreaterThan(0)
    for (const st of stationsOf(line)) if (!st.lessons.length) expect(st.learn).toEqual([])
    // части одного модуля учат разному
    for (const program of new Set(stationsOf(line).map((s) => s.program))) {
      const own = stationsOf(line).filter((s) => s.program === program && s.lessons.length).map((s) => s.learn.join('|'))
      expect(new Set(own).size, program).toBe(own.length)
    }
    // строки частей заданы ровно под то, на сколько частей режется модуль
    for (const [id, parts] of Object.entries(PART_SKILLS)) {
      const m = REGISTRY_IDS.find((r) => r.id === id)
      if (m) expect(stopSizes(m.lessons).length, id).toBe(parts.length)
    }
  })

  it('у каждой части разрезанного модуля своё название и своя иконка, внутри станции они не повторяются', () => {
    const { line } = buildLine(catalogOf(REGISTRY_IDS), {})
    // названия частей заданы ровно под нынешний разрез модуля: поменялся разрез — правь PART_TITLES и иконки
    for (const [id, titles] of Object.entries(PART_TITLES)) {
      const m = REGISTRY_IDS.find((r) => r.id === id)
      expect(m, `${id}: модуля нет в реестре`).toBeTruthy()
      expect(stopSizes(m!.lessons).length, id).toBe(titles.length)
    }
    const split = new Set(REGISTRY_IDS.filter((m) => stopSizes(m.lessons).length > 1).map((m) => m.id))
    expect([...split].sort()).toEqual(Object.keys(PART_TITLES).sort())
    for (const program of new Set(stationsOf(line).map((s) => s.program))) {
      const parts = stationsOf(line).filter((s) => s.program === program && s.lessons.length && split.has(s.lessons[0].moduleId))
      for (const s of parts) {
        expect(s.part, `${s.id}: у части нет ключа`).toBe(`${s.lessons[0].moduleId}#${parts.filter((p) => p.lessons[0].moduleId === s.lessons[0].moduleId).indexOf(s) + 1}`)
        expect(s.title, s.id).not.toMatch(/·\s*\d/)
        expect(s.title.length, `${s.id} «${s.title}» не влезет в табличку`).toBeLessThanOrEqual(16)
        expect(s.title, `${s.id}: латиница`).not.toMatch(/[A-Za-z]/)
        expect(s.title, `${s.id}: грузинские буквы`).not.toMatch(/[\u10A0-\u10FF]/)
        expect(hasPartArt(s.part!), `${s.id}: нет иконки части`).toBe(true)
      }
      const titles = stationsOf(line).filter((s) => s.program === program).map((s) => s.title)
      expect(new Set(titles).size, `${program}: названия повторяются`).toBe(titles.length)
      const arts = parts.map((s) => partArtSvg(s.part!))
      expect(new Set(arts).size, `${program}: иконки частей повторяются`).toBe(arts.length)
    }
    // разрез поменялся (модуль стал короче) — названий нет, карта показывает прежнее «Модуль · N», иконка — модуля
    const cut = stationsOf(buildLine(catalogOf([{ id: 'intro', lessons: 20 }]), {}).line).filter((s) => s.program === 'meet')
    expect(cut.map((s) => [s.title, s.part])).toEqual([['intro · 1', null], ['intro · 2', null]])
  })

  it('короткий модуль встаёт к соседу слева, если вместе не больше 15 уроков', () => {
    const small = buildLine(catalogOf([{ id: 'intro', lessons: 2 }, { id: 'numbers', lessons: 1 }]), {}).line
    expect(stationsOf(small).filter((s) => s.program === 'meet').map((s) => [s.id, s.title, s.total])).toEqual([['meet', 'Знакомлюсь', 3]])
    const mixed = buildLine(catalogOf([{ id: 'intro', lessons: 12 }, { id: 'numbers', lessons: 3 }, { id: 'my-day', lessons: 14 }]), {}).line
    expect(stationsOf(mixed).filter((s) => s.program === 'meet').map((s) => s.total)).toEqual([15])
    const big = buildLine(catalogOf([{ id: 'intro', lessons: 14 }, { id: 'numbers', lessons: 3 }]), {}).line
    expect(stationsOf(big).filter((s) => s.program === 'meet').map((s) => [s.title, s.total])).toEqual([['intro', 14], ['numbers', 3]])
  })

  it('остановка — та часть модуля, где стоит урок; станция модуля — его первая остановка', () => {
    const { line } = buildLine(catalogOf(REGISTRY_IDS), { 'alphabet-progressive': [1, 2, 12, 31] })
    const read = stationsOf(line).filter((s) => s.program === 'read')
    expect(read.map((s) => [s.lessons[0].n, s.lessons[s.lessons.length - 1].n])).toEqual([[1, 11], [12, 21], [22, 31]])
    expect(read.map((s) => s.done)).toEqual([2, 1, 1])
    expect(ownStationOf('alphabet-progressive')).toBe('read')
    expect(ownStationOf('city-food')).toBe('city')
    expect(stationsOf(line).some((s) => s.id === ownStationOf('city-food'))).toBe(true)
    expect(stationOfModule(line, 'city-food')!.id).toBe('city-2')
  })

  it('прогресс станции — настоящие пройденные уроки её модулей', () => {
    const { line } = buildLine(catalogOf(REGISTRY_IDS), { intro: [1, 2, 3], numbers: [1], pronouns: [1, 2], 'no-such': [1] })
    const meet = stationsOf(line).find((s) => s.id === 'meet')!
    expect(meet.state).toBe('open')
    expect(meet.total).toBe(11)
    expect(meet.done).toBe(3)
    expect(meet.lessons[0]).toMatchObject({ moduleId: 'intro', lessonId: 1, passed: true })
    const numbers = stationsOf(line).find((s) => s.id === 'meet-4')!
    expect(numbers).toMatchObject({ program: 'meet', title: 'numbers', total: 11, done: 1 })
    expect(numbers.lessons[0]).toMatchObject({ moduleId: 'numbers', lessonId: 1, passed: true })
    expect(meet.exits).toEqual([])
  })

  it('станция без своих уроков строится одной остановкой, её старые темы открыты; пройденной она не считается', () => {
    // модулей B1 в каталоге ещё нет: станции B1 стоят со старыми темами
    const noB1 = REGISTRY_IDS.filter((m) => !B1_IDS.includes(m.id))
    const { line } = buildLine(catalogOf(noB1), { imperfect: [1, 2, 3, 4, 5, 6] })
    const before = stationsOf(line).find((s) => s.id === 'before')!
    expect(before).toMatchObject({ state: 'building', program: 'before', title: 'Как было раньше', done: 0, total: 1, lessons: [] })
    expect(before.exits.map((x) => x.id)).toEqual(['imperfect', 'verbs-of-movement'])
    expect(before.exits[0]).toMatchObject({ done: 6, total: 6 })
    // новая станция «Нравится и нужно»: без своих модулей на улице «Для себя или для кого-то», «Если бы…» — без неё
    expect(stationsOf(line).find((s) => s.id === 'like')).toMatchObject({ state: 'building', title: 'Нравится и нужно', ka: 'მომწონს', lessons: [] })
    expect(stationsOf(line).find((s) => s.id === 'like')!.exits.map((x) => x.id)).toEqual(['version-vowels'])
    expect(stationsOf(line).find((s) => s.id === 'if')!.exits.map((x) => x.id)).toEqual(['conditionals'])
    // станция без единого модуля в каталоге — одна пустая остановка, карта не ломается
    const bare = buildLine(catalogOf(noB1.filter((m) => m.id !== 'version-vowels')), {}).line
    expect(stationsOf(bare).find((s) => s.id === 'like')).toMatchObject({ state: 'building', lessons: [], exits: [], done: 0, total: 1 })
  })

  it('модули B1 встают на свои станции по три, по порядку плана B1; частично собранный уровень не ломает линию', () => {
    expect(COURSE_LINE.flatMap((d) => ('exam' in d ? [] : d.main)).filter((id) => B1_IDS.includes(id))).toEqual(B1_IDS)
    expect(ownStationOf('before-child')).toBe('before')
    expect(ownStationOf('like-gift')).toBe('like')
    expect(ownStationOf('if-why')).toBe('if')
    // готов только первый модуль: «Как было раньше» — одна остановка со своими уроками, старые темы ушли с улицы
    const one = REGISTRY_IDS.filter((m) => !B1_IDS.includes(m.id) || m.id === 'before-child')
    const before = stationsOf(buildLine(catalogOf(one), {}).line).filter((s) => s.program === 'before')
    expect(before.map((s) => [s.state, s.total, s.exits.length])).toEqual([['open', 15, 0]])
  })

  it('модули B2 встают на станции «Говорят, что…», «Читаю настоящее» и «Моё мнение» по три, по порядку концепции', () => {
    expect(COURSE_LINE.flatMap((d) => ('exam' in d ? [] : d.main)).filter((id) => B2_IDS.includes(id))).toEqual(B2_IDS)
    expect(['say-told', 'real-which', 'mind-debate'].map(ownStationOf)).toEqual(['say', 'real', 'mind'])
  })

  it('пока модулей B2 нет в каталоге: три станции по одной остановке, прогресс, рубежи и прежние станции — как были', () => {
    const noB2 = REGISTRY_IDS.filter((m) => !B2_IDS.includes(m.id))
    const done = { 'alphabet-progressive': [1, 2], 'if-why': [1, 2, 3], 'pronoun-declension': [1, 2] }
    const { line, unplaced } = buildLine(catalogOf(noB2), done, { passedExams: ['B1'] })
    expect(unplaced).toEqual([])
    const b2 = stationsOf(line).filter((s) => ['say', 'real', 'mind'].includes(s.program))
    expect(b2.map((s) => [s.id, s.title, s.state, s.lessons.length, s.exits.map((x) => [x.id, x.done])])).toEqual([
      ['say', 'Говорят, что…', 'building', 0, [['pronoun-declension', 2]]],
      ['real', 'Читаю настоящее', 'building', 0, []],
      ['mind', 'Моё мнение', 'building', 0, []],
    ])
    // сданный B1 закрывает всё до своей арки и ничего после неё
    expect(line.filter((x) => x.kind === 'exam').map((x) => (x as any).passed)).toEqual([true, true, true, false])
    expect(b2.every((s) => s.done === 0)).toBe(true)
    expect(stationsOf(line).filter((s) => !b2.includes(s)).every((s) => s.done === s.total)).toBe(true)
    expect(modulesBeforeExam('B1').some((id) => B2_IDS.includes(id))).toBe(false)
    // готов один модуль новой станции — одна остановка со своими уроками
    const one = stationsOf(buildLine(catalogOf([...noB2, { id: 'real-signs', lessons: 15 }]), {}).line).filter((s) => s.program === 'real')
    expect(one.map((s) => [s.id, s.title, s.state, s.total])).toEqual([['real', 'Читаю настоящее', 'open', 15]])
  })

  it('стенд: сданный рубеж закрывает станции до арки, «кроме последнего урока» оставляет один урок', () => {
    const cat = catalogOf(REGISTRY_IDS)
    const a2 = buildLine(cat, {}, { passedExams: ['A2'] }).line
    expect(a2.filter((x) => x.kind === 'exam').map((x) => (x as any).passed)).toEqual([true, true, false, false])
    expect(stationsOf(a2).map((s) => s.done === s.total)).toEqual([...Array(20).fill(true), ...Array(18).fill(false)])
    const forced = buildLine(cat, {}, { forced: { 'day-2': { except: 'my-day:30' } } }).line
    const day = stationsOf(forced).find((s) => s.id === 'day-2')!
    expect(day.done).toBe(14)
    expect(day.lessons.filter((l) => !l.passed).map((l) => l.key)).toEqual(['my-day:30'])
    expect(stationsOf(forced).find((s) => s.id === 'day')!.done).toBe(0)
  })

  it('«Рубеж B2» открывается сам: экзамен собран и готовы все девять модулей B2', () => {
    const ready = B2_MODULES.every((m) => !m.soon && m.lessons > 0)
    expect(B2_EXAM_READY).toBe(B2_EXAM_BUILT && ready)
    expect(OPEN_EXAMS.includes('B2')).toBe(B2_EXAM_READY)
    // кнопка открывает свой рубеж, а не «Рубеж A1»
    for (const code of ['A1', 'A2', 'B1', 'B2']) expect(examCodeOf(code)).toBe(code)
    expect(examCodeOf(undefined)).toBe('A1')
  })

  it('настоящий рубеж A1: до арки — алфавит, знакомство, числа и «Мой день»; сдача закрывает станции, уроки не трогает', () => {
    expect(modulesBeforeExam('A1')).toEqual(['alphabet-progressive', 'intro', 'numbers', 'my-day'])
    const o = withPassedExams({ passedExams: ['A2'] }, { A1: '2026-12-09T10:00:00Z' })
    expect(o.passedExams!.sort()).toEqual(['A1', 'A2'])
    const { line } = buildLine(catalogOf(REGISTRY_IDS), {}, withPassedExams({}, { A1: '2026-12-09T10:00:00Z' }))
    expect(stationsOf(line).filter((s) => ['read', 'meet', 'day'].includes(s.program)).every((s) => s.done === s.total)).toBe(true)
    expect(stationsOf(line).find((s) => s.id === 'city')!.done).toBe(0)
    // пока карта не сыграла праздник, рубеж для неё «не сдан»
    expect(withPassedExams({}, { A1: 'x' }, 'A1').passedExams).toEqual([])
  })

  it('«Город»: «По городу», «Кафе и рынок», «Дом и адрес» и «Что лучше?» — четыре остановки станции, прежних тем на улице нет', () => {
    expect(REGISTRY_IDS.map((m) => m.id)).toEqual(expect.arrayContaining(['city', 'city-food']))
    const { line } = buildLine(catalogOf(REGISTRY_IDS), { city: [1, 2], 'city-food': [1] })
    const city = stationsOf(line).filter((s) => s.program === 'city')
    expect(city.map((s) => s.state)).toEqual(['open', 'open', 'open', 'open'])
    expect(city.map((s) => [...new Set(s.lessons.map((l) => l.moduleId))])).toEqual([['city'], ['city-food'], ['city-home'], ['city-compare']])
    expect(city.map((s) => [s.done, s.total])).toEqual([[2, 15], [1, 15], [0, 15], [0, 15]])
    expect(city.flatMap((s) => s.exits)).toEqual([])
    // рубеж A1 «Город» не закрывает и его модули не проверяет
    expect(modulesBeforeExam('A1')).not.toContain('city')
    const passed = buildLine(catalogOf(REGISTRY_IDS), {}, { passedExams: ['A1'] }).line
    expect(stationsOf(passed).find((s) => s.id === 'city')!.done).toBe(0)
  })
})
