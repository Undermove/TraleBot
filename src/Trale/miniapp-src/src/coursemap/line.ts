import { partSkills, skillsLine } from '../course/skills'
import type { CatalogDto, ModuleDto } from '../types'
import { B1_MODULES, B2_MODULES } from '../lessonkit/modules'

// Курс как одна линия для карты: двенадцать ступеней программы (лестница владельца от 02.12.2026; у B1 три ступени — план B1 от 20.12.2026, у B2 тоже три — концепция B2 от 24.12.2026) и четыре арки-рубежа.
// Станция собирается из настоящих модулей каталога: «свои» модули дают уроки-дома, прежние модули (грамматика,
// лексика) стоят на улице станции отдельными домами — «старыми темами». Ни один модуль каталога не пропадает:
// чего нет в таблице ниже, ложится на станцию FALLBACK_STATION и попадает в `unplaced` (см. тест line.test.ts).
//
// Остановки (13.12.2026): станция программы с большими модулями делится на несколько остановок по ~10–15 уроков, чтобы кружок
// закрывался за одну-две недели при уроке в день. Модуль режется ровными кусками (STOP_MAX), остановка — это модуль или его часть.
// Первая остановка носит id станции (на него завязаны память карты, аналитика и сценарии), следующие — `${id}-2`, `${id}-3`…
// Уроки, их порядок и счёт внутри модуля (n) не меняются: меняется только то, на какой точке карты стоит урок.
//
// Названия станций и грузинские подписи — из прототипа (motion-lab …/course/_shared/line.js), подписи старых тем —
// из ModuleMap.tsx. Новых грузинских слов здесь не добавлять.

/** n — номер урока внутри своего модуля: у второго модуля станции счёт начинается заново. */
export interface LineLesson { key: string; moduleId: string; moduleTitle: string; learn?: string; n: number; lessonId: number; title: string; passed: boolean }
export interface LineExit { id: string; title: string; ka: string; done: number; total: number }
export interface LineStation {
  kind: 'station'
  /** id остановки: у первой остановки станции — id станции, у следующих — `${station}-2`, `${station}-3`… */
  id: string
  /** Станция программы (строка COURSE_LINE), к которой относится остановка. */
  program: string
  /** Номер остановки по всей линии — цифра на кружке. */
  n: number
  /** У станции из одной остановки — название станции; иначе — модуль остановки («Кафе и рынок») или его часть («Привет и имя», см. PART_TITLES). */
  title: string
  /** Часть разрезанного модуля, у которой есть своё название (PART_TITLES): `${moduleId}#${номер части с 1}`; по нему же иконка (stationArt.ts). */
  part: string | null
  ka: string
  /** «Что я смогу» — одна строка карточки станции. */
  can: string
  /** Чему научится человек на этой точке (её часть модуля): «Научишься: …» / «Уже умеешь: …» на карточке. Пусто — строка станции (can). */
  learn: string[]
  /** open — у станции есть свои уроки; building — своих уроков нет, её уроки — темы на её улице (exits). Вид на карте одинаковый. */
  state: 'open' | 'building'
  done: number
  total: number
  lessons: LineLesson[]
  exits: LineExit[]
}
export interface LineExam { kind: 'exam'; id: string; code: string; passed: boolean }
export interface LineStart { kind: 'start'; id: 'start'; title: string }
export type LineItem = LineStart | LineStation | LineExam

interface StationDef { id: string; n: number; title: string; ka: string; can: string; main: string[]; old: string[] }
type Def = StationDef | { exam: string }

const st = (id: string, n: number, title: string, ka: string, can: string, main: string[], old: string[]): StationDef => ({ id, n, title, ka, can, main, old })

/** Станция → модули каталога. main — уроки самой станции (по порядку), old — «старые темы» на её улице. */
export const COURSE_LINE: Def[] = [
  st('read', 1, 'Читаю', 'ვკითხულობ', 'читаю вывески и меню', ['alphabet-progressive'], []),
  st('meet', 2, 'Знакомлюсь', 'გაცნობა', 'знакомлюсь и называю цены', ['intro', 'numbers'], ['pronouns']),
  st('day', 3, 'Мой день', 'ჩემი დღე', 'рассказываю про своё утро', ['my-day'], ['present-tense']),
  { exam: 'A1' },
  // Собственные уроки «Города» — модули «По городу» (city), «Кафе и рынок» (city-food), «Дом и адрес» (city-home) и «Что лучше?» (city-compare); прежние темы стоят на улице рядом.
  st('city', 4, 'Город', 'ქალაქი', 'доеду на такси и закажу в кафе', ['city', 'city-food', 'city-home', 'city-compare'], ['cafe', 'taxi', 'shopping', 'adjectives']),
  // Модули A2.2 и A2.3 вписаны заранее: станция откроется сама, когда модуль появится в каталоге с уроками.
  st('past', 5, 'Что было', 'გუშინ', 'расскажу, что делал вчера', ['past-yesterday', 'past-who', 'past-weekend'], ['aorist', 'verb-classes']),
  st('plans', 6, 'Планы и просьбы', 'ხვალ', 'договорюсь о встрече', ['plans-tomorrow', 'plans-requests', 'plans-directions', 'plans-doctor', 'plans-yard'], ['future-tense', 'imperative', 'preverbs', 'doctor', 'emergency']),
  { exam: 'A2' },
  // Модули B1 вписаны заранее (план B1, раздел 4.5): пока модуля нет в каталоге, станция стоит со старыми темами на улице.
  // Подпись новой станции «Нравится и нужно» — მომწონს (✔ Tatoeba #10852433, описание уровней geofl.ge).
  st('before', 7, 'Как было раньше', 'ადრე', 'расскажу, как жил раньше', ['before-child', 'before-suddenly', 'before-road'], ['imperfect', 'verbs-of-movement']),
  st('like', 8, 'Нравится и нужно', 'მომწონს', 'скажу, что нравится и что нужно', ['like-taste', 'like-feel', 'like-gift'], ['version-vowels']),
  st('if', 9, 'Если бы…', 'თუ', 'порассуждаю «а если бы»', ['if-then', 'if-dream', 'if-why'], ['conditionals']),
  { exam: 'B1' },
  // Модули B2 вписаны заранее (_plans/b2/00-concept.md), по тем же правилам. Подпись новой станции «Читаю настоящее» —
  // გაზეთი, «газета»: https://en.wiktionary.org/wiki/გაზეთი, Tatoeba #6681593 (https://tatoeba.org/sentences/show/6681593).
  st('say', 10, 'Говорят, что…', 'ამბობენ', 'перескажу новости и слухи', ['say-turns-out', 'say-never', 'say-told'], []),
  st('real', 11, 'Читаю настоящее', 'გაზეთი', 'прочитаю объявления и новости', ['real-which', 'real-signs', 'real-news'], []),
  st('mind', 12, 'Моё мнение', 'ჩემი აზრი', 'поспорю и докажу своё', ['mind-agree', 'mind-should', 'mind-debate'], []),
  { exam: 'B2' },
]

/** Больше стольких уроков на одной остановке не бывает: модуль длиннее делится на ровные части. */
export const STOP_MAX = 15
/** Модуль короче этого не стоит отдельной остановкой, если влезает к соседу слева: огрызков в 2–3 урока на карте нет. */
export const STOP_MIN = 10

/** Длины частей модуля из n уроков: ровные куски не длиннее STOP_MAX (31 → 11+10+10, 30 → 15+15, 11 → 11). */
export function stopSizes(n: number): number[] {
  const k = Math.max(1, Math.ceil(n / STOP_MAX)), base = Math.floor(n / k), extra = n % k
  return Array.from({ length: k }, (_, i) => base + (i < extra ? 1 : 0))
}

/**
 * Названия частей разрезанного модуля (18.12.2026): «Знакомство · 1», «Знакомство · 2» выглядели как баг, а учат части разному.
 * Название — правда про уроки части (порядок уроков — файлы Lessons/…/questionsN.json). Длина списка — ровно число частей
 * (stopSizes): поменяется разрез модуля — упадёт тест line.test.ts, а до правки карта вернётся к «Модуль · N».
 * Коротко: табличка на карте стоит рядом с кружком и на 360 px. Грузинских слов и латиницы здесь нет.
 */
export const PART_TITLES: Record<string, string[]> = {
  // 31 урок: 11 + 10 + 10. Уроки 1–11 — все 33 буквы по три; 12–21 — первые слова (да, нет, мама, дом, чай, один, два, десять…);
  // 22–31 — слова улицы и кафе (метро, кафе, кино, улица, хлеб, кофе, вода, сыр, деньги…)
  'alphabet-progressive': ['Все 33 буквы', 'Первые слова', 'Кафе и улица'],
  // 33 урока по 11: 1–11 привет, «как дела», «меня зовут», «приятно познакомиться»; 12–22 «откуда ты», «я живу в Тбилиси»,
  // «кем ты работаешь»; 23–33 мама и брат, «у меня есть», семейный альбом, «расскажи о себе», супра
  'intro': ['Привет и имя', 'Страна и работа', 'Семья и о себе'],
  // 30 уроков по 15: 1–15 утро по порядку, часы, «люблю / не люблю», «моё утро»; 16–30 еда, вечер дома, выходные, «как часто»
  'my-day': ['Утро и часы', 'Еда и выходные'],
}

/** Своё название части `part` (с нуля) модуля из `parts` частей; null — названия нет (или разрез модуля поменялся). */
export function partTitle(id: string, part: number, parts: number): string | null {
  const t = PART_TITLES[id]
  return parts > 1 && t?.length === parts ? t[part] : null
}

/** Куда ложится модуль, которого нет в таблице: текущий передний край курса. */
export const FALLBACK_STATION = 'city'
/** Не модули курса: у личного словаря своя вкладка, «welcome» — разовое знакомство. */
const NOT_COURSE: ReadonlySet<string> = new Set(['my-vocabulary', 'vocabulary', 'welcome'])

/** Грузинские подписи модулей — как в шапке ModuleMap.tsx. */
const GEO_LABELS: Record<string, string> = {
  'adjectives': 'ზედსართავები', 'verb-classes': 'ზმნის კლასები', 'version-vowels': 'ვერსია',
  'preverbs': 'პრევერბები', 'imperfect': 'უწყვეტელი', 'aorist': 'წყვეტილი',
  'conditionals': 'პირობითი', 'imperative': 'ბრძანება', 'verbs-of-movement': 'ზმნები',
  'pronouns': 'ნაცვალსახელები', 'present-tense': 'აწმყო', 'cafe': 'კაფე', 'taxi': 'ტაქსი', 'doctor': 'ექიმი',
  'shopping': 'მაღაზია', 'emergency': 'დახმარება',
}

/** Служебное состояние стенда (см. lab/labState.ts): в обычной сборке всегда пустое. */
export interface LineOverrides {
  /** Сданные рубежи: настоящие (см. withPassedExams) и «сданные» кнопкой на стенде. Сданный рубеж закрывает все станции до арки. */
  passedExams?: string[]
  /** Станции, закрытые кнопкой «кроме последнего урока»: все уроки пройдены, кроме except (null — пройдены все). */
  forced?: Record<string, { except: string | null }>
}

/** Рубежи, сданные по-настоящему (с сервера), вместе со служебными. except — рубеж, чей праздник карта ещё не сыграла: до него он «не сдан». */
export function withPassedExams(o: LineOverrides, passed: Record<string, string> | undefined, except: string | null = null): LineOverrides {
  return { ...o, passedExams: [...new Set([...(o.passedExams ?? []), ...Object.keys(passed ?? {}).filter((c) => c !== except)])] }
}

/** «Рубеж B1» открывается, когда готовы все девять модулей B1 (без soon и с уроками): экзамен берёт задания из каждого. */
export const B1_EXAM_READY = B1_MODULES.every((m) => !m.soon && m.lessons > 0)
/** «Рубеж B2» собран: экран, задания и озвучка на месте. */
export const B2_EXAM_BUILT = true
/** Открывается сам, когда готовы и он, и все девять модулей B2. */
export const B2_EXAM_READY = B2_EXAM_BUILT && B2_MODULES.every((m) => !m.soon && m.lessons > 0)
/** Рубежи, которые уже можно сдавать: у их арок на карте есть кнопка. Остальные экзамены ещё готовятся. */
export const OPEN_EXAMS: readonly string[] = ['A1', 'A2', ...(B1_EXAM_READY ? ['B1'] : []), ...(B2_EXAM_READY ? ['B2'] : [])]

/** Модули станций до арки рубежа: сданный рубеж показывает их пройденными и в прежнем списке курса. */
export function modulesBeforeExam(code: string): string[] {
  const ids: string[] = []
  for (const d of COURSE_LINE) {
    if ('exam' in d) { if (d.exam === code) return ids; continue }
    ids.push(...d.main)
  }
  return []
}

export interface BuiltLine {
  line: LineItem[]
  /** Модули каталога, которых не было в таблице: они лежат старыми темами на станции FALLBACK_STATION. */
  unplaced: string[]
}

export const lessonKey = (moduleId: string, lessonId: number) => `${moduleId}:${lessonId}`

export function buildLine(catalog: CatalogDto, completedLessons: Record<string, number[]>, overrides: LineOverrides = {}): BuiltLine {
  const course = catalog.modules.filter((m) => m.lessons.length > 0 && !NOT_COURSE.has(m.id))
  const byId = new Map<string, ModuleDto>(course.map((m) => [m.id, m]))
  const placed = new Set<string>()
  COURSE_LINE.forEach((d) => { if (!('exam' in d)) [...d.main, ...d.old].forEach((id) => placed.add(id)) })
  const unplaced = course.filter((m) => !placed.has(m.id)).map((m) => m.id)
  const doneIn = (m: ModuleDto) => { const done = new Set(completedLessons[m.id] ?? []); return m.lessons.filter((l) => done.has(l.id)).length }
  const exit = (m: ModuleDto): LineExit => ({ id: m.id, title: m.title, ka: GEO_LABELS[m.id] ?? '', done: doneIn(m), total: m.lessons.length })

  // сданный рубеж закрывает все станции до своей арки — и до арок перед ним
  const passed = new Set(overrides.passedExams ?? [])
  const codes = COURSE_LINE.flatMap((d) => ('exam' in d ? [d.exam] : []))
  const lastPassed = Math.max(-1, ...codes.map((c, i) => (passed.has(c) ? i : -1)))
  let level = 0
  let stopN = 0

  const line: LineItem[] = [{ kind: 'start', id: 'start', title: 'Старт' }]
  for (const d of COURSE_LINE) {
    if ('exam' in d) {
      line.push({ kind: 'exam', id: `exam-${d.exam}`, code: d.exam, passed: level <= lastPassed })
      level++
      continue
    }
    const closed = level <= lastPassed
    // остановки станции: каждый свой модуль — одна или несколько ровных частей подряд
    const stops: { title: string; part: string | null; lessons: LineLesson[]; learn: string[] }[] = []
    for (const id of d.main) {
      const m = byId.get(id)
      if (!m) continue
      const done = new Set(completedLessons[id] ?? [])
      const all = m.lessons.map((l, i): LineLesson => ({ key: lessonKey(id, l.id), moduleId: id, moduleTitle: m.title, learn: skillsLine(id) ?? undefined, n: i + 1, lessonId: l.id, title: l.title, passed: done.has(l.id) }))
      const prev = stops[stops.length - 1]
      if (prev && all.length < STOP_MIN && prev.lessons.length + all.length <= STOP_MAX) { prev.title = `${prev.title} и ${m.title}`; prev.lessons.push(...all); prev.learn.push(...(partSkills(id, 0, 1) ?? [])); continue }
      const sizes = stopSizes(all.length)
      let from = 0
      sizes.forEach((size, k) => {
        const named = partTitle(id, k, sizes.length)
        stops.push({ title: named ?? (sizes.length > 1 ? `${m.title} · ${k + 1}` : m.title), part: named ? `${id}#${k + 1}` : null, lessons: all.slice(from, from + size), learn: [...(partSkills(id, k, sizes.length) ?? [])] })
        from += size
      })
    }
    // старые темы стоят на улице только у станций без своих уроков: где есть новые уроки, старые не показываем (решение юзера 11.12)
    if (stops.length) {
      stops.forEach((stop, k) => {
        const id = k ? `${d.id}-${k + 1}` : d.id
        const forced = overrides.forced?.[id]
        const lessons = stop.lessons.map((l) => ({ ...l, passed: closed || (forced ? l.key !== forced.except : l.passed) }))
        line.push({
          kind: 'station', id, program: d.id, n: ++stopN, title: stops.length > 1 ? stop.title : d.title, part: stops.length > 1 ? stop.part : null, ka: d.ka, can: d.can, learn: stop.learn,
          state: 'open', done: lessons.filter((l) => l.passed).length, total: lessons.length, lessons, exits: [],
        })
      })
      continue
    }
    // станция без своих уроков: одна остановка, её уроки — старые темы на улице
    const olds = [...d.old, ...(d.id === FALLBACK_STATION ? unplaced : [])]
    const exits = olds.flatMap((id) => { const m = byId.get(id); return m ? [exit(m)] : [] })
    line.push({
      kind: 'station', id: d.id, program: d.id, n: ++stopN, title: d.title, part: null, ka: d.ka, can: d.can, learn: [],
      state: 'building',
      // у станции без своих уроков «один урок впереди»: движку нужен ненулевой знаменатель, а пройденной она не считается
      done: closed ? 1 : 0, total: 1,
      lessons: [], exits,
    })
  }
  return { line, unplaced }
}

/** Станция, для которой модуль — свой (его уроки стоят домами на её улице), а не старая тема. Её id — это id её первой остановки. */
export function ownStationOf(moduleId: string): string | null {
  for (const d of COURSE_LINE) if (!('exam' in d) && d.main.includes(moduleId)) return d.id
  return null
}

/** Остановка, на чьей улице стоит этот урок: длинный модуль разложен по нескольким улицам, и урок 21 «Знакомства» — на второй. */
export const stopOfLesson = (line: LineItem[], moduleId: string, lessonId: number): string | null =>
  stationsOf(line).find((s) => s.lessons.some((l) => l.key === lessonKey(moduleId, lessonId)))?.id ?? null

export const stationsOf = (line: LineItem[]) => line.filter((x): x is LineStation => x.kind === 'station')

/** Все модули, до которых можно дойти с карты: уроками станции или домом «старая тема». */
export function reachableModules(line: LineItem[]): Set<string> {
  const ids = new Set<string>()
  for (const s of stationsOf(line)) { s.lessons.forEach((l) => ids.add(l.moduleId)); s.exits.forEach((x) => ids.add(x.id)) }
  return ids
}

/** На улице какой станции стоит модуль. */
export function stationOfModule(line: LineItem[], moduleId: string): LineStation | null {
  return stationsOf(line).find((s) => s.lessons.some((l) => l.moduleId === moduleId) || s.exits.some((x) => x.id === moduleId)) ?? null
}
