import { skillsLine } from '../course/skills'
import type { CatalogDto, ModuleDto } from '../types'

// Курс как одна линия для карты: десять ступеней программы (лестница владельца от 02.12.2026) и четыре арки-рубежа.
// Станция собирается из настоящих модулей каталога: «свои» модули дают уроки-дома, прежние модули (грамматика,
// лексика) стоят на улице станции отдельными домами — «старыми темами». Ни один модуль каталога не пропадает:
// чего нет в таблице ниже, ложится на станцию FALLBACK_STATION и попадает в `unplaced` (см. тест line.test.ts).
//
// Названия станций и грузинские подписи — из прототипа (motion-lab …/course/_shared/line.js), подписи старых тем —
// из ModuleMap.tsx. Новых грузинских слов здесь не добавлять.

/** n — номер урока внутри своего модуля: у второго модуля станции счёт начинается заново. */
export interface LineLesson { key: string; moduleId: string; moduleTitle: string; learn?: string; n: number; lessonId: number; title: string; passed: boolean }
export interface LineExit { id: string; title: string; ka: string; done: number; total: number }
export interface LineStation {
  kind: 'station'
  id: string
  n: number
  title: string
  ka: string
  /** «Что я смогу» — одна строка карточки станции. */
  can: string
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
  // Собственные уроки «Города» — модули «По городу» (city), «Кафе и рынок» (city-food) и «Дом и адрес» (city-home); прежние темы стоят на улице рядом.
  st('city', 4, 'Город', 'ქალაქი', 'доеду на такси и закажу в кафе', ['city', 'city-food', 'city-home'], ['cases', 'postpositions', 'cafe', 'taxi', 'shopping', 'adjectives']),
  // Модули A2.2 и A2.3 вписаны заранее: станция откроется сама, когда модуль появится в каталоге с уроками.
  st('past', 5, 'Что было', 'გუშინ', 'расскажу, что делал вчера', ['past-yesterday', 'past-who', 'past-weekend'], ['aorist', 'verb-classes']),
  st('plans', 6, 'Планы и просьбы', 'ხვალ', 'договорюсь о встрече', ['plans-tomorrow', 'plans-requests', 'plans-directions', 'plans-doctor'], ['future-tense', 'imperative', 'preverbs', 'doctor', 'emergency']),
  { exam: 'A2' },
  st('before', 7, 'Как было раньше', 'ადრე', 'расскажу, как жил раньше', [], ['imperfect', 'verbs-of-movement']),
  st('if', 8, 'Если бы…', 'თუ', 'порассуждаю «а если бы»', [], ['conditionals', 'version-vowels']),
  { exam: 'B1' },
  st('say', 9, 'Говорят, что…', 'ამბობენ', 'перескажу новости и слухи', [], ['pronoun-declension']),
  st('mind', 10, 'Моё мнение', 'ჩემი აზრი', 'поспорю и прочту газету', [], []),
  { exam: 'B2' },
]

/** Куда ложится модуль, которого нет в таблице: текущий передний край курса. */
export const FALLBACK_STATION = 'city'
/** Не модули курса: у личного словаря своя вкладка, «welcome» — разовое знакомство. */
const NOT_COURSE: ReadonlySet<string> = new Set(['my-vocabulary', 'vocabulary', 'welcome'])

/** Грузинские подписи модулей — как в шапке ModuleMap.tsx. */
const GEO_LABELS: Record<string, string> = {
  'postpositions': 'თანდებულები', 'adjectives': 'ზედსართავები', 'verb-classes': 'ზმნის კლასები', 'version-vowels': 'ვერსია',
  'preverbs': 'პრევერბები', 'imperfect': 'უწყვეტელი', 'aorist': 'წყვეტილი', 'pronoun-declension': 'ბრუნვა',
  'conditionals': 'პირობითი', 'imperative': 'ბრძანება', 'verbs-of-movement': 'ზმნები', 'cases': 'ბრუნვები',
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

/** Рубежи, которые уже можно сдавать: у их арок на карте есть кнопка. Остальные экзамены ещё готовятся. */
export const OPEN_EXAMS: readonly string[] = ['A1', 'A2']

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

  const line: LineItem[] = [{ kind: 'start', id: 'start', title: 'Старт' }]
  for (const d of COURSE_LINE) {
    if ('exam' in d) {
      line.push({ kind: 'exam', id: `exam-${d.exam}`, code: d.exam, passed: level <= lastPassed })
      level++
      continue
    }
    const closed = level <= lastPassed
    const forced = overrides.forced?.[d.id]
    const lessons: LineLesson[] = d.main.flatMap((id) => {
      const m = byId.get(id)
      if (!m) return []
      const done = new Set(completedLessons[id] ?? [])
      return m.lessons.map((l, i) => {
        const key = lessonKey(id, l.id)
        return { key, moduleId: id, moduleTitle: m.title, learn: skillsLine(id) ?? undefined, n: i + 1, lessonId: l.id, title: l.title, passed: closed || (forced ? key !== forced.except : done.has(l.id)) }
      })
    })
    const open = lessons.length > 0
    // старые темы стоят на улице только у станций без своих уроков: где есть новые уроки, старые не показываем (решение юзера 11.12)
    const olds = open ? [] : [...d.old, ...(d.id === FALLBACK_STATION ? unplaced : [])]
    const exits = olds.flatMap((id) => { const m = byId.get(id); return m ? [exit(m)] : [] })
    const done = lessons.filter((l) => l.passed).length
    line.push({
      kind: 'station', id: d.id, n: d.n, title: d.title, ka: d.ka, can: d.can,
      state: open ? 'open' : 'building',
      // у станции без своих уроков «один урок впереди»: движку нужен ненулевой знаменатель, а пройденной она не считается
      done: open ? done : closed ? 1 : 0, total: open ? lessons.length : 1,
      lessons, exits,
    })
  }
  return { line, unplaced }
}

/** Станция, для которой модуль — свой (его уроки стоят домами на её улице), а не старая тема. */
export function ownStationOf(moduleId: string): string | null {
  for (const d of COURSE_LINE) if (!('exam' in d) && d.main.includes(moduleId)) return d.id
  return null
}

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
