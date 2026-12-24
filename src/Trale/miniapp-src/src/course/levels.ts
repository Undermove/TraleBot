import type { ModuleDto } from '../types'
import { modulesBeforeExam, OPEN_EXAMS } from '../coursemap/line'

// Курс по уровням A1 → A2 → B1 → B2. Уровень делится на ступени-умения (roadmap курса);
// пройденная ступень — ранг (A1.2), все ступени уровня — уровень (A1).
// Уровни и ступени — те же, что на карте курса (coursemap/line.ts): уровень кончается аркой-рубежом,
// ступень — станция. Совпадение держит тест levels.test.ts.
// В ступени сначала её собственные модули (ids) — по ним считается ступень, ранг и уровень, их же проверяет
// экзамен-рубеж. Потом прежние модули на ту же тему (old): они открыты, но в счёт не идут. У ступени,
// собственных модулей которой ещё нет, считаются прежние. Порядок фиксированный.
// Сданный рубеж закрывает собственные модули всех ступеней до него («по рубежу»), как на карте.
// Уровень, у которого есть экзамен-рубеж, даётся только сдачей рубежа: уроки доводят до последнего ранга ступени
// (A1.3), дальше — «ступени пройдены — сдай рубеж». Рубеж ещё закрыт (нет в OPEN_EXAMS) — «ступени пройдены», без приглашения.
// Уровни — примерный ориентир по общей шкале, не сертификат.

export interface StepDef {
  code: string
  title: string
  /** Что человек научится делать — первая строка идёт в заголовок ступени. */
  learn: string[]
  /** Живая фраза ступени: только из проверенных фраз курса. */
  say?: [string, string]
  /** Собственные модули ступени: по ним считается ступень. */
  ids: string[]
  /** Прежние модули на ту же тему: открыты всегда, в счёт идут, только пока у ступени нет собственных. */
  old?: string[]
}

export interface LevelDef {
  code: string
  name: string
  can: string
  accent: 'navy' | 'ruby' | 'ink' | 'deep'
  steps: StepDef[]
}

export const LEVELS: LevelDef[] = [
  {
    code: 'A1', name: 'Первые шаги', can: 'читаю, знакомлюсь, рассказываю о себе', accent: 'navy',
    steps: [
      { code: 'A1.1', title: 'Читаю', ids: ['alphabet-progressive'],
        learn: ['читать вывески, меню и названия улиц', 'печатать по-грузински', 'узнавать каждую букву на слух'] },
      { code: 'A1.2', title: 'Знакомлюсь', ids: ['intro', 'numbers'], old: ['pronouns'], say: ['საიდან ხარ?', 'откуда ты?'],
        learn: ['представиться и спросить имя', 'понять, откуда человек', 'понять цену и номер на слух', 'я, ты, мой, твой без путаницы'] },
      { code: 'A1.3', title: 'Мой день', ids: ['my-day'], old: ['present-tense'], say: ['შვიდ საათზე ვიღვიძებ', 'просыпаюсь в семь часов'],
        learn: ['рассказать, как проходит твой день', 'назвать время: «в семь часов»', 'быть, иметь, делать в настоящем'] },
    ],
  },
  {
    code: 'A2', name: 'Живу в Грузии', can: 'город, вчера и завтра', accent: 'ruby',
    steps: [
      { code: 'A2.1', title: 'Город', ids: ['city', 'city-food', 'city-home', 'city-compare'], old: ['taxi', 'cafe', 'shopping', 'postpositions', 'cases', 'adjectives'], say: ['სად არის ბანკი?', 'где банк?'],
        learn: ['объяснить таксисту, куда ехать', 'заказать в кафе и купить на рынке', 'сказать, где и откуда: в, на, из'] },
      // Собственные модули A2.2 и A2.3 вписаны заранее: пока модуля нет в каталоге (или в нём нет уроков), он не
      // показывается и в счёт не идёт — ступень считается по прежним модулям.
      { code: 'A2.2', title: 'Что было', ids: ['past-yesterday', 'past-who', 'past-weekend'], old: ['aorist', 'verb-classes'],
        learn: ['рассказать, что сделал вчера', 'понять рассказ про прошлое'] },
      { code: 'A2.3', title: 'Планы и просьбы', ids: ['plans-tomorrow', 'plans-requests', 'plans-directions', 'plans-doctor'], old: ['future-tense', 'imperative', 'preverbs', 'doctor', 'emergency'],
        learn: ['сказать, что сделаешь завтра', 'попросить и предложить', 'объяснить врачу, что болит'] },
    ],
  },
  {
    code: 'B1', name: 'Свободный разговор', can: 'как было раньше, что нравится и «если бы»', accent: 'ink',
    // Собственные модули B1 вписаны заранее (план B1, раздел 4.5): пока модуля нет в каталоге, ступень считается по прежним.
    steps: [
      { code: 'B1.1', title: 'Как было раньше', ids: ['before-child', 'before-suddenly', 'before-road'], old: ['imperfect', 'verbs-of-movement'],
        learn: ['рассказать про детство и привычки', 'рассказать историю с «и тут вдруг»', 'рассказать про поездку'] },
      { code: 'B1.2', title: 'Нравится и нужно', ids: ['like-taste', 'like-feel', 'like-gift'], old: ['version-vowels'],
        learn: ['сказать, что нравится и что нужно', 'сказать, что холодно, жарко, хочется спать', 'сказать, для кого купил и приготовил'] },
      { code: 'B1.3', title: 'Если бы…', ids: ['if-then', 'if-dream', 'if-why'], old: ['conditionals'],
        learn: ['договориться «если…, то…»', 'помечтать «вот бы»', 'объяснить «потому что» и «чтобы»'] },
    ],
  },
  {
    code: 'B2', name: 'Пересказ и мнение', can: 'пересказываю новости, спорю, читаю газеты', accent: 'deep',
    // Собственные модули B2 вписаны заранее (_plans/b2/00-concept.md): пока их нет в каталоге, B2.1 считается по прежнему модулю, B2.2 и B2.3 — без счёта.
    steps: [
      { code: 'B2.1', title: 'Говорят, что…', ids: ['say-turns-out', 'say-never', 'say-told'], old: ['pronoun-declension'],
        learn: ['пересказать, что тебе рассказали', 'сказать «оказывается…»', 'рассказать, что пробовал и где ни разу не был'] },
      { code: 'B2.2', title: 'Читаю настоящее', ids: ['real-which', 'real-signs', 'real-news'],
        learn: ['читать объявления и новости', 'понять длинную фразу с «который»', 'разобрать табличку: закрыто, занято, продаётся'] },
      { code: 'B2.3', title: 'Моё мнение', ids: ['mind-agree', 'mind-should', 'mind-debate'],
        learn: ['спорить и соглашаться', 'сказать «надо было…» и дать совет', 'привести довод, пример и вывод'] },
    ],
  },
]

/** Что человек получит после модуля — одна короткая строка. */
export const MODULE_PROMISES: Record<string, string> = {
  'alphabet-progressive': 'Прочитаешь любую вывеску и меню',
  'intro': 'Познакомишься и расскажешь о себе',
  'numbers': 'Поймёшь цены и номера на слух',
  'pronouns': 'Я, ты, мой, твой без путаницы',
  'my-day': 'Расскажешь, как проходит твой день',
  'present-tense': 'Быть, иметь, делать: самые нужные глаголы',
  'city': 'Объяснишь таксисту, куда ехать',
  'city-food': 'Закажешь в кафе и купишь на рынке',
  'city-home': 'Назовёшь адрес, встретишь курьера, опишешь квартиру',
  'city-compare': 'Сравнишь цены, города и людей: дороже, больше, самый лучший',
  'past-yesterday': 'Расскажешь, где был и что делал вчера',
  'past-who': 'Скажешь, кто что сделал, и поймёшь рассказ про других',
  'past-weekend': 'Расскажешь про выходные: с кем, куда и как было',
  'plans-tomorrow': 'Скажешь, что сделаешь завтра, и договоришься о встрече',
  'plans-requests': 'Попросишь, предложишь и вежливо скажешь «не надо»',
  'plans-directions': 'Войти, выйти, подняться, спуститься, перейти',
  'plans-doctor': 'Объяснишь, что болит, и купишь лекарство',
  'before-child': 'Расскажешь, где жил, во что играл и что любил в детстве',
  'before-suddenly': 'Расскажешь историю: что происходило и что вдруг случилось',
  'before-road': 'Расскажешь про поездку: ехал, приехал, поднялся, вернулся',
  'like-taste': 'Скажешь, что тебе и другим нравится, нужно, помнится и забылось',
  'like-feel': 'Скажешь, что тебе холодно, хочется пить или страшно, и позаботишься о другом',
  'like-gift': 'Скажешь, для кого купил, приготовил, кому отправил и что подарил',
  'if-then': 'Договоришься «если…, то…» и скажешь, что надо сделать',
  'if-dream': 'Помечтаешь «вот бы…» и скажешь, что сделал бы',
  'if-why': 'Объяснишь причину и цель, скажешь «я думаю, что…»',
  'say-turns-out': 'Скажешь о том, чего сам не видел: «оказывается, кот съел сыр»',
  'say-never': 'Расскажешь, что пробовал, где бывал и чего ни разу не делал',
  'say-told': 'Передашь чужие слова и просьбы и ничего не переврёшь',
  'real-which': 'Опишешь: «тот, который…» — и разберёшь длинную фразу',
  'real-signs': 'Поймёшь таблички, объявления и инструкции: закрыто, занято, продаётся',
  'real-news': 'Поймёшь новости о погоде, городе, спорте и еде и перескажешь главное',
  'mind-agree': 'Согласишься или возразишь — и никого не обидишь',
  'mind-should': 'Скажешь «надо было…», пожалеешь о промахе и дашь совет',
  'mind-debate': 'Докажешь своё: мнение, причина, пример и вывод',
  'taxi': 'Налево, направо, остановите здесь',
  'cafe': 'Меню, заказ и счёт',
  'shopping': 'Спросишь, сколько стоит, и купишь',
  'postpositions': 'В, на, у, из: где и откуда',
  'cases': 'Поймёшь, почему слова меняют окончания',
  'adjectives': 'Большой, красивый, лучше всех',
  'aorist': 'Расскажешь, что сделал вчера',
  'verb-classes': 'Почему глаголы ведут себя по-разному',
  'future-tense': 'Скажешь, что сделаешь завтра',
  'imperative': 'Попросишь и скажешь, что сделать',
  'preverbs': 'Туда, сюда и до конца: приставки глаголов',
  'doctor': 'Объяснишь врачу, что болит',
  'emergency': 'Позовёшь на помощь, если что-то случилось',
  'imperfect': 'Расскажешь, что делал раньше и подолгу',
  'verbs-of-movement': 'Куда, откуда и зачем идёшь',
  'conditionals': 'Если пойдёшь… Если бы знал…',
  'version-vowels': 'Для себя или для кого-то: тонкость глагола',
  'pronoun-declension': 'Он, его, ему: местоимения во всех падежах',
}

/** Уровни, которые даёт только рубеж. От того, открыт ли рубеж, не зависит: пока он закрыт, уровень ждёт, а не выдаётся по урокам. */
export const EXAM_LEVELS: readonly string[] = ['A1', 'A2', 'B1', 'B2']
export const levelHasExam = (code: string) => EXAM_LEVELS.includes(code)

export interface ModuleState {
  module: ModuleDto; done: number; total: number
  /** Идёт в счёт ступени, ранга и уровня. Прежний модуль рядом с собственными — нет. */
  counted: boolean
  /** Закрыт сданным рубежом: уроки в прогресс никто не дописывал. */
  byExam: boolean
}
/** empty — у ступени пока нет ни одного модуля: она просто есть в лестнице, без пометок и без счёта. */
export type StepStatus = 'done' | 'now' | 'todo' | 'empty'
export interface StepState { def: StepDef; level: LevelDef; modules: ModuleState[]; done: number; total: number; status: StepStatus; isLast: boolean }
export interface LevelState {
  def: LevelDef; steps: StepState[]; done: number; total: number
  /** Уровень получен: рубеж сдан, а у уровня без экзамена — пройдены все ступени. */
  achieved: boolean
  hasExam: boolean
  /** Рубеж уже можно сдать. Закрыт — на экранах ни кнопки, ни приглашения, ни обещаний. */
  examOpen: boolean
  /** Все ступени пройдены уроками, рубеж ещё не сдан. Звать на него — только вместе с examOpen. */
  awaitsExam: boolean
}
export interface CourseState {
  levels: LevelState[]
  /** Ступень, на которой человек сейчас (первая непройденная). */
  current: StepState | null
  /** Последний полученный ранг подряд с начала курса: «A1.2» или уровень «A1» (уровень с экзаменом — только после рубежа). */
  rank: { code: string; title: string; step: StepState } | null
  /** Модуль, который продолжаем: начатый и непройденный в текущей ступени, иначе первый непройденный. */
  nextModuleId: string | null
  /** Сданные рубежи: код → дата (как отдаёт сервер в progress.passedExams). */
  passedExams: Record<string, string>
}

export function computeCourse(modules: ModuleDto[], completed: Record<string, number[]>, passedExams: Record<string, string> = {}, openExams: readonly string[] = OPEN_EXAMS): CourseState {
  const byId = new Map(modules.map((m) => [m.id, m]))
  // Тот же источник, что у карты и прежнего списка: модули станций до арки сданного рубежа.
  const closed = new Set(Object.keys(passedExams).flatMap((code) => modulesBeforeExam(code)))
  const levels: LevelState[] = LEVELS.map((def) => {
    const steps: StepState[] = def.steps.map((s, i) => {
      const present = (ids: string[]) => ids.map((id) => byId.get(id)).filter((m): m is ModuleDto => !!m && m.lessons.length > 0)
      const own = present(s.ids)
      const state = (m: ModuleDto, counted: boolean): ModuleState => {
        const byExam = counted && closed.has(m.id)
        const ids = new Set(m.lessons.map((l) => l.id))
        const done = byExam ? m.lessons.length : (completed[m.id] ?? []).filter((id) => ids.has(id)).length
        return { module: m, done: Math.min(done, m.lessons.length), total: m.lessons.length, counted, byExam }
      }
      const ms: ModuleState[] = [...own.map((m) => state(m, true)), ...present(s.old ?? []).map((m) => state(m, own.length === 0))]
      const counted = ms.filter((m) => m.counted)
      const total = counted.reduce((a, m) => a + m.total, 0)
      const done = counted.reduce((a, m) => a + m.done, 0)
      const status: StepStatus = total === 0 ? 'empty' : done >= total ? 'done' : 'todo'
      return { def: s, level: def, modules: ms, done, total, status, isLast: i === def.steps.length - 1 }
    })
    const total = steps.reduce((a, s) => a + s.total, 0)
    const done = steps.reduce((a, s) => a + s.done, 0)
    const stepsDone = steps.every((s) => s.status === 'done')
    const hasExam = levelHasExam(def.code)
    const achieved = hasExam ? def.code in passedExams : stepsDone
    return { def, steps, done, total, achieved, hasExam, examOpen: hasExam && openExams.includes(def.code), awaitsExam: hasExam && !achieved && stepsDone }
  })
  const all = levels.flatMap((l) => l.steps)
  const current = all.find((s) => s.status === 'todo') ?? null
  if (current) current.status = 'now'

  let rank: CourseState['rank'] = null
  for (const l of levels) {
    let broke = false
    for (const s of l.steps) {
      if (s.status === 'empty') continue
      if (s.status !== 'done') { broke = true; break }
      rank = { code: s.def.code, title: s.def.title, step: s }
    }
    if (broke) break
    if (l.achieved && rank) rank = { code: l.def.code, title: l.def.name, step: rank.step }
  }

  const pool = (current?.modules ?? []).filter((m) => m.counted)
  const next = pool.find((m) => m.done > 0 && m.done < m.total) ?? pool.find((m) => m.done < m.total) ?? null
  return { levels, current, rank, nextModuleId: next?.module.id ?? null, passedExams }
}

export function pct(done: number, total: number): number {
  return total ? Math.round((done / total) * 100) : 0
}

export function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10, m100 = n % 100
  if (m100 >= 11 && m100 <= 14) return many
  if (m10 === 1) return one
  if (m10 >= 2 && m10 <= 4) return few
  return many
}

export const lessonsWord = (n: number) => `${n} ${plural(n, 'урок', 'урока', 'уроков')}`

/** Ранг, который человек уже видел (праздник показываем один раз). */
const SEEN_KEY = 'course_rank_seen'
export function readSeenRank(): string | null | undefined {
  try { return localStorage.getItem(SEEN_KEY) } catch { return undefined }
}
export function writeSeenRank(code: string) {
  try { localStorage.setItem(SEEN_KEY, code) } catch { /* ignore */ }
}
