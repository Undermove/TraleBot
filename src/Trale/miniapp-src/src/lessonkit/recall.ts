// @ts-nocheck — подписи в types.ts (RecallApi).
/* Повторение (раздел 4.3 плана A2): реестр материала прошлых модулей и чужих механик по имени.

   — vocOf(id): слова, картинки и записи любого модуля. Ключ с префиксом («md:coffee», «city:cafe»,
     «past-yesterday:wake») понимает любая механика набора.
   — recall.use('past-yesterday.stampLevel', opts): чужая механика на её родном материале. Пока модуля в сборке
     нет — запасной шаг с меткой fallback (урок играбелен, тесты зелёные); после слияния подстановка исчезает сама.
   — recall.pick(tags, n): n ключей прошлого материала; recall.random(): случайный раунд в родной механике.

   Модули A2 сюда ничего не дописывают: строки всех семи уже стоят ниже, модуль наполняет свои файлы
   a2/<id>/data.ts (слова), art.ts (картинки) и mechanics.ts (новые механики и раунды для random). */
import { CITY_DATA, borrowCity } from '../city/engine'
import { MY_DAY_DATA } from '../myday/engine'
import { numWord } from '../numbers/engine'
import { PHRASES as INTRO_PHRASES } from '../intro/story'
import { INTRO_AUDIO } from '../intro/audio'
import { LESSON_WORDS, WORD_AUDIO } from '../alphabet/games/data'
import { BASE_ICONS } from './icons'
import { hourKa } from './mechanics'

// ───────── Семь модулей A2: по одной строке на модуль (данные, картинки, механики) ─────────
import { DATA as cityHome } from '../a2/city-home/data'
import { ART as cityHomeArt } from '../a2/city-home/art'
import * as cityHomeMech from '../a2/city-home/mechanics'
import { DATA as cityCompare } from '../a2/city-compare/data'
import { ART as cityCompareArt } from '../a2/city-compare/art'
import * as cityCompareMech from '../a2/city-compare/mechanics'
import { DATA as pastYesterday } from '../a2/past-yesterday/data'
import { ART as pastYesterdayArt } from '../a2/past-yesterday/art'
import * as pastYesterdayMech from '../a2/past-yesterday/mechanics'
import { DATA as pastWho } from '../a2/past-who/data'
import { ART as pastWhoArt } from '../a2/past-who/art'
import * as pastWhoMech from '../a2/past-who/mechanics'
import { DATA as pastWeekend } from '../a2/past-weekend/data'
import { ART as pastWeekendArt } from '../a2/past-weekend/art'
import * as pastWeekendMech from '../a2/past-weekend/mechanics'
import { DATA as plansTomorrow } from '../a2/plans-tomorrow/data'
import { ART as plansTomorrowArt } from '../a2/plans-tomorrow/art'
import * as plansTomorrowMech from '../a2/plans-tomorrow/mechanics'
import { DATA as plansRequests } from '../a2/plans-requests/data'
import { ART as plansRequestsArt } from '../a2/plans-requests/art'
import * as plansRequestsMech from '../a2/plans-requests/mechanics'
import { DATA as plansDirections } from '../a2/plans-directions/data'
import { ART as plansDirectionsArt } from '../a2/plans-directions/art'
import * as plansDirectionsMech from '../a2/plans-directions/mechanics'
import { DATA as plansDoctor } from '../a2/plans-doctor/data'
import { ART as plansDoctorArt } from '../a2/plans-doctor/art'
import * as plansDoctorMech from '../a2/plans-doctor/mechanics'
import { DATA as plansYard } from '../a2/plans-yard/data'
import { ART as plansYardArt } from '../a2/plans-yard/art'
import * as plansYardMech from '../a2/plans-yard/mechanics'

// Модули B1 (план B1, раздел 4.4): пока модуль строится, у него пустые слова и механики — в повторение он не попадает
import { DATA as beforeChild } from '../b1/before-child/data'
import { ART as beforeChildArt } from '../b1/before-child/art'
import * as beforeChildMech from '../b1/before-child/mechanics'
import { DATA as beforeSuddenly } from '../b1/before-suddenly/data'
import { ART as beforeSuddenlyArt } from '../b1/before-suddenly/art'
import * as beforeSuddenlyMech from '../b1/before-suddenly/mechanics'
import { DATA as beforeRoad } from '../b1/before-road/data'
import { ART as beforeRoadArt } from '../b1/before-road/art'
import * as beforeRoadMech from '../b1/before-road/mechanics'
import { DATA as likeTaste } from '../b1/like-taste/data'
import { ART as likeTasteArt } from '../b1/like-taste/art'
import * as likeTasteMech from '../b1/like-taste/mechanics'
import { DATA as likeFeel } from '../b1/like-feel/data'
import { ART as likeFeelArt } from '../b1/like-feel/art'
import * as likeFeelMech from '../b1/like-feel/mechanics'
import { DATA as likeGift } from '../b1/like-gift/data'
import { ART as likeGiftArt } from '../b1/like-gift/art'
import * as likeGiftMech from '../b1/like-gift/mechanics'
import { DATA as ifThen } from '../b1/if-then/data'
import { ART as ifThenArt } from '../b1/if-then/art'
import * as ifThenMech from '../b1/if-then/mechanics'
import { DATA as ifDream } from '../b1/if-dream/data'
import { ART as ifDreamArt } from '../b1/if-dream/art'
import * as ifDreamMech from '../b1/if-dream/mechanics'
import { DATA as ifWhy } from '../b1/if-why/data'
import { ART as ifWhyArt } from '../b1/if-why/art'
import * as ifWhyMech from '../b1/if-why/mechanics'

// Модули B2: пока модуль строится, у него пустые слова и механики — в повторение он не попадает
import { DATA as sayTurnsOut } from '../b2/say-turns-out/data'
import { ART as sayTurnsOutArt } from '../b2/say-turns-out/art'
import * as sayTurnsOutMech from '../b2/say-turns-out/mechanics'
import { DATA as sayNever } from '../b2/say-never/data'
import { ART as sayNeverArt } from '../b2/say-never/art'
import * as sayNeverMech from '../b2/say-never/mechanics'
import { DATA as sayTold } from '../b2/say-told/data'
import { ART as sayToldArt } from '../b2/say-told/art'
import * as sayToldMech from '../b2/say-told/mechanics'
import { DATA as realWhich } from '../b2/real-which/data'
import { ART as realWhichArt } from '../b2/real-which/art'
import * as realWhichMech from '../b2/real-which/mechanics'
import { DATA as realSigns } from '../b2/real-signs/data'
import { ART as realSignsArt } from '../b2/real-signs/art'
import * as realSignsMech from '../b2/real-signs/mechanics'
import { DATA as realNews } from '../b2/real-news/data'
import { ART as realNewsArt } from '../b2/real-news/art'
import * as realNewsMech from '../b2/real-news/mechanics'
import { DATA as mindAgree } from '../b2/mind-agree/data'
import { ART as mindAgreeArt } from '../b2/mind-agree/art'
import * as mindAgreeMech from '../b2/mind-agree/mechanics'
import { DATA as mindShould } from '../b2/mind-should/data'
import { ART as mindShouldArt } from '../b2/mind-should/art'
import * as mindShouldMech from '../b2/mind-should/mechanics'
import { DATA as mindDebate } from '../b2/mind-debate/data'
import { ART as mindDebateArt } from '../b2/mind-debate/art'
import * as mindDebateMech from '../b2/mind-debate/mechanics'

const A2 = [
  [cityHome, cityHomeArt, cityHomeMech],
  [cityCompare, cityCompareArt, cityCompareMech],
  [pastYesterday, pastYesterdayArt, pastYesterdayMech],
  [pastWho, pastWhoArt, pastWhoMech],
  [pastWeekend, pastWeekendArt, pastWeekendMech],
  [plansTomorrow, plansTomorrowArt, plansTomorrowMech],
  [plansRequests, plansRequestsArt, plansRequestsMech],
  [plansDirections, plansDirectionsArt, plansDirectionsMech],
  [plansDoctor, plansDoctorArt, plansDoctorMech],
  [plansYard, plansYardArt, plansYardMech],
]
const B1 = [
  [beforeChild, beforeChildArt, beforeChildMech],
  [beforeSuddenly, beforeSuddenlyArt, beforeSuddenlyMech],
  [beforeRoad, beforeRoadArt, beforeRoadMech],
  [likeTaste, likeTasteArt, likeTasteMech],
  [likeFeel, likeFeelArt, likeFeelMech],
  [likeGift, likeGiftArt, likeGiftMech],
  [ifThen, ifThenArt, ifThenMech],
  [ifDream, ifDreamArt, ifDreamMech],
  [ifWhy, ifWhyArt, ifWhyMech],
]
const B2 = [
  [sayTurnsOut, sayTurnsOutArt, sayTurnsOutMech],
  [sayNever, sayNeverArt, sayNeverMech],
  [sayTold, sayToldArt, sayToldMech],
  [realWhich, realWhichArt, realWhichMech],
  [realSigns, realSignsArt, realSignsMech],
  [realNews, realNewsArt, realNewsMech],
  [mindAgree, mindAgreeArt, mindAgreeMech],
  [mindShould, mindShouldArt, mindShouldMech],
  [mindDebate, mindDebateArt, mindDebateMech],
]
/** Модули A2, B1 и B2 вместе: реестр слов, механик и раундов повторения. */
const MODS = [...A2, ...B1, ...B2]

/** Порядок курса: повторять можно только то, что стоит раньше своего модуля. */
export const COURSE_ORDER = ['alphabet', 'intro', 'numbers', 'my-day', 'city', 'city-food', ...A2.map(([d]) => d.id), ...B1.map(([d]) => d.id), ...B2.map(([d]) => d.id)]
const A1 = new Set(['alphabet', 'intro', 'numbers', 'my-day'])
const B1_IDS = new Set(B1.map(([d]) => d.id))
const B2_IDS = new Set(B2.map(([d]) => d.id))

/** Префикс записи → папка в public/audio (если она не совпадает с префиксом). */
export const AUDIO_DIR = { md: 'myday', intro: 'intro-story', num: 'numbers/n', abc: 'alphabet-words' }

// ───────── Материал готовых модулей — из их же данных, ничего не перепечатано ─────────
const MD = MY_DAY_DATA
const mdWords = { ...MD.ACT, ...MD.TIME, ...Object.fromEntries(Object.keys(MD.HOURS).map(h => ['h' + h, { ka: hourKa(h), ru: `в ${h}` }])) }
const introWords = Object.fromEntries(Object.values(INTRO_PHRASES).filter(p => INTRO_AUDIO[p.id]).map(p => [p.id, { ka: p.geo, ru: p.ru }]))
const numWords = Object.fromEntries(Array.from({ length: 99 }, (_, i) => [String(i + 1), { ka: numWord(i + 1), ru: String(i + 1) }]))
const abcWords = Object.fromEntries(LESSON_WORDS.flat().filter(([geo]) => WORD_AUDIO[geo]).map(([geo, ru]) => [WORD_AUDIO[geo].replace(/^.*\/|\.m4a$/g, ''), { ka: geo, ru }]))

const VOCS = {
  md: { id: 'md', words: mdWords, icons: BASE_ICONS },
  city: { id: 'city', words: CITY_DATA.WORD, icons: BASE_ICONS },
  intro: { id: 'intro', words: introWords, icons: BASE_ICONS },
  num: { id: 'num', words: numWords, icons: BASE_ICONS },
  abc: { id: 'abc', words: abcWords, icons: BASE_ICONS },
}
for (const [data, art] of MODS) VOCS[data.id] = { id: data.id, words: data.WORDS, icons: { ...BASE_ICONS, ...art } }
/** Слова, картинки и записи модуля по префиксу ключа. */
export const vocOf = id => VOCS[id] ?? null
/** Для тестов и особых случаев (демо-урок, экзамен): добавить свой набор слов в реестр. */
export const registerVoc = (id, words, icons = {}) => { VOCS[id] = { id, words, icons: { ...BASE_ICONS, ...icons } } }

/** Механики модулей по имени: «past-yesterday.stampLevel». */
export const MECHANICS = Object.fromEntries(MODS.map(([d, , m]) => [d.id, m.MECHANICS ?? {}]))
/** Раунды повторения модулей по id: на них стоят готовые шаги recall.pastYesterday.stamp() и т. п. */
const MOD_RECALL = Object.fromEntries(MODS.map(([d, , m]) => [d.id, m.RECALL ?? {}]))
export const mechanicOf = name => { const i = name.indexOf('.'); return MECHANICS[name.slice(0, i)]?.[name.slice(i + 1)] ?? null }

// ───────── Колоды: тег → ключи (с префиксом), из какого модуля ─────────
const keys = (p, list) => list.map(x => `${p}:${x}`)
const TRAPS = /[თტკქპფწცჭჩ]/
const P = Object.keys(CITY_DATA.PLACES)
const has = k => !!CITY_DATA.WORD[k]
export const DECKS = [
  // A1
  { tag: 'letters', from: 'alphabet', keys: keys('abc', Object.keys(abcWords).filter(k => TRAPS.test(abcWords[k].ka))) },
  { tag: 'greet', from: 'intro', keys: keys('intro', ['gamarjoba', 'gagimarjos', 'nakhvamdis', 'rogor', 'kargad_madloba', 'ra_gkvia', 'saidan', 'madloba'].filter(k => introWords[k])) },
  { tag: 'numbers', from: 'numbers', keys: keys('num', Object.keys(numWords)) },
  { tag: 'clock', from: 'my-day', keys: keys('md', Object.keys(MD.HOURS).map(h => 'h' + h)) },
  { tag: 'day', from: 'my-day', keys: keys('md', Object.keys(MD.ACT)) },
  // A2.1
  { tag: 'places', from: 'city', keys: keys('city', P) },
  { tag: 'where', from: 'city', keys: keys('city', P.map(k => k + 'L').filter(has)) },
  { tag: 'from', from: 'city', keys: keys('city', [...P.map(k => k + 'F'), ...P.map(k => k + 'T')].filter(has)) },
  { tag: 'how', from: 'city', keys: keys('city', ['taxiI', 'busI', 'metroI', 'feetI']) },
  { tag: 'taxi', from: 'city', keys: keys('city', ['left', 'straight', 'right', 'stopP']) },
  { tag: 'food', from: 'city-food', keys: keys('city', [...Object.keys(CITY_DATA.FOOD), ...Object.keys(CITY_DATA.MARKET)]) },
  { tag: 'prices', from: 'city-food', keys: keys('city', Object.keys(CITY_DATA.NUM).map(n => 'lari_' + n)) },
]
// Модули A2, B1 и B2: теги — из поля tags слова, без него — id модуля
for (const [data] of MODS) {
  const by = {}
  for (const [k, w] of Object.entries(data.WORDS)) for (const t of (w.tags ?? [data.id])) (by[t] ??= []).push(`${data.id}:${k}`)
  for (const [t, list] of Object.entries(by)) DECKS.push({ tag: t, from: data.id, keys: list })
}
/** Теги, которые обязаны всплывать до конца A2 (раздел 4.3): тест плана уроков сверяется с этим списком. */
export const MUST_RECALL = ['letters', 'greet', 'numbers', 'clock', 'day', 'places', 'where', 'taxi', 'food', 'prices']

// ───────── Воспроизводимая случайность: сид — дата и номер урока ─────────
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) } return h >>> 0 }
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const today = () => { try { return window.__lkDate ?? new Date().toISOString().slice(0, 10) } catch { return '1970-01-01' } }
const seededShuffle = (a, r) => a.map(x => [r(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1])

/** Что уже пройдено к модулю id и с каким весом: прошлый модуль 40%, остальные A2 35%, A1 25%.
 *  Для модуля B1 (план B1, раздел 4.4): прошлый модуль 40%, остальные B1 30%, A2 20%, A1 10%.
 *  Для модуля B2: прошлый модуль 35%, остальные B2 25%, B1 25%, A2 10%, A1 5%. */
export function pastOf(id, have = m => true) {
  const at = COURSE_ORDER.indexOf(id)
  const past = (at < 0 ? COURSE_ORDER : COURSE_ORDER.slice(0, at)).filter(have)
  const prev = [...past].reverse().find(m => !A1.has(m)) ?? null
  if (B2_IDS.has(id)) {
    const rest = past.filter(m => m !== prev), old = m => !B2_IDS.has(m) && !B1_IDS.has(m)
    return { past, groups: [[0.35, past.filter(m => m === prev)], [0.25, rest.filter(m => B2_IDS.has(m))], [0.25, rest.filter(m => B1_IDS.has(m))], [0.1, rest.filter(m => old(m) && !A1.has(m))], [0.05, rest.filter(m => A1.has(m))]] }
  }
  if (B1_IDS.has(id)) {
    const rest = past.filter(m => m !== prev)
    return { past, groups: [[0.4, past.filter(m => m === prev)], [0.3, rest.filter(m => B1_IDS.has(m))], [0.2, rest.filter(m => !B1_IDS.has(m) && !A1.has(m))], [0.1, rest.filter(m => A1.has(m))]] }
  }
  return { past, groups: [[0.4, past.filter(m => m === prev)], [0.35, past.filter(m => m !== prev && !A1.has(m))], [0.25, past.filter(m => A1.has(m))]] }
}
// взвешенный выбор группы; пустые группы отдают свой вес остальным
const weighted = (groups, r) => {
  const live = groups.filter(([, list]) => list.length), total = live.reduce((s, [w]) => s + w, 0)
  let x = r() * total
  for (const [w, list] of live) { if ((x -= w) < 0) return list }
  return live[live.length - 1]?.[1] ?? []
}

export function pickKeys(moduleId, tags, n, { lesson = 0, date = today() } = {}) {
  const r = rng(hash(`${date}|${moduleId}|${lesson}|${(tags ?? []).join()}`))
  const decks = DECKS.filter(d => d.keys.length && (!tags || tags.includes(d.tag)))
  const { groups } = pastOf(moduleId, m => decks.some(d => d.from === m))
  const pools = groups.map(([w, mods]) => [w, seededShuffle([...new Set(decks.filter(d => mods.includes(d.from)).flatMap(d => d.keys))], r)])
  const out = []
  while (out.length < n) {
    const pool = weighted(pools.map(([w, list]) => [w, list.filter(k => !out.includes(k))]), r)
    if (!pool.length) break
    out.push(pool[0])
  }
  return out
}

// Шаг, который годится и шагом урока (stage, done), и раундом смеси (stage, lbl, done)
const both = (mech, run, extra) => Object.assign((s, a, b) => b ? run(s, a, b) : run(s, undefined, a), { mech }, extra)

let cityLoan = null

export function installRecall(k) {
  // Шаги «Города» играет его собственный движок: ему на время дают корень нашей игры. Записи и слова — его.
  const city = () => {
    if (cityLoan?.root === k.root()) return cityLoan.b
    const root = k.root(), b = borrowCity(root), down = () => { void b.unlock() }
    root.addEventListener('pointerdown', down, { capture: true })
    cityLoan = { root, b }
    k.onReset(() => { root.removeEventListener('pointerdown', down, { capture: true }); b.release(); cityLoan = null })
    return b
  }
  const md = () => k.scope('md')
  const one = (lbl, o) => lbl ? { ...o, lbl } : o
  const cityStep = (mech, run) => (o = {}) => both(mech, (s, lbl, d) => run(city(), s, one(lbl, o), d))
  const ME_ZONES = { l: { cap: 'про меня', ka: 'მე' }, r: { cap: 'про Нино', ka: 'ის' } }
  const meCards = (pool, n) => { const next = k.deck(pool); return Array.from({ length: n }, () => {
    const key = next(), me = Math.random() < 0.5, A = mdWords[key]
    return { ic: 'md:' + key, frame: me ? A.ka : A.she, side: me ? 'l' : 'r', audio: me ? 'md:' + key : '',
      why: me ? `<b lang="ka">${A.ka}</b> — «я ${A.ru}». Про Нино было бы <b lang="ka">${A.she}</b>` : `<b lang="ka">${A.she}</b> — «она ${A.sru}». Про себя — <b lang="ka">${A.ka}</b>` } }) }
  const MORNING = ['wake', 'dress', 'coffee', 'tea', 'breakfast', 'towork']

  const ready = (mod, key, mech, opts) => {
    if (opts) return api.use(`${mod}.${mech}`, opts)
    const R = MOD_RECALL[mod]?.[key]
    if (!R) return api.use(`${mod}.${mech}`, {})
    return both(mech, (s, lbl, d) => R(k.scope(mod))(s, lbl ?? (() => ''), d))
  }
  const api = {
    use(name, opts = {}, fallback) {
      const M = mechanicOf(name), mod = name.slice(0, name.indexOf('.')), mech = name.slice(name.indexOf('.') + 1)
      if (M) return both(mech, (s, lbl, d) => M(k.scope(mod))(s, one(lbl, opts), d))
      // чужого модуля в сборке ещё нет: запасной шаг на знакомом материале — свой или три картинки на слух
      const fb = fallback ?? ((s, lbl, d) => k.bubbleRounds(s, { pool: api.pick(null, 4), n: 3, rounds: lbl ? 1 : 3, listen: true, hint: false, lbl }, d))
      return both(fallback?.mech ?? 'bubbleRounds', (s, lbl, d) => fb.length >= 3 ? fb(s, lbl ?? (() => ''), d) : fb(s, d), { fallback: true, wants: name })
    },
    part: (name, opts, fallback) => api.use(name, opts, fallback),
    pick: (tags, n, o = {}) => pickKeys(k.id, tags, n, { lesson: k.lessonNo(), ...o }),
    random(o = {}) {
      // выбор делается, когда раунд начинается: сид — дата, модуль, номер урока и место раунда в уроке
      let made = null
      const make = () => {
        const r = rng(hash(`rnd|${o.date ?? today()}|${k.id}|${o.lesson ?? k.lessonNo()}|${o.n ?? 0}`))
        const have = Object.keys(ROUNDS)
        const { groups } = pastOf(k.id, m => have.includes(m))
        const mod = weighted(groups, r)
        const from = mod[Math.floor(r() * mod.length)]
        const list = ROUNDS[from]
        return list?.length ? list[Math.floor(r() * list.length)](r) : api.use('none.none')
      }
      return both('recall', (s, lbl, d) => (made ??= make())(s, lbl ?? (() => 'Повторение'), d))
    },
    city: {
      taxi: cityStep('taxiLevel', (b, s, o, d) => b.steps.taxiLevel(s, { rides: 1, ...o }, d)),
      where: cityStep('whereRounds', (b, s, o, d) => b.steps.whereRounds(s, { rounds: o.lbl ? 1 : 2, ...o }, d)),
      bus: cityStep('busLevel', (b, s, o, d) => b.steps.busLevel(s, { goal: 2, pool: ['home', 'center', 'station'], ...o }, d)),
      sign: cityStep('signLevel', (b, s, o, d) => b.steps.signLevel(s, { pairs: o.lbl ? [['home', 'center']] : [['home', 'center'], ['sea', 'station']], ...o }, d)),
      shiZe: cityStep('sortRounds', (b, s, o, d) => b.steps.sortRounds(s, { cards: b.cards.szCards(o.n ?? (o.lbl ? 1 : 4)), zones: b.zones.SZ_ZONES, hint: !o.lbl, ...o }, d)),
      howWhere: cityStep('sortRounds', (b, s, o, d) => b.steps.sortRounds(s, { cards: b.cards.hwCards(o.n ?? (o.lbl ? 1 : 4)), zones: b.zones.HW_ZONES, hint: !o.lbl, ...o }, d)),
      fromTo: cityStep('sortRounds', (b, s, o, d) => b.steps.sortRounds(s, { cards: b.cards.ftCards(o.n ?? (o.lbl ? 1 : 4)), zones: b.zones.FT_ZONES, hint: !o.lbl, ...o }, d)),
    },
    cityFood: {
      // orders — что просит гость: [['f_coffee'], ['f_khach', 'f_wine']]; buy — покупки на рынке: ['f_cheese']
      counter: cityStep('counterLevel', (b, s, o, d) => b.steps.counterLevel(s, { ...o,
        orders: o.buy ? o.buy.map(x => b.buy(x)) : (o.orders ?? (o.lbl ? [['f_coffee']] : [['f_coffee'], ['f_khach']])).map(it => b.order(it)), ...(o.buy ? { goods: b.GOODS } : {}) }, d)),
      price: cityStep('priceLevel', (b, s, o, d) => b.steps.priceLevel(s, { rounds: o.lbl ? [['f_coffee']] : [['f_coffee'], ['f_tea', 'f_water']], ...o }, d)),
      cheap: cityStep('cheapLevel', (b, s, o, d) => b.steps.cheapLevel(s, { rounds: o.lbl ? 1 : 3, ...o }, d)),
      wantBuy: cityStep('sortRounds', (b, s, o, d) => b.steps.sortRounds(s, { cards: b.cards.wbCards(o.n ?? (o.lbl ? 1 : 4)), zones: b.zones.WB_ZONES, hint: !o.lbl, ...o }, d)),
    },
    // Готовые шаги разминок B1 (план B1, раздел 2.2): один раунд родной механики модуля A2 на его материале.
    // Без параметров — раунд из RECALL модуля; с параметрами — та же механика через recall.use('модуль.механика', opts).
    pastYesterday: { stamp: o => ready('past-yesterday', 'stamp', 'stampLevel', o), trail: o => ready('past-yesterday', 'trail', 'trailLevel', o) },
    plansTomorrow: { timeline: o => ready('plans-tomorrow', 'timeline', 'timelineLevel', o), week: o => ready('plans-tomorrow', 'week', 'weekLevel', o) },
    plansRequests: { do: o => ready('plans-requests', 'doOne', 'doLevel', o), queue: o => ready('plans-requests', 'queueOne', 'queueLevel', o) },
    plansDirections: { house: o => ready('plans-directions', 'house', 'houseLevel', o), flick: o => ready('plans-directions', 'flick', 'flickLevel', o) },
    // Готовые шаги разминок B2: то же для механик модулей B1.
    beforeChild: { album: o => ready('before-child', 'album', 'albumLevel', o), shutter: o => ready('before-child', 'shutter', 'shutterLevel', o) },
    beforeSuddenly: { stretch: o => ready('before-suddenly', 'stretch', 'stretchLevel', o), comic: o => ready('before-suddenly', 'comic', 'comicLevel', o) },
    beforeRoad: { train: o => ready('before-road', 'train', 'trainLevel', o), route: o => ready('before-road', 'route', 'routeLevel', o) },
    likeTaste: { showcase: o => ready('like-taste', 'showcase', 'showcaseLevel', o), taste: o => ready('like-taste', 'taste', 'tasteLevel', o) },
    likeFeel: { cozy: o => ready('like-feel', 'cozy', 'cozyLevel', o), kind: o => ready('like-feel', 'kind', 'kindLevel', o) },
    likeGift: { wrap: o => ready('like-gift', 'wrap', 'wrapLevel', o), guests: o => ready('like-gift', 'guests', 'guestsLevel', o) },
    ifThen: { forecast: o => ready('if-then', 'forecast', 'forecastLevel', o), must: o => ready('if-then', 'must', 'mustLevel', o) },
    ifDream: { balloon: o => ready('if-dream', 'balloon', 'balloonLevel', o), would: o => ready('if-dream', 'would', 'wouldLevel', o) },
    ifWhy: { chain: o => ready('if-why', 'chain', 'chainLevel', o), argue: o => ready('if-why', 'argue', 'catArgueLevel', o) },
    myDay: {
      order: (o = {}) => both('orderLevel', (s, lbl, d) => md().orderLevel(s, { keys: ['wake', 'coffee', 'towork'], sub: 'пишет, что делает утром', ...o }, d)),
      hand: (o = {}) => both('handRounds', (s, lbl, d) => md().handRounds(s, { rounds: lbl ? 1 : 2, hint: !lbl, ...one(lbl, o) }, d)),
      truth: (o = {}) => both('truthRounds', (s, lbl, d) => md().truthRounds(s, { pool: MORNING, rounds: lbl ? 1 : 2, intro: 'Нино прислала фото и подписала. Подпись правдивая?', ...one(lbl, o) }, d)),
      meShe: (o = {}) => both('sortRounds', (s, lbl, d) => k.sortRounds(s, { cards: meCards(o.pool ?? MORNING, o.n ?? (lbl ? 1 : 4)), zones: ME_ZONES, hint: !lbl, ...one(lbl, o) }, d)),
    },
  }

  // Раунды случайного повторения: тема → её родная механика. Модули A2 добавляют свои через RECALL в mechanics.ts
  const pickOf = (r, list) => list[Math.floor(r() * list.length)]
  const ROUNDS = {
    'my-day': [() => api.myDay.hand(), () => api.myDay.truth(), () => api.myDay.meShe()],
    city: [() => api.city.taxi({ fuse: 4000 }), () => api.city.where(), () => api.city.shiZe(), () => api.city.howWhere(), () => api.city.fromTo(),
      r => api.city.sign({ pairs: [pickOf(r, [['home', 'center'], ['sea', 'station'], ['bazaar', 'sea'], ['busstop', 'home']])] })],
    'city-food': [() => api.cityFood.wantBuy(), r => api.cityFood.price({ rounds: [[pickOf(r, ['f_coffee', 'f_khach', 'f_tea', 'f_wine'])]] }),
      r => api.cityFood.counter({ orders: [[pickOf(r, ['f_coffee', 'f_khinkali', 'f_beer', 'f_khach'])]] })],
  }
  for (const [d, , m] of MODS) {
    const list = Object.values(m.RECALL ?? {}).map(f => () => { const p = f(k.scope(d.id)); return both(p.mech ?? 'recall', (s, lbl, done) => p(s, lbl, done)) })
    if (list.length) ROUNDS[d.id] = list
  }
  return api
}
