import { permutations, seeded, shuffle, uniqBy, type Answer, type Rng } from './core'
import { PARTS_RULES, examClipId, hash, normText, plain, tokens, type LetterResult, type LetterWord } from './partsCore'
import { B2_DATA, has, ruOf } from './b2.modules'
import {
  ASK, BLUFF, CHAINS, COOL, COURT, DICT, EDIT, FOLDS, LINEUP, MAPS, NOTES, PAPERS, QUOTE, RADIO, REWIND, ROPE, SAW, STREET, TORN, TOWERS,
  type AskDef, type BluffDef, type ChainDef, type CoolDef, type CourtDef, type DictDef, type EditDef, type FoldDef, type Line, type LineupDef, type MapDef, type NoteDef,
  type PaperDef, type Photo, type Place, type QuoteDef, type RadioDef, type RewindDef, type RopeDef, type SawDef, type SawWho, type StreetDef, type TornDef, type TowerDef, type Whys,
} from './b2.content'
import { CAN, type Kind as PersonKind, type Neighbour } from '../b2/real-which/data'

// Логика экзамена «Рубеж B2» («Ключ от пекарни»): задания по сиду, проверка, объяснение ошибки. Без экрана (он в ExamB2Screen.tsx).
// Правила — общие с B1 (partsCore.ts), главные — на сервере: Application/Exams/CourseExamRules.cs, B2Spec.

export type B2Part = 'listen' | 'read' | 'write' | 'speak'
export type B2Kind =
  | 'l-map' | 'l-chain' | 'l-radio' | 'l-saw' | 'l-bluff'
  | 'r-pencil' | 'r-lineup' | 'r-street' | 'r-fold' | 'r-torn'
  | 'w-rewind' | 'w-quote' | 'w-dict' | 'w-edit' | 'w-refute'
  | 's-rope' | 's-cool' | 's-tower' | 's-court' | 's-ask'

export interface B2PartDef { id: B2Part; title: string; about: string; time: string; place: string; story: string }
export const B2_PARTS: readonly B2PartDef[] = [
  { id: 'listen', title: 'Слушаю', about: 'понимаю на слух', time: '8:00', place: 'двор', story: 'Утро. Бомбора потерял ключ от пекарни. Весь двор что-то видел. Текста не будет, только голоса.' },
  { id: 'read', title: 'Читаю', about: 'понимаю написанное', time: '13:00', place: 'город', story: 'Полдень. Город обклеен объявлениями, а кот уже выпустил газету. Верить ей или нет, решай сам.' },
  { id: 'write', title: 'Пишу', about: 'пишу по-грузински', time: '18:00', place: 'редакция', story: 'Вечер. Завтрашний номер верстаешь ты. Кот согласен не мешать.' },
  { id: 'speak', title: 'Говорю', about: 'спорю и защищаю', time: '22:00', place: 'двор', story: 'Ночь. Двор ищет виноватого. Гусь уже нашёл. Объясни ему, что он не прав.' },
]
/** Порядок экранов в части: сперва короткие, большое — третьим, потом снова короткие; заметка и суд — в конце. */
export const B2_PLAN: Readonly<Record<B2Part, readonly B2Kind[]>> = {
  listen: ['l-chain', 'l-saw', 'l-map', 'l-radio', 'l-bluff', 'l-chain', 'l-saw', 'l-radio', 'l-bluff', 'l-chain', 'l-radio', 'l-saw'],
  read: ['r-lineup', 'r-street', 'r-pencil', 'r-fold', 'r-lineup', 'r-street', 'r-torn', 'r-fold', 'r-street', 'r-lineup'],
  write: ['w-quote', 'w-rewind', 'w-edit', 'w-dict', 'w-rewind', 'w-quote', 'w-edit', 'w-rewind', 'w-dict', 'w-quote', 'w-edit', 'w-rewind', 'w-refute'],
  speak: ['s-ask', 's-rope', 's-tower', 's-cool', 's-ask', 's-rope', 's-ask', 's-cool', 's-rope', 's-court'],
}
/** Сколько отметок даёт один экран. */
export const MARKS: Readonly<Partial<Record<B2Kind, number>>> = { 'l-map': 4, 'r-pencil': 4, 'r-torn': 3, 'w-refute': 3, 's-tower': 3, 's-court': 4 }
export const B2_KIND_TITLES: Readonly<Record<B2Kind, string>> = {
  'l-map': 'Кто где был', 'l-chain': 'Испорченный телефон', 'l-radio': 'Поймай волну', 'l-saw': 'Видел или догадался', 'l-bluff': 'Хвастуны',
  'r-pencil': 'Красный карандаш', 'r-lineup': 'Который из них', 'r-street': 'Успеть до закрытия', 'r-fold': 'Кто кого', 'r-torn': 'Порванное письмо',
  'w-rewind': 'Надо было…', 'w-quote': 'Со слов', 'w-dict': 'Диктант по телефону', 'w-edit': 'Корректор', 'w-refute': 'Опровержение',
  's-rope': 'Канат', 's-cool': 'Остуди чайник', 's-tower': 'Башня', 's-court': 'Защита', 's-ask': 'Паспорт путешественника',
}
export const B2_RULES = PARTS_RULES
/** Секунд на сборку фразы: ответы B2 — 5–9 слов. */
export const SPEAK_SECONDS = 90

// ───────────────────────── Задания ─────────────────────────

interface Base<K extends B2Kind> {
  id: string; part: B2Part; kind: K; mod: string; prompt: string
  /** Верный ответ с переводом — после проверки. */
  right: Line[]
  audio?: string
  /** Соседние задания с одной группой — один экран и один ответ; n — номер отметки. */
  group?: string
  n?: number
}
/** Выбор одного: whys[i] — почему i-й не подходит (у верного пусто). */
interface Pick { type: 'pick'; answer: number; whys: string[] }
export type FaceId = 'bomb' | 'gran' | 'grand' | 'luka'
export interface ChainSay { face: FaceId; line: Line; audio: string }
export interface SawCell { who: SawWho; seen: boolean }
export interface Door { sign: string; note: string; signRu: string; ru: string; open: boolean }
export interface FoldPic { scene: string; sub: boolean }
export type ChainTask = Base<'l-chain'> & Pick & { first: Line; who: ChainDef['who']; says: ChainSay[] }
export type RadioTask = Base<'l-radio'> & Pick & { task: string; gist: string; stations: { line: Line; audio: string }[] }
export type SawTask = Base<'l-saw'> & Pick & { line: Line; act: string; thing: string; cells: SawCell[] }
export type BluffTask = Base<'l-bluff'> & Pick & { says: { who: SawWho; line: Line; photo: Photo; audio: string }[] }
export type LineupTask = Base<'r-lineup'> & Pick & { clues: Line[]; people: Neighbour[] }
export type StreetTask = Base<'r-street'> & Pick & { h: number; m: number; need: Line; doors: Door[] }
export type FoldTask = Base<'r-fold'> & Pick & { line: Line; pics: FoldPic[] }
export type EvidenceTask = Base<'s-court'> & Pick & { case: CourtDef; line: Line; pics: { art: string; ru: string }[] }
export type MapTask = Base<'l-map'> & { type: 'map'; def: MapDef }
export type PencilTask = Base<'r-pencil'> & { type: 'pencil'; def: PaperDef; order: number[]; lie: number }
export type TornTask = Base<'r-torn'> & { type: 'torn'; def: TornDef; order: number[] }
export type TowerTask = Base<'s-tower'> & { type: 'tower'; def: TowerDef; order: number[] }
export type NoteTask = Base<'w-refute'> & { type: 'note'; def: NoteDef }
export type WordTask = Base<'w-rewind' | 'w-quote' | 'w-dict'> & {
  type: 'type'; answer: string; also: string[]; known: Whys; why: string
  start?: string; bubble?: Line; who?: QuoteDef['who']; film?: Pick2<RewindDef>
}
type Pick2<T extends RewindDef> = { reel: T['reel']; hero: T['hero'] }
export type EditTask = Base<'w-edit'> & { type: 'fix'; words: string[]; at: number; answer: string; also: string[]; ru: string; known: Whys; why: string }
export type SayTask = Base<'s-rope' | 's-cool' | 's-ask' | 's-court'> & {
  type: 'build'; tiles: string[]; answers: string[][]; traps: Whys; seconds: number; ru: string
  foe?: Line; heat?: { case: string; hot: Line; id: string }; ask?: { q: Line; pass: string; page: AskDef['page'] }; case?: CourtDef; step?: number
}
export type PickTask = ChainTask | RadioTask | SawTask | BluffTask | LineupTask | StreetTask | FoldTask | EvidenceTask
export type B2Task = PickTask | MapTask | PencilTask | TornTask | TowerTask | NoteTask | WordTask | EditTask | SayTask

// ───────────────────────── Озвучка ─────────────────────────

const clips = new Map<string, string>()
for (const m of Object.values(B2_DATA)) for (const [key, text] of Object.entries(m.AUDIO)) if (!clips.has(plain(text))) clips.set(plain(text), `/audio/${m.id}/${key}.m4a`)
const own = new Map<string, { ka: string; voice: string }>()
/** Запись фразы: из модуля, если она там есть, иначе своя (public/audio/exam-b2/). */
export function clipOf(ka: string, voice = 'nino'): string {
  return clips.get(plain(ka)) ?? said(ka, voice)
}
/** Своя запись нужным голосом — даже если фраза есть в модуле: «телефон» и «хвастуны» говорят каждый за себя. */
function said(ka: string, voice: string): string {
  const id = voice === 'nino' ? examClipId(ka) : `${examClipId(ka)}-${voice}`
  own.set(id, { ka, voice })
  return `/audio/exam-b2/${id}.m4a`
}
/** Что озвучивает сам экзамен (b2.clips.json): обойти весь запас и собрать недостающее. */
export function ownClips(): { audio: Record<string, string>; voices: Record<string, string> } {
  for (const kind of Object.keys(KINDS) as B2Kind[]) for (let seed = 1; seed <= 40; seed++) allB2TasksOf(kind, seed)
  const all = [...own.entries()].sort(([a], [b]) => (a < b ? -1 : 1))
  return { audio: Object.fromEntries(all.map(([id, x]) => [id, x.ka])), voices: Object.fromEntries(all.filter(([, x]) => x.voice !== 'nino').map(([id, x]) => [id, x.voice])) }
}

// ───────────────────────── Порядок слов и плитки ─────────────────────────

/** Слова, которые стоят вплотную к следующему. */
const GLUE = new Set(['არ', 'უნდა', 'უფრო', 'ძალიან', 'ცოტა', 'არასდროს', 'ეს', 'კარგი', 'ბევრი', 'სუფთა', 'ტარხუნის', 'მე'])
/** Начала, которые не переставляются. */
const HEADS = ['მართალია', 'მართალი ხარ', 'თურმე', 'სიმართლე გითხრა', 'შეიძლება', 'მაგრამ', 'რომ', 'ასე რომ']
/** Длиннее — только один порядок. */
const MAX_UNITS = 4
/** Какие порядки слов засчитываются: внутри куска между знаками слова переставляются, сами куски и их начала — нет. */
export function answersOf(ka: string): string[][] {
  const parts = ka.split(/[,.!?]/).map((x) => plain(x)).filter(Boolean).map((part) => {
    const head = HEADS.filter((h) => part === h || part.startsWith(`${h} `)).sort((a, b) => b.length - a.length)[0] ?? ''
    const rest = part.slice(head.length).trim().split(' ').filter(Boolean), fixed = head ? head.split(' ') : []
    const units: string[][] = []
    let open = false
    for (const w of rest) { if (open) units[units.length - 1].push(w); else units.push([w]); open = GLUE.has(w) }
    return units.length > MAX_UNITS ? [[...fixed, ...rest]] : permutations(units).map((p) => [...fixed, ...p.flat()])
  })
  return uniqBy(parts.reduce<string[][]>((acc, v) => acc.flatMap((a) => v.map((x) => [...a, ...x])), [[]]), (a) => a.join(' '))
}

interface SayDef { id: string; right: Line; traps: Whys }
function say<K extends 's-rope' | 's-cool' | 's-ask' | 's-court'>(kind: K, d: SayDef, mod: string, prompt: string, ru: string, rng: Rng, more: Partial<SayTask> = {}): SayTask {
  const answers = answersOf(d.right.ka)
  // «но я за кошку» верно и без «я»
  if (d.id === 'r1') answers.push(...answersOf(d.right.ka.replace(' მე ', ' ')))
  return {
    id: `${kind}:${d.id}`, part: 'speak', kind, type: 'build', mod, prompt, ru, seconds: SPEAK_SECONDS, right: [d.right], answers, traps: d.traps,
    tiles: shuffle([...tokens(d.right.ka), ...Object.keys(d.traps).filter((k) => !k.includes('>'))], rng), ...more,
  }
}

// ───────────────────────── «Слушаю» ─────────────────────────

const SAW_RU: Record<SawWho, string> = { cat: 'кот', bomb: 'Бомбора', nino: 'Нино', gran: 'бабушка' }
const VOICE: Record<SawWho, string> = { cat: 'cat', bomb: 'bombora', nino: 'nino', gran: 'old' }
const FACES: readonly { face: FaceId; voice: string }[] = [{ face: 'bomb', voice: 'bombora' }, { face: 'gran', voice: 'old' }, { face: 'grand', voice: 'grand' }, { face: 'luka', voice: 'teller' }]
export const FACE_RU: Readonly<Record<FaceId, string>> = { bomb: 'Бомбора', gran: 'бабушка', grand: 'дедушка', luka: 'Лука' }

function lChain(d: ChainDef, rng: Rng): ChainTask[] {
  // каждую фразу читают двое из четырёх, поэтому голос не выдаёт вруна: он бывает и у одного, и у другого
  const lines = [d.ok[0], d.ok[1] ?? d.ok[0], d.bad, rng() < 0.5 ? d.ok[0] : d.ok[1] ?? d.ok[0]]
  const at = CHAINS.indexOf(d) + (rng() < 0.5 ? 0 : 2)
  const says = shuffle(lines.map((line, i) => ({ line, ...FACES[(at + i) % 4] })), rng).map((x) => ({ face: x.face, line: x.line, audio: said(x.line.ka, x.voice) }))
  const answer = says.findIndex((s) => s.line === d.bad)
  return [{
    id: `l-chain:${d.id}`, part: 'listen', kind: 'l-chain', type: 'pick', mod: 'say-told', prompt: 'Кто всё переврал?', first: d.first, who: d.who, audio: clipOf(d.first.ka, VOICE[d.who]),
    says, answer, right: [d.bad],
    whys: says.map((s, i) => (i === answer ? '' : `${s.line.ka} Тут всё верно${d.ok.length > 1 ? ': с хвостиком -ო и с რომ выходит одно и то же' : ''}. ${d.spoil}`)),
  }]
}
function lRadio(d: RadioDef, rng: Rng): RadioTask[] {
  const stations = shuffle([d.right, ...d.other], rng)
  return [{
    id: `l-radio:${d.id}`, part: 'listen', kind: 'l-radio', type: 'pick', mod: 'real-news', prompt: d.task, task: d.task, gist: d.gist, right: [d.right],
    stations: stations.map((line) => ({ line, audio: clipOf(line.ka) })), answer: stations.indexOf(d.right),
    whys: stations.map((s) => (s === d.right ? '' : `Тут другое: ${s.ka} «${s.ru.replace(/[.!]$/, '')}».`)),
  }]
}
function lSaw(d: SawDef, rng: Rng): SawTask[] {
  const cells = shuffle([d.who, d.other].flatMap((who) => [{ who, seen: true }, { who, seen: false }]), rng)
  const how = d.saw ? `${d.verb} говорит тот, кто сам видел` : `${d.verb} говорят по следам: «оказывается»`
  return [{
    id: `l-saw:${d.id}`, part: 'listen', kind: 'l-saw', type: 'pick', mod: 'say-turns-out', prompt: 'Что было у того, кто это сказал?', line: d.line, act: d.act, thing: d.thing, audio: clipOf(d.line.ka),
    cells, answer: cells.findIndex((c) => c.who === d.who && c.seen === d.saw), right: [d.line],
    whys: cells.map((c) => {
      const who = c.who === d.who ? '' : `Это ${SAW_RU[c.who]}, а во фразе ${SAW_RU[d.who]}.`
      const seen = c.seen === d.saw ? '' : `${how}.`
      return [who, seen].filter(Boolean).join(' ')
    }),
  }]
}
function lBluff(d: BluffDef, rng: Rng): BluffTask[] {
  // врать может любой, кто сказал «ни разу»: у каждого есть и честный снимок, и снимок, который его выдаёт
  const liar = shuffle(d.says.filter((s) => s.caught), rng)[0]
  const says = shuffle(d.says, rng).map((s) => ({ who: s.who, line: { ka: s.ka, ru: s.ru }, photo: s === liar ? s.caught! : s.honest, audio: said(s.ka, VOICE[s.who]) }))
  const answer = says.findIndex((s) => s.who === liar.who)
  return [{
    id: `l-bluff:${d.id}`, part: 'listen', kind: 'l-bluff', type: 'pick', mod: 'say-never', prompt: 'Кто врёт? Смотри в альбом', says, answer, right: [{ ka: liar.ka, ru: liar.ru }],
    whys: says.map((s, i) => (i === answer ? '' : `${s.line.ka} «${s.line.ru.replace(/\.|!$/, '')}». На снимке: ${s.photo.cap}. Всё сходится.`)),
  }]
}
const PLACE_RU: Readonly<Record<Place, string>> = { kitchen: 'кухня', yard: 'двор', window: 'у окна', roof: 'крыша', balcony: 'балкон', home: 'дом' }
export const PLACES: readonly Place[] = ['roof', 'balcony', 'window', 'home', 'kitchen', 'yard']
export const placeRu = (p: Place) => PLACE_RU[p]
export const WHO_RU: Readonly<Record<string, string>> = { ...SAW_RU, dog: 'собака' }
const lMap = (d: MapDef): MapTask[] => d.figs.map((f, n) => ({
  id: `l-map:${d.id}:${n}`, group: `l-map:${d.id}`, n, part: 'listen', kind: 'l-map', type: 'map', mod: 'mind-debate', prompt: 'Послушай и расставь всех так, как было', def: d, right: [d.lines[f.line]],
}))

// ───────────────────────── «Читаю» ─────────────────────────

function rPencil(d: PaperDef, rng: Rng): PencilTask[] {
  const order = shuffle(d.lines.map((_, i) => i), rng)
  // сперва выдумки про объявления, потом про новости: номер отметки = модуль
  const lies = d.lines.map((l, i) => ({ l, i })).filter((x) => x.l.lie).sort((a, b) => (a.l.mod === b.l.mod ? a.i - b.i : a.l.mod === 'real-signs' ? -1 : 1))
  return lies.map(({ l, i }, n) => ({
    id: `r-pencil:${d.id}:${n}`, group: `r-pencil:${d.id}`, n, part: 'read', kind: 'r-pencil', type: 'pencil', mod: l.mod!, prompt: 'В статье четыре выдумки. Вычеркни их', def: d, order, lie: i, right: [{ ka: l.ka, ru: l.ru }],
  }))
}
type Trait = 'do' | 'has' | 'did'
const GROUPS: readonly Trait[] = ['do', 'has', 'did']
const groupOf = (kind: PersonKind, t: string): Trait => GROUPS.find((g) => CAN[kind][g].includes(t))!
export const fits = (p: Neighbour, kind: string, t: string) => p.kind === kind && (p.do === t || p.has === t || p.did === t)
const allPeople: Neighbour[] = (Object.keys(CAN) as PersonKind[]).flatMap((kind) => CAN[kind].do.flatMap((a) => CAN[kind].has.flatMap((h) => CAN[kind].did.map((x) => ({ kind, do: a, has: h, did: x }))))).filter((p) => !(p.do === 'draw' && p.did === 'found'))
const personKey = (p: Neighbour) => `${p.kind}|${p.do}|${p.has}|${p.did}`
function rLineup(d: LineupDef, rng: Rng): LineupTask[] {
  const kind = d.kind as PersonKind
  const hero = { kind } as Neighbour
  for (const c of d.clues) hero[groupOf(kind, c.t)] = c.t
  // трое подходят под две улики из трёх: одну улику пропустил — ошибся окном
  const near = GROUPS.map((g) => ({ ...hero, [g]: shuffle(CAN[kind][g].filter((t) => t !== hero[g] && !(g === 'did' && t === 'found' && hero.do === 'draw')), rng)[0] ?? hero[g] })).filter((p) => personKey(p) !== personKey(hero))
  const rest = shuffle(allPeople.filter((p) => !d.clues.every((c) => fits(p, kind, c.t)) && !near.some((q) => personKey(q) === personKey(p))), rng)
  const same = rest.filter((p) => p.kind === kind).slice(0, 2), other = (Object.keys(CAN) as PersonKind[]).filter((k) => k !== kind)
  const crowd = other.flatMap((k) => rest.filter((p) => p.kind === k).slice(0, 2))
  const people = shuffle([hero, ...near, ...same, ...crowd].slice(0, 12), rng)
  return [{
    id: `r-lineup:${d.id}`, part: 'read', kind: 'r-lineup', type: 'pick', mod: 'real-which', prompt: 'Найди этого человека', clues: d.clues, people, answer: people.indexOf(hero), right: d.clues,
    whys: people.map((p) => {
      if (p === hero) return ''
      const miss = d.clues.filter((c) => !fits(p, kind, c.t))
      const who = p.kind !== kind ? ' Это и вовсе не тот человек.' : ''
      return `Не сходится: ${miss[0].ka} ${miss[0].ru}${who}`
    }),
  }]
}
const KIND_BY_SIGN: Record<string, string> = { ფოსტა: 'post', ბანკი: 'cash', აფთიაქი: 'med', კაფე: 'cafe', მაღაზია: 'bread', საცხობი: 'bread', ბაზარი: 'bread' }
const NEED: Record<string, { kind: string; ru: string }> = {
  'პური უნდა ვიყიდო': { kind: 'bread', ru: 'хлеб не купишь' }, 'წერილი უნდა გავგზავნო': { kind: 'post', ru: 'письмо не отправишь' }, 'ყავა უნდა დავლიო': { kind: 'cafe', ru: 'кофе не нальют' },
  'წამალი უნდა ვიყიდო': { kind: 'med', ru: 'лекарство не купишь' }, 'ფული უნდა გამოვიტანო': { kind: 'cash', ru: 'деньги не снимешь' },
}
/** Пускают ли в этот час с такой табличкой. */
export function noteOpen(note: string, t: number): boolean {
  const n = plain(note)
  if (n === 'ღიაა' || n === 'ღიაა 24 საათი') return true
  if (n === 'შვიდ საათზე იკეტება') return t < 19
  if (n === 'შესვენება აქვს პირველიდან ორამდე') return t < 13 || t >= 14
  if (n === 'ღიაა დილის ცხრა საათიდან საღამოს შვიდ საათამდე') return t >= 9 && t < 19
  return false
}
export const clockRu = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`
function rStreet(d: StreetDef, rng: Rng): StreetTask[] {
  const t = d.h + d.m / 60, need = NEED[plain(d.need.ka)]
  const doors = shuffle(d.doors.map((x) => ({ ...x, open: noteOpen(x.note, t) && KIND_BY_SIGN[x.sign] === need.kind })), rng)
  return [{
    id: `r-street:${d.id}`, part: 'read', kind: 'r-street', type: 'pick', mod: 'real-signs', prompt: 'Куда Бомборе идти?', h: d.h, m: d.m, need: d.need, doors, answer: doors.findIndex((x) => x.open),
    right: [{ ka: `${d.doors[d.right].sign}: ${d.doors[d.right].note}`, ru: `${d.doors[d.right].signRu}: ${d.doors[d.right].ru}` }],
    whys: doors.map((x) => {
      if (x.open) return ''
      if (KIND_BY_SIGN[x.sign] !== need.kind) return `${x.sign} — ${x.signRu}: тут ${need.ru}.`
      return `${x.note} «${x.ru.replace(/\.$/, '')}»${/\d|საათზე|აქვს/.test(x.note) ? `, а сейчас ${clockRu(d.h, d.m)}` : ''}.`
    }),
  }]
}
/** Что подменено в двух лишних сценах каждой пары. */
export const FOLD_SUB: Readonly<Record<string, string>> = {
  f_cat: 'Тут едят сыр, а во фразе рыба — თევზს.', f_fish: 'Тут едят сыр, а во фразе рыба — თევზს.',
  h_man: 'Тут женщина, а во фразе мужчина — კაცი.', h_dog: 'Тут женщина, а во фразе мужчина — კაცი.',
  t_gm: 'Тут ищут собаку, а во фразе кота — კატას.', t_cat: 'Тут ищут собаку, а во фразе кота — კატას.',
  w_cat: 'Тут мальчик, а во фразе собака.', w_dog: 'Тут мальчик, а во фразе собака — ძაღლი.',
  p_cat: 'Тут девочка, а во фразе мальчик — ბიჭი.', p_boy: 'Тут девочка, а во фразе мальчик — ბიჭი.',
  s_dog: 'Тут мальчик, а во фразе девочка — გოგო.', s_girl: 'Тут мальчик, а во фразе девочка — გოგო.',
}
const FOLD_PAIR: Readonly<Record<string, string>> = {
  f_cat: 'Тут в холодильнике рыба. Во фразе რომელიც стоит сразу после кота: в холодильнике был он.', f_fish: 'Тут в холодильнике кот. Во фразе რომელიც стоит в конце, после рыбы: в холодильнике была она.',
  h_man: 'Тут шапка на собаке. Во фразе რომელსაც стоит сразу после мужчины: шапка на нём.', h_dog: 'Тут шапка на мужчине. Во фразе რომელსაც идёт после собаки: шапка на ней.',
  t_gm: 'Тут на дереве кот. Во фразе რომელიც стоит сразу после бабушки: на дереве она.', t_cat: 'Тут на дереве бабушка. Во фразе რომელიც идёт после кота: на дереве он.',
  w_cat: 'Тут ждёт собака. რომელიც — «который сам ждёт»: ждёт кот.', w_dog: 'Тут ждёт кот. რომელსაც … ელოდება — «которого ждут»: ждёт собака.',
  p_cat: 'Тут рисует мальчик. რომელსაც … ხატავს — «которого рисуют»: рисует кот.', s_dog: 'Тут ищет девочка. რომელსაც … ეძებს — «которую ищут»: ищет собака.',
}
function rFold(d: FoldDef, rng: Rng): FoldTask[] {
  const pics = shuffle([d.scene, d.pair].flatMap((scene) => [{ scene, sub: false }, { scene, sub: true }]), rng)
  return [{
    id: `r-fold:${d.id}`, part: 'read', kind: 'r-fold', type: 'pick', mod: 'real-which', prompt: 'Какая это сцена?', line: d.line, pics, answer: pics.findIndex((p) => p.scene === d.scene && !p.sub), right: [d.line],
    whys: pics.map((p) => [p.scene === d.scene ? '' : FOLD_PAIR[d.scene], p.sub ? FOLD_SUB[p.scene] : ''].filter(Boolean).join(' ')),
  }]
}
const rTorn = (d: TornDef, rng: Rng): TornTask[] => {
  let order = shuffle([0, 1, 2, 3, 4, 5], rng)
  while (tornScore(d, order) > 0) order = shuffle(order, rng)
  return [0, 1, 2].map((n) => ({ id: `r-torn:${d.id}:${n}`, group: `r-torn:${d.id}`, n, part: 'read', kind: 'r-torn', type: 'torn', mod: d.mod, prompt: 'Собери письмо', def: d, order, right: d.lines }))
}
/** Отметки за письмо — по верным соседствам: пять — 3, три-четыре — 2, два — 1. */
export function tornScore(d: TornDef, a: readonly number[]): number {
  const best = Math.max(...[d.lines.map((_, i) => i), ...(d.alt ?? [])].map((o) => o.slice(1).filter((x, i) => a.indexOf(x) === a.indexOf(o[i]) + 1 && a.includes(o[i])).length))
  return best === 5 ? 3 : best >= 3 ? 2 : best === 2 ? 1 : 0
}

// ───────────────────────── «Пишу» ─────────────────────────

const TO: Record<RewindDef['to'], string> = { me: 'о себе', you: 'обращаемся к нему', him: 'о ком-то третьем' }
const PERSON: Record<string, string> = { ამეღო: 'мне', მეთქვა: 'мне', დამეხურა: 'мне', ჩამეცვა: 'мне', დამერეკა: 'мне', აგეღო: 'тебе', გეთქვა: 'тебе', ჩაგეცვა: 'тебе', დაგერეკა: 'тебе', აეღო: 'ему или ей', ეთქვა: 'ему или ей', დაერეკა: 'ему или ей', დაეხურა: 'ему или ей', ჩაეცვა: 'ему или ей' }
const NOT_YET = new Set(['ავიღო', 'ვთქვა', 'დავხურო', 'ჩავიცვა', 'დავრეკო', 'წავიდე', 'მოვიდე', 'აიღო', 'თქვა'])
/** Почему эта форма не подходит к плёнке: кому или когда. */
export function rewindWhy(w: string, d: RewindDef): string {
  if (w === 'წასულიყო') return d.right === 'მოსულიყო' ? 'წასულიყო — «уйти». Нино надо было прийти: მოსულიყო.' : 'წასულიყო — ему или ей надо было уйти. О себе — წავსულიყავი.'
  if (w === 'მოსულიყო') return 'მოსულიყო — ему или ей надо было прийти. О себе «уйти» — წავსულიყავი.'
  if (w === 'წავსულიყავი') return 'წავსულიყავი — «мне надо было уйти». Нино надо было прийти: მოსულიყო.'
  if (NOT_YET.has(w)) return `${w} — «надо», пока ещё можно успеть. Уже поздно, поэтому «надо было» — ${d.right}.`
  if (PERSON[w]) {
    const same = PERSON[w] === { me: 'мне', you: 'тебе', him: 'ему или ей' }[d.to]
    return same ? `${w} — это другое действие. Здесь — ${d.right}.` : `${w} — «${PERSON[w]} надо было». А тут говорим ${TO[d.to]}: ${d.right}.`
  }
  return ''
}
const wRewind = (d: RewindDef): WordTask[] => [{
  id: `w-rewind:${d.id}`, part: 'write', kind: 'w-rewind', type: 'type', mod: 'mind-should', prompt: `Что надо было сделать? ${d.task}`, start: d.start, answer: d.right, also: [], film: { reel: d.reel, hero: d.hero },
  known: Object.fromEntries([...d.traps, ...Object.keys(PERSON), ...NOT_YET, 'წასულიყო', 'მოსულიყო', 'წავსულიყავი'].filter((w) => w !== d.right).map((w) => [w, rewindWhy(w, d)])),
  why: `«Надо было», речь ${d.to === 'you' ? 'обращена к нему' : TO[d.to]}: ${d.right}.`, right: [d.whole],
}]
const wQuote = (d: QuoteDef): WordTask[] => [{
  id: `w-quote:${d.id}`, part: 'write', kind: 'w-quote', type: 'type', mod: 'say-told', prompt: d.who === 'you' ? 'Попроси передать Нино' : 'Перескажи', start: d.start, bubble: d.bubble, who: d.who,
  answer: normText(d.right), also: d.also ?? [], known: d.known, why: `${d.why[0].toUpperCase()}${d.why.slice(1)}.`, right: [{ ka: `${d.start} ${d.right}.`, ru: ruOf(`${d.start} ${d.right}`) }],
}]
const wDict = (d: DictDef): WordTask[] => [{
  id: `w-dict:${d.id}`, part: 'write', kind: 'w-dict', type: 'type', mod: d.mod, prompt: 'Запиши', audio: clipOf(d.line.ka), answer: plain(d.line.ka), also: [], known: {}, why: '', right: [d.line],
}]
const wEdit = (d: EditDef): EditTask[] => [{
  id: `w-edit:${d.id}`, part: 'write', kind: 'w-edit', type: 'fix', mod: d.mod, prompt: 'Найди и исправь одно слово', words: d.words, at: d.at, answer: tokens(d.right.ka)[d.at], also: d.also ?? [], ru: d.right.ru, known: d.known ?? {},
  why: `${d.why[0].toUpperCase()}${d.why.slice(1)}.`, right: [d.right],
}]
const NOTE_MODS = ['say-turns-out', 'say-told', 'mind-should']
export const NOTE_CHECKS = ['оказалось: თურმე…', 'кто что сказал', 'кому надо было'] as const
const wRefute = (d: NoteDef): NoteTask[] => NOTE_MODS.map((mod, n) => ({ id: `w-refute:${d.id}:${n}`, group: `w-refute:${d.id}`, n, part: 'write', kind: 'w-refute', type: 'note', mod, prompt: d.task, def: d, right: d.sample }))

// ───────────────────────── «Говорю» ─────────────────────────

const sRope = (d: RopeDef, rng: Rng) => [say('s-rope', d, 'mind-agree', 'Признай и возрази', d.task, rng, { foe: d.foe, audio: clipOf(d.foe.ka, 'grand') })]
const sCool = (d: CoolDef, rng: Rng) => [say('s-cool', d, 'mind-agree', 'Скажи то же, но мягче', d.right.ru, rng, { heat: { case: d.case, hot: d.hot, id: d.id } })]
const sAsk = (d: AskDef, rng: Rng) => [say('s-ask', d, 'say-never', 'Ответь по паспорту', '', rng, { ask: { q: d.q, pass: d.pass, page: d.page }, audio: clipOf(d.q.ka) })]
function sTower(d: TowerDef, rng: Rng): TowerTask[] {
  const order = shuffle([0, 1, 2, 3, 4, 5], rng)
  return [0, 1, 2].map((n) => ({ id: `s-tower:${d.id}:${n}`, group: `s-tower:${d.id}`, n, part: 'speak', kind: 's-tower', type: 'tower', mod: 'mind-debate', prompt: 'Построй довод', def: d, order, right: d.blocks }))
}
/** Башня: номера блоков снизу вверх (4 и 5 — чужие). Всё верно — 3; свои, но соседние переставлены — 2; один чужой — 1. */
export function towerScore(a: readonly number[]): number {
  if (a.length !== 4) return 0
  const wrong = a.map((x, i) => (x === i ? -1 : i)).filter((i) => i >= 0)
  if (!wrong.length) return 3
  const foreign = a.filter((x) => x > 3).length
  if (!foreign && wrong.length === 2 && wrong[1] === wrong[0] + 1) return 2
  return foreign === 1 && wrong.length === 1 ? 1 : 0
}
const COURT_MODS = ['mind-debate', 'real-which', 'say-turns-out', 'mind-should']
export const COURT_STEPS = ['Показания', 'Улика', 'Правда', 'Вывод'] as const
function sCourt(d: CourtDef, rng: Rng): B2Task[] {
  const step = (i: number, n: number) => {
    const s = d.steps[i]
    return { ...say('s-court', { id: d.id, right: s.right, traps: s.traps }, COURT_MODS[n], d.ask, s.task.replace(/^[^.]+\. /, ''), rng, { case: d, step: n }), id: `s-court:${d.id}:${n}` }
  }
  const pics = shuffle(d.evidence.pics, rng)
  const evidence: EvidenceTask = {
    id: `s-court:${d.id}:1`, part: 'speak', kind: 's-court', type: 'pick', mod: COURT_MODS[1], prompt: 'Послушай и найди улику', case: d, line: d.evidence.line, audio: clipOf(d.evidence.line.ka), pics,
    answer: pics.indexOf(d.evidence.pics[0]), whys: pics.map((p) => p.why), right: [d.evidence.line],
  }
  return [step(0, 0), evidence, step(1, 2), step(2, 3)]
}

// ───────────────────────── Сборка попытки ─────────────────────────

interface KindDef { pool: readonly { id: string }[]; make: (x: any, rng: Rng) => B2Task[]; /** Что не должно встретиться дважды в одной попытке. */ use?: (x: any) => string }
const KINDS: Readonly<Record<B2Kind, KindDef>> = {
  'l-map': { pool: MAPS, make: lMap }, 'l-chain': { pool: CHAINS, make: lChain }, 'l-radio': { pool: RADIO, make: lRadio }, 'l-saw': { pool: SAW, make: lSaw }, 'l-bluff': { pool: BLUFF, make: lBluff },
  'r-pencil': { pool: PAPERS, make: rPencil }, 'r-lineup': { pool: LINEUP, make: rLineup }, 'r-street': { pool: STREET, make: rStreet },
  'r-fold': { pool: FOLDS, make: rFold, use: (d: FoldDef) => `fold:${[d.scene, d.pair].sort().join()}` }, 'r-torn': { pool: TORN, make: rTorn },
  'w-rewind': { pool: REWIND, make: wRewind, use: (d: RewindDef) => `reel:${d.reel}` }, 'w-quote': { pool: QUOTE, make: wQuote }, 'w-edit': { pool: EDIT, make: wEdit, use: (d: EditDef) => plain(d.right.ka) },
  'w-dict': { pool: DICT, make: wDict, use: (d: DictDef) => plain(d.line.ka) }, 'w-refute': { pool: NOTES, make: wRefute },
  's-rope': { pool: ROPE, make: sRope }, 's-cool': { pool: COOL, make: sCool }, 's-tower': { pool: TOWERS, make: sTower }, 's-court': { pool: COURT, make: sCourt },
  's-ask': { pool: ASK, make: sAsk, use: (d: AskDef) => `page:${d.page.thing}` },
}
export const B2_POOL_SIZES = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v.pool.length])) as Readonly<Record<B2Kind, number>>
/** Большие задания об одном и том же: в одной попытке тема встречается один раз. */
export const THEME: Readonly<Record<string, string>> = { t1: 'рыба', c3: 'рыба', f3: 'рыба', c1: 'торт', f2: 'торт' }

/** Все задания вида — для проверки запаса. */
export function allB2TasksOf(kind: B2Kind, seed: number): B2Task[] {
  return KINDS[kind].pool.flatMap((x, i) => KINDS[kind].make(x, seeded(hash(`${seed}:${kind}:${i}`))))
}

// суд и заметка — первыми: у них меньше всего тем на выбор
const ORDER: readonly B2Kind[] = ['s-court', 'w-refute', ...(Object.keys(KINDS) as B2Kind[]).filter((k) => k !== 's-court' && k !== 'w-refute')]
const COUNT = Object.fromEntries(ORDER.map((k) => [k, Object.values(B2_PLAN).flat().filter((x) => x === k).length])) as Record<B2Kind, number>
/** Что достаётся попытке: дольше всего не встречавшееся, без повторов темы. Попытки разыгрываются подряд от нулевой, поэтому итог зависит только от сида и номера. */
function chosen(seed: number, round: number): Record<B2Kind, { id: string }[]> {
  const last = new Map<{ id: string }, number>()
  const orders = Object.fromEntries(ORDER.map((k) => [k, shuffle(KINDS[k].pool, seeded(hash(`${seed}:${k}`)))])) as Record<B2Kind, { id: string }[]>
  let out = {} as Record<B2Kind, { id: string }[]>
  for (let r = 0; r <= round; r++) {
    const used = new Set<string>()
    out = {} as Record<B2Kind, { id: string }[]>
    for (const k of ORDER) {
      const def = KINDS[k], got: { id: string }[] = []
      const queue = orders[k].map((x, i) => ({ x, i })).sort((a, b) => (last.get(a.x) ?? -1) - (last.get(b.x) ?? -1) || a.i - b.i).map((q) => q.x)
      const keys = (x: { id: string }) => [def.use?.(x), THEME[x.id]].filter((v): v is string => !!v)
      for (const strict of [true, false]) for (const x of queue) {
        if (got.length >= COUNT[k] || got.includes(x) || (strict && keys(x).some((v) => used.has(v)))) continue
        keys(x).forEach((v) => used.add(v)); got.push(x)
      }
      got.forEach((x) => last.set(x, r))
      out[k] = got
    }
  }
  return out
}
/** Одна часть попытки: 15 отметок. seed — сид человека, round — номер попытки (присылает сервер). */
export function buildB2Part(part: B2Part, seed: number, round: number): B2Task[] {
  const got = chosen(seed, round), at: Partial<Record<B2Kind, number>> = {}
  return B2_PLAN[part].flatMap((kind) => {
    const n = at[kind] ?? 0
    at[kind] = n + 1
    const x = got[kind][n]
    return KINDS[kind].make(x, seeded(hash(`${seed}:${round}:${kind}:${x.id}`)))
  })
}
export const buildB2Exam = (seed: number, round: number): B2Task[] => B2_PARTS.flatMap((p) => buildB2Part(p.id, seed, round))
/** Сколько отметок закрывает один ответ. */
export function groupLen(tasks: readonly B2Task[], i: number): number {
  const g = tasks[i]?.group
  let n = 1
  while (g && tasks[i + n]?.group === g) n++
  return n
}

// ───────────────────────── Проверка ─────────────────────────

const numbers = (a: Answer): number[] => (Array.isArray(a) && a.every((x) => typeof x === 'number') ? (a as number[]) : [])
const strings = (a: Answer): string[] => (Array.isArray(a) && a.every((x) => typeof x === 'string') ? (a as string[]) : [])
/** Дефис перед -თქო можно не ставить. */
const typed = (s: string) => normText(s.replace(/[„“”"'-]/g, ''))
export const wordsOf = (a: Answer): string[] => (typeof a === 'string' ? tokens(typed(a)) : strings(a))

export function isReady(t: B2Task, a: Answer): boolean {
  switch (t.type) {
    case 'pick': return typeof a === 'number'
    case 'map': return numbers(a).length === t.def.figs.length && numbers(a).every((x) => x >= 0)
    case 'pencil': return numbers(a).length === 4
    case 'torn': return numbers(a).length === 6
    case 'tower': return numbers(a).length === 4
    case 'note': return strings(a).length > 0
    case 'type': return typeof a === 'string' && !!typed(a)
    case 'fix': return !!a && typeof a === 'object' && !Array.isArray(a) && !!typed(a.text)
    case 'build': return wordsOf(a).length > 0
  }
}
/** Верно ли: для больших заданий — отметка с номером task.n. */
export function isRight(t: B2Task, a: Answer): boolean {
  switch (t.type) {
    case 'pick': return a === t.answer
    case 'map': return PLACES[numbers(a)[t.n!]] === t.def.figs[t.n!].place
    case 'pencil': return numbers(a).length <= 4 && numbers(a).includes(t.lie)
    case 'torn': return numbers(a).length === 6 && t.n! < tornScore(t.def, numbers(a))
    case 'tower': return t.n! < towerScore(numbers(a))
    case 'note': return checkNote(strings(a)).marks[t.n!]
    case 'type': return typeof a === 'string' && [t.answer, ...t.also].some((x) => typed(x) === typed(a))
    case 'fix': return !!a && typeof a === 'object' && !Array.isArray(a) && a.at === t.at && [t.answer, ...t.also].includes(typed(a.text))
    case 'build': { const said = wordsOf(a).join(' '); return !!said && t.answers.some((x) => x.join(' ') === said) }
  }
}

// ───────────────────────── Почему не так ─────────────────────────

function distance(a: string, b: string): number {
  const x = [...a], y = [...b]
  let row = y.map((_, i) => i + 1)
  row.unshift(0)
  for (let i = 1; i <= x.length; i++) {
    const next = [i]
    for (let j = 1; j <= y.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1))
    row = next
  }
  return row[y.length]
}
/** Чем набранное отличается от верного: одна буква — называем её. */
export function letterWhy(got: string, need: string): string {
  const a = [...got], b = [...need]
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  if (distance(got, need) === 1) {
    if (a.length === b.length) return `В слове ${need} буква ${b[i]}, а не ${a[i]}.`
    return a.length < b.length ? `В слове ${need} пропущена буква ${b[i]}.` : `В слове ${need} лишняя буква ${a[i]}.`
  }
  return `Набрано ${got}, а нужно ${need}.`
}
/** Сопоставить слова ответа с верными: пары [набрано, верно], пусто — слова нет. */
function align(got: readonly string[], need: readonly string[]): [string, string][] {
  const n = got.length, m = need.length
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i ? (j ? 0 : i) : j)))
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (got[i - 1] === need[j - 1] ? 0 : 1))
  const out: [string, string][] = []
  let i = n, j = m
  while (i || j) {
    if (i && j && d[i][j] === d[i - 1][j - 1] + (got[i - 1] === need[j - 1] ? 0 : 1)) out.unshift([got[--i], need[--j]])
    else if (i && d[i][j] === d[i - 1][j] + 1) out.unshift([got[--i], ''])
    else out.unshift(['', need[--j]])
  }
  return out
}
const cost = (p: [string, string][]) => p.filter(([a, b]) => a !== b).length
/** Объяснение к собранной фразе: по каждой чужой плитке, пропуску и порядку. */
export function sayWhy(answers: readonly (readonly string[])[], traps: Whys, got: readonly string[]): string {
  if (!got.length) return ''
  const pairs = answers.map((a) => align(got, a)).sort((a, b) => cost(a) - cost(b))[0]
  const need = answers[0]
  const missing = need.filter((w) => !got.includes(w)), out: string[] = []
  for (const w of got) {
    if (need.includes(w)) continue
    const at = pairs.find(([a, b]) => a === w && b && b !== w)?.[1]
    if (traps[w]) out.push((at && traps[`${w}>${at}`]) || traps[w])
    else {
      const near = [...missing].sort((a, b) => distance(w, a) - distance(w, b))[0]
      out.push(near ? letterWhy(w, near) : `Слово ${w} тут лишнее.`)
    }
  }
  if (out.length) return uniqBy(out, (x) => x).slice(0, 2).join(' ')
  if (missing.length) return missing.length === 1 ? `Не хватает слова ${missing[0]}.` : `Не хватает слов: ${missing.join(', ')}.`
  const twice = got.find((w, i) => got.indexOf(w) !== i)
  if (twice) return `Слово ${twice} набрано дважды.`
  return 'Слова верные, а порядок другой.'
}
/** Почему ответ неверный — именно про то, на чём человек ошибся. */
export function explain(t: B2Task, a: Answer): string {
  switch (t.type) {
    case 'pick': return typeof a === 'number' ? t.whys[a] ?? '' : ''
    case 'map': {
      const got = numbers(a)
      return t.def.figs.map((f, i) => {
        const p = PLACES[got[i]]
        if (!p || p === f.place) return ''
        if (t.def.trap.who === f.who && t.def.trap.place === p) return t.def.trap.why
        const who = WHO_RU[f.who]
        return `${who[0].toUpperCase()}${who.slice(1)}: ${t.def.lines[f.line].ka} ${t.def.lines[f.line].ru}`
      }).filter(Boolean).join('\n')
    }
    case 'pencil': {
      const got = numbers(a), missed = t.def.lines.map((l, i) => ({ l, i })).filter((x) => x.l.lie && !got.includes(x.i)), extra = got.filter((i) => !t.def.lines[i].lie)
      return [...missed.map((x) => `Выдумка: ${x.l.ka} ${x.l.lie}`), ...(extra.length ? [`Правда: ${extra.map((i) => t.def.lines[i].ka).join(' ')}`] : [])].join('\n')
    }
    case 'torn': {
      const got = numbers(a)
      const i = t.def.seams.findIndex((_, k) => got.indexOf(k + 1) !== got.indexOf(k) + 1)
      return i < 0 ? '' : t.def.seams[i]
    }
    case 'tower': {
      const got = numbers(a), foreign = got.filter((x) => x > 3).map((x) => t.def.foreign[x - 4].why)
      if (foreign.length) return foreign.join(' ')
      if (got.length < 4) return 'В доводе четыре блока: мнение, два довода и вывод.'
      if (got[0] !== 0) return 'Внизу стоит мнение: ჩემი აზრით — «по-моему». На нём держится остальное.'
      if (got[3] !== 3) return `Вывод стоит наверху: ${t.def.id === 'k' ? 'მოკლედ — «короче»' : 'ასე რომ — «так что»'}.`
      return 'Сначала პირველ რიგში — «прежде всего», потом გარდა ამისა — «кроме того».'
    }
    case 'note': {
      const r = checkNote(strings(a)), hint = r.sentences.flat().find((w) => w.hint)
      return hint ? `${hint.w}: ${hint.hint}.` : r.short
    }
    case 'type': {
      if (typeof a !== 'string' || !typed(a)) return ''
      const got = typed(a)
      if (t.kind === 'w-dict') return sayWhy([t.answer.split(' ')], {}, got.split(' '))
      const hit = Object.entries(t.known).find(([k]) => typed(k) === got)?.[1]
      if (hit) return hit
      return distance(got, typed(t.answer)) === 1 ? letterWhy(got, typed(t.answer)) : t.why
    }
    case 'fix': {
      if (!a || typeof a !== 'object' || Array.isArray(a)) return ''
      if (a.at !== t.at) return `Слово ${t.words[a.at]} верное. Ошибка в слове ${t.words[t.at]}. ${t.why}`
      const got = typed(a.text)
      if (got === t.words[t.at]) return `Это слово так и осталось. ${t.why}`
      return t.known[got] || (distance(got, t.answer) === 1 ? letterWhy(got, t.answer) : t.why)
    }
    case 'build': return sayWhy(t.answers, t.traps, wordsOf(a))
  }
}

// ───────────────────────── Заметка: проверка правилами ─────────────────────────

const DID = ['შეუჭამია', 'აუღია', 'გაუღია', 'დაუკარგავს'], WAS = ['ყოფილა', 'წასულა', 'მოსულა']
/** Форма «видел сам» после თურმე → как надо. */
const SEEN: Record<string, string> = { შეჭამა: 'შეუჭამია', აიღო: 'აუღია', გააღო: 'გაუღია', დაკარგა: 'დაუკარგავს' }
const SHOULD = new Set([...REWIND.map((d) => d.right), 'ეთქვა', 'გაეღო', 'აეღო'])
const GO = new Set(['წავსულიყავი', 'წასულიყო', 'მოსულიყო'])
const DOER = /^(ბომბორამ|ნინომ|კატამ|ბებიამ|ბაბუამ|ლუკამ|ძაღლმა)$/
const WITH_S = /^(ბომბორას|ნინოს|კატას|ბებიას|ბაბუას|ლუკას|ძაღლს)$/
const FIRST: Record<string, string> = { მოვალ: 'მოვა', მინდა: 'უნდა', მცივა: 'სცივა', ვიცი: 'იცის' }
/** Слово с хвостиком «мол»: без него — тоже слово материала. */
const mol = (w: string) => w.length > 3 && w.endsWith('ო') && has(w.slice(0, -1)) && !MOL_NOT.has(w)
const MOL_NOT = new Set(['ნინო'])
const bare = (w: string) => w.replace(/(მა|მ|ს)$/, '')
export interface NoteResult extends LetterResult { short: string }
/** Проверить заметку: три пункта, подсветка слов. Меньше пяти предложений — не больше двух отметок, меньше трёх — ноль. */
export function checkNote(sentences: readonly string[]): NoteResult {
  const checks = [false, false, false]
  const seen = new Set<string>()
  let good = 0
  const out = sentences.map((s) => {
    const ws = tokens(typed(s)), key = ws.join(' ')
    const words: LetterWord[] = ws.map((w) => ({ w, state: has(w) ? 'plain' : 'unknown' }))
    const known = ws.filter((w) => has(w)).length
    if (!known || seen.has(key)) return words
    seen.add(key)
    if (ws.length >= 2) good++
    const bad = (i: number, hint: string) => { words[i] = { w: ws[i], state: 'bad', hint } }
    const ok = (i: number, check: number) => { checks[check] = true; words[i] = { w: ws[i], state: 'ok', check } }
    // 1. что оказалось
    if (ws.includes('თურმე')) {
      ws.forEach((w, i) => {
        if (SEEN[w]) { bad(i, `после თურმე — ${SEEN[w]}`); return }
        if (!DID.includes(w) && !WAS.includes(w)) return
        const who = ws.findIndex((x) => (DID.includes(w) ? DOER.test(x) : DOER.test(x) || WITH_S.test(x)))
        if (who >= 0) bad(who, DID.includes(w) ? `тут с хвостиком -ს: ${bare(ws[who])}ს` : `тут без хвостика: ${bare(ws[who])}${ws[who].startsWith('ძაღლ') ? 'ი' : ''}`)
        else if (ws.length >= 3) ok(i, 0)
      })
    }
    // 2. что сказал другой
    const said = ws.findIndex((w) => w === 'თქვა' || w === 'მითხრა')
    if (said >= 0 && !ws.slice(0, said).includes('უნდა')) {
      const that = ws.indexOf('რომ', said), tail = that >= 0 ? ws.slice(that + 1) : ws.slice(said + 1)
      if (that >= 0) {
        const me = tail.findIndex((w) => FIRST[w] || mol(w))
        if (me >= 0) bad(that + 1 + me, FIRST[tail[me]] ? `после რომ — ${FIRST[tail[me]]}` : 'после რომ хвостик -ო не нужен')
        else if (tail.filter((w) => has(w)).length >= 1) ok(that, 1)
      } else {
        const i = tail.findIndex((w) => mol(w))
        if (i >= 0) ok(said + 1 + i, 1)
      }
    }
    // 3. кому что надо было
    const must = ws.indexOf('უნდა')
    if (must >= 0) {
      const i = ws.findIndex((w, k) => k > must && SHOULD.has(w))
      if (i >= 0) {
        const go = GO.has(ws[i]), who = ws.findIndex((w) => DOER.test(w) || (go && WITH_S.test(w)))
        if (who >= 0) bad(who, go ? `тут без хвостика: ${bare(ws[who])}${ws[who].startsWith('ძაღლ') ? 'ი' : ''}` : `«надо было» просит -ს: ${bare(ws[who])}ს`)
        else ok(i, 2)
      } else ws.forEach((w, k) => { if (k === must + 1 && w === 'თქვა') bad(k, '«надо было сказать» — ეთქვა') })
    }
    return words
  })
  let left = good < 3 ? 0 : good < 5 ? 2 : 3
  const marks = checks.map((c) => (c && left > 0 ? (left--, true) : false))
  const lost = checks.findIndex((c) => !c)
  const short = good < 3 ? `Нужно 5–6 предложений, а засчитано ${good}.`
    : lost >= 0 ? ['Не нашлось, что оказалось: თურმე и, например, შეუჭამია.', 'Не нашлось чужих слов: ნინომ თქვა, რომ…', 'Не нашлось, что надо было: უნდა ეთქვა.'][lost]
      : good < 5 ? `Все три пункта есть, но нужно 5–6 предложений, а засчитано ${good}.` : ''
  return { sentences: out, checks, marks, short }
}

// ───────────────────────── Для тестов ─────────────────────────

/** Всё грузинское, что экзамен показывает или озвучивает как верное, — для сверки с материалом. */
export function shownStrings(tasks: readonly B2Task[]): string[] {
  return tasks.flatMap((t): string[] => {
    const right = t.kind === 'w-quote' || t.kind === 'r-street' ? [] : t.right.map((l) => l.ka)
    switch (t.type) {
      case 'pick': {
        if (t.kind === 'l-chain') return [...right, t.first.ka, ...t.says.map((s) => s.line.ka)]
        if (t.kind === 'l-radio') return [...right, ...t.stations.map((s) => s.line.ka)]
        if (t.kind === 'l-bluff') return [...right, ...t.says.map((s) => s.line.ka)]
        if (t.kind === 'r-street') return [t.need.ka, ...t.doors.flatMap((d) => [d.sign, d.note])]
        return right
      }
      case 'map': return t.def.lines.map((l) => l.ka)
      case 'pencil': return [...t.def.lines, ...t.def.docs.flatMap((d) => d.lines)].map((l) => l.ka)
      case 'tower': return [...right, ...t.def.foreign.map((l) => l.ka)]
      case 'type': return [...right, ...(t.bubble ? [t.bubble.ka] : []), ...(t.start ? tokens(t.start) : []), ...tokens(t.answer)]
      case 'fix': return [...right, ...t.words]
      case 'build': return [...right, ...t.tiles, ...(t.foe ? [t.foe.ka] : []), ...(t.heat ? [t.heat.hot.ka] : []), ...(t.ask ? [t.ask.q.ka] : []), ...(t.case ? [t.case.goose.ka] : [])]
      default: return right
    }
  })
}
