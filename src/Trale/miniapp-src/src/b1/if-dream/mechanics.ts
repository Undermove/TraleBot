// Новые механики модуля «Если бы я…» (план B1, раздел 12.2): balloonLevel «Воздушный шар» и wouldLevel «Что бы ты сделал».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки),
// она берёт из kit — так её смогут запустить и другие модули (recall.use('if-dream.<имя>', opts)), и слова с записями
// при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
// Сцена неба (scene.ts) грузится отдельным куском, когда «Воздушный шар» открывается.
// Главное правило модуля без терминов: мечта — «вот бы» (ნეტავ + მქონდეს), «я бы» — хвост დი, «если бы» — რომ + მქონდეს.
// Грузинский — копией из material.json (половинки — куски строк таблицы; ловушки — формы «куплю», «купил» из материала).
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'
import { bomboraBody, bomboraRig } from '../../lessonkit/puppets'
import { HEADS } from './pics'
import './if-dream.css'

const ka = (s: string) => `<b lang="ka">${s}</b>`
const once = <T,>(fn: () => T) => { let v: T | undefined; return () => (v ??= fn()) }

/* ═════════ Мечты: половинки фраз, ловушки, что внизу под шаром ═════════ */
export type Land = 'sea' | 'island' | 'mount' | 'house' | 'village' | 'city' | 'sky' | 'rain'
export type DreamSet = 'wish' | 'would' | 'if'
export interface Dream {
  /** Запись целой фразы (ключ слова модуля). */
  key: string
  set: DreamSet
  /** Левая и правая половинки; между ними — пробел или запятая. */
  L: string
  R: string
  sep: ' ' | ', '
  /** Ловушки правой половинки: та же фраза с «куплю» или «купил» вместо «купил бы» (или «есть» вместо «был бы»). */
  trapsR: string[]
  /** Ловушки левой половинки: «есть» вместо «если бы было». */
  trapsL?: string[]
  land: Land
}
export const DREAMS: Dream[] = [
  // часть I: «вот бы…» — щель на месте «был бы»
  { key: 'netav_sakhli', set: 'wish', L: 'ნეტავ დიდი სახლი', R: 'მქონდეს!', sep: ' ', trapsR: ['მაქვს', 'მქონდა'], land: 'house' },
  { key: 'neta_puli', set: 'wish', L: 'ნეტა ბევრი ფული', R: 'მქონდეს.', sep: ' ', trapsR: ['მაქვს', 'მყავდეს'], land: 'city' },
  { key: 'minda_dzma', set: 'wish', L: 'ძალიან მინდა ძმა', R: 'მყავდეს', sep: ' ', trapsR: ['მქონდეს', 'მყავს'], land: 'village' },
  { key: 'minda_photo', set: 'wish', L: 'მინდა ფოტოაპარატი', R: 'მქონდეს', sep: ' ', trapsR: ['მყავდეს', 'მაქვს'], land: 'mount' },
  // часть II: «я бы…» — щель на месте «купил бы», «жил бы», «поехал бы»
  { key: 'did_sakhls', set: 'would', L: 'დიდ სახლს', R: 'ვიყიდდი', sep: ' ', trapsR: ['ვიყიდი', 'ვიყიდე'], land: 'house' },
  { key: 'dzaghls_vikiddi', set: 'would', L: 'ძაღლს', R: 'ვიყიდდი', sep: ' ', trapsR: ['ვიყიდი', 'ვიყიდე'], land: 'village' },
  { key: 'p_live_sea', set: 'would', L: 'ზღვის პირას', R: 'ვიცხოვრებდი', sep: ' ', trapsR: ['ვიცხოვრებ', 'ვცხოვრობდი'], land: 'sea' },
  { key: 'p_live_island', set: 'would', L: 'კუნძულზე', R: 'ვიცხოვრებდი', sep: ' ', trapsR: ['ვიცხოვრებ', 'ვიცხოვრე'], land: 'island' },
  { key: 'p_go_mount', set: 'would', L: 'მთაში', R: 'წავიდოდი', sep: ' ', trapsR: ['წავალ', 'წავედი'], land: 'mount' },
  { key: 'p_go_sea', set: 'would', L: 'ზღვაზე', R: 'წავიდოდი', sep: ' ', trapsR: ['წავალ', 'წავედი'], land: 'sea' },
  { key: 'p_tsigns', set: 'would', L: 'წიგნს', R: 'წავიკითხავდი', sep: ' ', trapsR: ['წავიკითხავ', 'წავიკითხე'], land: 'city' },
  { key: 'p_sakartvelo', set: 'would', L: 'საქართველოში', R: 'წავიდოდი', sep: ' ', trapsR: ['წავალ', 'წავედი'], land: 'mount' },
  // часть III: «если бы…» — половинки целых строк таблицы
  { key: 'p_puli_sakhli', set: 'if', L: 'ფული რომ მქონდეს', R: 'დიდ სახლს ვიყიდდი', sep: ', ', trapsR: ['დიდ სახლს ვიყიდი'], trapsL: ['ფული მაქვს', 'ფული რომ მქონდა'], land: 'house' },
  { key: 'p_dro_tsigni', set: 'if', L: 'რომ დრო მქონდეს', R: 'წიგნს წავიკითხავდი', sep: ', ', trapsR: ['წიგნს წავიკითხავ'], trapsL: ['დრო მაქვს', 'რომ დრო მქონდა'], land: 'city' },
  { key: 'p_mdidari', set: 'if', L: 'რომ მდიდარი ვიყო', R: 'ვიმოგზაურებდი', sep: ', ', trapsR: [], trapsL: ['მდიდარი ვარ'], land: 'sea' },
  { key: 'p_prinveli', set: 'if', L: 'რომ ფრინველი ვიყო', R: 'გავფრინდებოდი', sep: ', ', trapsR: [], land: 'sky' },
  { key: 'p_tsvimdes', set: 'if', L: 'რომ წვიმდეს', R: 'სახლში დავრჩებოდი', sep: ', ', trapsR: [], land: 'rain' },
  { key: 'p_kartuli', set: 'if', L: 'რომ ქართული მეცოდინა', R: 'საქართველოში წავიდოდი', sep: ', ', trapsR: ['საქართველოში წავალ'], land: 'mount' },
]
/** Что значит ловушка — для подсказки после ошибки. */
const TRAP_RU: Record<string, string> = {
  'მაქვს': '«есть» — это про то, что уже есть', 'მქონდა': '«был» — это про «тогда», а не мечта', 'მყავს': '«есть» — уже есть', 'მყავდეს': 'для живых: брат, собака',
  'მქონდეს': 'для вещей', 'ვიყიდი': '«куплю» — про завтра', 'ვიყიდე': '«купил» — про вчера', 'ვიცხოვრებ': '«буду жить» — план, не мечта',
  'ვცხოვრობდი': '«жил тогда» — воспоминание, не мечта', 'ვიცხოვრე': '«пожил» — один раз, было', 'წავალ': '«поеду» — про завтра', 'წავედი': '«поехал» — уже было',
  'წავიკითხავ': '«прочитаю» — план', 'წავიკითხე': '«прочитал» — уже было',
}
const verbOf = (s: string) => s.split(' ').pop()!.replace(/[.!?,]+$/, '')
/** Хвост, который мигает после ошибки: «дი» у «я бы», «დეს» у «вот бы был». */
const tailOf = (s: string) => { const w = verbOf(s); return w.endsWith('დი') ? 'დი' : w.endsWith('დეს') ? 'დეს' : '' }
/** Фраза с подсвеченным хвостом (hot — мигает). */
function tailMarked(s: string, hot = false) {
  const t = tailOf(s); if (!t) return s
  const m = s.match(/^(.*?)([.!?]*)$/)!, body = m[1], end = m[2]
  return `${body.slice(0, body.length - t.length)}<u class="idr-tail${hot ? ' hot' : ''}">${t}</u>${end}`
}

/* ═════════ «Воздушный шар»: сбрось мешок, который продолжает мечту ═════════ */
export interface BalloonOpts {
  rounds: number
  /** text — фраза с щелью на виду; ear — фраза только звучит, текст скрыт. */
  mode?: 'text' | 'ear'
  /** then — дана первая половинка, ищешь вторую; if — наоборот; both — по очереди. */
  half?: 'if' | 'then' | 'both'
  /** Какие мечты: «вот бы» (часть I), «я бы» (часть II), «если бы» (часть III) или все, что уже были. */
  set?: DreamSet | 'mix'
  /** Рука и подсказка на первом ходе. */
  hint?: boolean
  lbl?: Lbl
}
interface Round { d: Dream; gap: 'L' | 'R'; right: string; opts: string[] }

const balloonLevel = (kit: Kit) => (stage: HTMLElement, o: BalloonOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic, shuffle } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  kit.onReset(() => { alive = false })
  const ear = o.mode === 'ear'
  const sets: DreamSet[] = o.set === 'mix' ? ['wish', 'would', 'if'] : [o.set ?? 'wish']
  const pool = DREAMS.filter((d) => sets.includes(d.set))
  const next = kit.deck(pool)

  // ── раунды: щель справа или слева, три мешка — верный, ловушка формы, ловушка смысла ──
  const plan: Round[] = []
  for (let i = 0; i < o.rounds; i++) {
    let d = next()
    for (let t = 0; t < 4 && plan.length && plan[plan.length - 1].d.key === d.key; t++) d = next()
    const gap: 'L' | 'R' = o.half === 'if' ? 'L' : o.half === 'both' ? (i % 2 ? 'L' : 'R') : 'R'
    const others = shuffle(pool.filter((x) => x.key !== d.key))
    let right: string, traps: string[]
    if (gap === 'R') {
      right = d.R
      const meaning = others.map((x) => x.R).filter((r) => r !== d.R && verbOf(r) !== verbOf(d.R))
      traps = d.set === 'if' ? [...d.trapsR.slice(0, 1), ...meaning].slice(0, 2) : d.trapsR.slice(0, 2)
    } else {
      right = d.L
      const meaning = others.map((x) => x.L).filter((l) => l !== d.L)
      traps = [...(d.trapsL ?? []).slice(0, 1), ...meaning].slice(0, 2)
    }
    plan.push({ d, gap, right, opts: shuffle([right, ...traps]) })
  }

  // ── экран ──
  kit.fill(stage)
  stage.classList.add('idr-bl-stage')
  const head = $(`<div class="idr-head"></div>`)
  const card = $(`<div class="idr-card"></div>`)
  const sky = $(`<div class="idr-sky"><div class="idr-bags"></div><div class="idr-alt" aria-hidden="true"></div></div>`)
  const bagsEl = sky.querySelector<HTMLElement>('.idr-bags')!, altEl = sky.querySelector<HTMLElement>('.idr-alt')!
  stage.replaceChildren(head, card, sky)

  let r = 0, alt = 0, streak = 0, best = 0, first = !o.lbl && !!o.hint, busy = true
  const st = { round: 0, alt: 0 }
  ;(window as any).__balloon = st
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Высота: <b>${alt}</b> м${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()

  const sc = once(() => import('./scene').then(({ makeSkyScene }) => {
    const s = makeSkyScene(sky, { level: kit.lessonNo() + 1, reduced: kit.reduced(), heads: [HEADS.me, HEADS.you, HEADS.he] })
    kit.onReset(() => s.destroy())
    return s
  }))
  void sc()

  const sentence = (x: Round, filled: boolean, hot = false) => {
    const slot = filled ? `<span class="idr-slot full">${tailMarked(x.right, hot)}</span>` : `<span class="idr-slot${hot ? ' hint' : ''}">${hot && tailOf(x.right) ? `…<u class="idr-tail hot">${tailOf(x.right)}</u>` : ''}</span>`
    return x.gap === 'R' ? `${x.d.L}${x.d.sep.trim()} ${slot}` : `${slot}${x.d.sep.trim()} ${x.d.R}`
  }
  function drawCard(x: Round, filled = false, hot = false) {
    const w = W(x.d.key)
    const pic = ear && !filled ? '' : `<span class="idr-pic">${kit.IC(w.ic as string)}</span>`
    card.innerHTML = ear && !filled
      ? `<button class="ear loud" aria-label="Послушать">${kit.EAR}</button><span class="hidden-txt">Слушай мечту: какой мешок сбросить?</span>`
      : `${pic}<div class="idr-say"><b lang="ka">${sentence(x, filled, hot)}</b><span class="${filled ? 'ru' : 'tr'}">${filled ? w.ru : 'мечта: ' + w.ru}</span></div><button class="ear" aria-label="Послушать">${kit.EAR}</button>`
    card.querySelector<HTMLElement>('.ear')!.onclick = () => kit.say(x.d.key)
  }

  function show() {
    if (!alive) return
    untip(); unghost()
    const x = plan[r]; st.round = r
    drawCard(x)
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in')
    if (ear) later(() => alive && kit.say(x.d.key), 300)
    bagsEl.replaceChildren(...x.opts.map((t, i) => {
      const b = $(`<button class="idr-bag" style="--i:${i}" data-t="${t}"${t === x.right ? ' data-go="1"' : ''}><span class="idr-rope" aria-hidden="true"></span><span class="idr-sack"><b lang="ka">${t}</b><span class="tr">${cyr(t)}</span></span></button>`)
      b.onclick = () => drop(b, t)
      return b
    }))
    const hook = () => void sc().then((s) => { if (alive) s.anchors([...bagsEl.querySelectorAll<HTMLElement>('.idr-bag:not(.cut)')]) })
    hook(); later(hook, 450)
    busy = false
    if (first) later(() => {
      if (!alive || busy) return
      const b = bagsEl.querySelector<HTMLElement>('[data-go]')
      if (b) { ghost(b, null); tip(bagsEl, x.gap === 'R' ? `Сбрось мешок, который продолжает мечту. Мечта — с хвостом ${ka(tailOf(x.right) || 'დეს')}` : 'Сбрось мешок с началом мечты', 'above') }
    }, 700)
    first = false
  }

  async function drop(b: HTMLElement, t: string) {
    if (busy || !alive) return
    const x = plan[r]
    untip(); unghost()
    if (t !== x.right) {
      fx.bad(); haptic('bad'); streak = 0; score(); shake(b)
      b.classList.remove('tug'); void b.offsetWidth; b.classList.add('tug')
      void sc().then((s) => alive && s.wobble())
      if (!ear) drawCard(x, false, true); else kit.say(x.d.key)
      const why = TRAP_RU[verbOf(t)] ?? TRAP_RU[t]
      const tail = tailOf(x.right)
      tip(card, why ? `${ka(verbOf(t))} — ${why}. ${tail ? `Мечта — с ${ka(tail)} на конце` : 'Посмотри на картинку мечты'}` : x.gap === 'R' ? 'Не про эту мечту. Посмотри на картинку' : `Начало мечты — с ${ka('რომ')} и «был бы»: ${ka(tail || 'მქონდეს')}`, 'below')
      return
    }
    busy = true
    const s = await sc(); if (!alive) return
    streak++; best = Math.max(best, streak); alt += 100; st.alt = alt
    fx.drop(); haptic('pop')
    b.removeAttribute('data-go'); b.classList.add('cut')
    bagsEl.querySelectorAll<HTMLElement>('.idr-bag:not(.cut)').forEach((o2) => o2.removeAttribute('data-go'))
    s.dropBag(b)
    drawCard(x, true); kit.say(x.d.key)
    fx.ok(); score()
    altEl.textContent = `+100 м`; altEl.classList.remove('pop'); void altEl.offsetWidth; altEl.classList.add('pop')
    await s.rise(x.d.land); if (!alive) return
    burst(card, 8)
    if (streak > 0 && streak % 3 === 0) { s.birds(); fx.level(); kit.tone(1500, 0.06, 'sine', 0.05); kit.tone(2100, 0.08, 'sine', 0.04) }
    r++
    if (r < plan.length) later(show, 700)
    else {
      await kit.wait(500); if (!alive) return
      head.classList.add('fin')
      bagsEl.replaceChildren(); s.clearRopes()
      card.innerHTML = `<div class="idr-fin"><span>Шар поднялся над облаками</span><b>${alt} м</b></div>`
      await s.sunset(); if (!alive) return
      fx.win(); later(done, 600)
    }
  }
  show()
}

/* ═════════ «Что бы ты сделал»: поймай пузырь с мечтой, пока он не улетел ═════════ */
export interface WouldOpts {
  /** Сколько карточек-ситуаций. */
  cards: number
  /** Ответ собрать из слов (с ловушками), засчитывается любой ответ с «бы» к этой ситуации. */
  build?: boolean
  /** Ситуация только звучит: вопрос Нино по-грузински, подпись скрыта. */
  ear?: boolean
  /** wish — «вот бы» (часть I), would — «я бы», if — «если бы». */
  set?: DreamSet
  hint?: boolean
  lbl?: Lbl
}
interface Sit {
  set: DreamSet
  /** Ситуация по-русски и её картинка. */
  ru: string
  pic: string
  /** Начало по-грузински (часть III): «если бы…». */
  ka?: string
  /** Верные ответы (ключи слов модуля). */
  good: string[]
  /** Ловушки: та же мечта с «куплю / купил», или ответ к другой ситуации. */
  bad: string[]
  /** Для сборки: слова и ловушки. */
  tiles?: string[]
}
export const SITS: Sit[] = [
  // «вот бы» — что скажет Бомбора
  { set: 'wish', ru: 'В кармане пусто', pic: 'wallet_empty', good: ['neta_puli'], bad: ['minda_dzma', 'minda_photo'] },
  { set: 'wish', ru: 'Бомбора смотрит на большой дом', pic: 'house_buy', good: ['netav_sakhli'], bad: ['minda_davlio', 'minda_dzma'] },
  { set: 'wish', ru: 'Все играют с братьями, а Бомбора один', pic: 'play_dream', good: ['minda_dzma'], bad: ['minda_photo', 'neta_puli'] },
  { set: 'wish', ru: 'Красивые горы, а снять нечем', pic: 'mount', good: ['minda_photo'], bad: ['netav_sakhli', 'minda_davlio'] },
  { set: 'wish', ru: 'Жарко, хочется пить', pic: 'glass', good: ['minda_davlio'], bad: ['minda_photo', 'netav_sakhli'] },
  // «я бы» — что бы ты сделал
  { set: 'would', ru: 'У тебя миллион', pic: 'money_bag', good: ['did_sakhls', 'dzaghls_vikiddi', 'vimogzaurebdi'], bad: ['p_sakhlshi', 'davisvenebdi'],
    tiles: ['დიდ', 'სახლს', 'ძაღლს', 'ვიყიდდი', 'ვიყიდი', 'ვიყიდე'] },
  { set: 'would', ru: 'Можно жить где хочешь', pic: 'island', good: ['p_live_sea', 'p_live_island', 'p_live_mount'], bad: ['p_tsigns', 'me_shevchamdi'],
    tiles: ['ზღვის', 'პირას', 'კუნძულზე', 'ვიცხოვრებდი', 'ვიცხოვრებ', 'ვცხოვრობდი'] },
  { set: 'would', ru: 'Целая неделя отпуска', pic: 'travel', good: ['p_go_mount', 'p_go_sea', 'p_sakartvelo'], bad: ['p_sakhlshi', 'did_sakhls'],
    tiles: ['მთაში', 'ზღვაზე', 'წავიდოდი', 'წავალ', 'წავედი'] },
  { set: 'would', ru: 'Свободный вечер дома', pic: 'clock_dream', good: ['p_tsigns', 'davisvenebdi', 'vimgherebdi'], bad: ['p_go_sea', 'dzaghls_vikiddi'],
    tiles: ['წიგნს', 'წავიკითხავდი', 'წავიკითხავ', 'წავიკითხე', 'დავისვენებდი'] },
  { set: 'would', ru: 'На площади играет музыка', pic: 'sing_dream', good: ['vitsekvebdi', 'vimgherebdi'], bad: ['p_tsigns', 'p_live_mount'],
    tiles: ['ვიცეკვებდი', 'ვიცეკვებ', 'ვიმღერებდი', 'ვიმღერებ'] },
  // «если бы» — начало дано, ответ — вторая половинка
  { set: 'if', ru: 'Если бы у тебя были деньги…', ka: 'ფული რომ მქონდეს,', pic: 'wallet_empty', good: ['did_sakhls', 'vimogzaurebdi'], bad: ['p_sakhlshi'],
    tiles: ['დიდ', 'სახლს', 'ვიყიდდი', 'ვიყიდი', 'ვიყიდე'] },
  { set: 'if', ru: 'Если бы было время…', ka: 'რომ დრო მქონდეს,', pic: 'clock_dream', good: ['p_tsigns', 'dagekhmarebodi'], bad: ['did_sakhls'],
    tiles: ['წიგნს', 'წავიკითხავდი', 'წავიკითხავ', 'წავიკითხე'] },
  { set: 'if', ru: 'Если бы ты был птицей…', ka: 'რომ ფრინველი ვიყო,', pic: 'bird', good: ['gavprindebodi'], bad: ['p_sakhlshi', 'p_tsigns'] },
  { set: 'if', ru: 'Если бы шёл дождь…', ka: 'რომ წვიმდეს,', pic: 'rain_home', good: ['p_sakhlshi'], bad: ['p_go_sea', 'gavprindebodi'],
    tiles: ['სახლში', 'დავრჩებოდი', 'ზღვაზე', 'წავიდოდი'] },
  { set: 'if', ru: 'Если бы ты знал грузинский…', ka: 'რომ ქართული მეცოდინა,', pic: 'map_dream', good: ['p_sakartvelo'], bad: ['p_sakhlshi', 'did_sakhls'],
    tiles: ['საქართველოში', 'წავიდოდი', 'წავალ', 'წავედი'] },
]
/** Слова, из которых сборка принимает ответ: ключ слова → его слова по порядку. */
const tokens = (kit: Kit, k: string) => kit.W(k).ka.replace(/[.!?,]+/g, '').split(' ')

const wouldLevel = (kit: Kit) => (stage: HTMLElement, o: WouldOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic, shuffle } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  kit.onReset(() => { alive = false })
  const set = o.set ?? 'would'
  const pool = SITS.filter((s) => s.set === set && (!o.build || s.tiles))
  const deck = kit.deck(pool)
  const cards: Sit[] = []
  for (let i = 0; i < o.cards; i++) { let s = deck(); for (let t = 0; t < 4 && cards.length && cards[cards.length - 1] === s; t++) s = deck(); cards.push(s) }
  const ask = set === 'wish' ? null : set === 'if' ? 'ras_gaaketebdi' : 'ras_izamdi'

  kit.fill(stage)
  stage.classList.add('idr-wd-stage')
  const head = $(`<div class="idr-head"></div>`)
  const card = $(`<div class="idr-sit"></div>`)
  const arena = $(`<div class="idr-arena"><div class="idr-dreamcloud" aria-hidden="true"><span class="idr-dc-pic"></span></div><div class="idr-pup"></div><div class="idr-pool"></div><div class="idr-build" hidden></div></div>`)
  stage.replaceChildren(head, card, arena)
  const pup = arena.querySelector<HTMLElement>('.idr-pup')!, poolEl = arena.querySelector<HTMLElement>('.idr-pool')!, buildEl = arena.querySelector<HTMLElement>('.idr-build')!
  const dc = arena.querySelector<HTMLElement>('.idr-dreamcloud')!, dcPic = arena.querySelector<HTMLElement>('.idr-dc-pic')!
  pup.innerHTML = bomboraBody('think')
  let rig: ReturnType<typeof bomboraRig> | null = null
  try { rig = bomboraRig(pup.querySelector('svg')); rig.pose('rest') } catch { /* без анимации */ }
  const gallery = $(`<div class="idr-gallery" aria-hidden="true"></div>`)
  arena.append(gallery)

  let i = 0, got = 0, streak = 0, first = !o.lbl && !!o.hint, busy = true, driftT = 0
  const st = { card: 0, got: 0 }
  ;(window as any).__would = st
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Мечты: <b>${got}</b>${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()

  function deal() {
    if (!alive) return
    untip(); unghost(); clearInterval(driftT)
    const s = cards[i]; st.card = i
    dc.classList.remove('on', 'party'); dcPic.innerHTML = ''
    pup.innerHTML = bomboraBody('think')
    try { rig = bomboraRig(pup.querySelector('svg')); rig.pose('rest') } catch { rig = null }
    const q = ask ? W(ask) : null
    card.innerHTML = o.ear
      ? `<span class="idr-pic">${kit.IC(s.pic)}</span><div class="idr-say">${s.ka ? `<b lang="ka">${s.ka}</b>` : ''}<span class="hidden-txt">${q ? 'Слушай вопрос Нино' : 'Что скажет Бомбора?'}</span></div><button class="ear loud" aria-label="Послушать">${kit.EAR}</button>`
      : `<span class="idr-pic">${kit.IC(s.pic)}</span><div class="idr-say">${s.ka ? `<b lang="ka">${s.ka}</b>` : ''}<span class="ru">${s.ru}</span>${q ? `<span class="q"><b lang="ka">${q.ka}</b> ${q.ru}</span>` : '<span class="q">Что скажет Бомбора?</span>'}</div>${q ? `<button class="ear" aria-label="Послушать">${kit.EAR}</button>` : ''}`
    card.querySelector<HTMLElement>('.ear')?.addEventListener('click', () => ask && kit.say(ask))
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in')
    if (ask) later(() => alive && kit.say(ask), 300)
    if (o.build && s.tiles) buildRound(s); else bubbles(s)
  }

  // ── пузыри: всплывают снизу и встают; если долго не ловить — улетают и приходят заново ──
  function bubbles(s: Sit) {
    buildEl.hidden = true; poolEl.hidden = false; arena.classList.remove('build')
    const right = shuffle(s.good)[0]
    const opts = shuffle([right, ...shuffle(s.bad).slice(0, 2)])
    poolEl.replaceChildren(...opts.map((k, j) => {
      const w = W(k)
      // кнопка стоит на месте (её можно нажать в любой момент), плавает только пузырь внутри
      const b = $(`<button class="idr-bub" style="--j:${j}" data-k="${k}"${k === right ? ' data-go="1"' : ''}><span class="idr-bub-in"><b lang="ka">${w.ka}</b><span class="tr">${cyr(w.ka)}</span></span></button>`)
      b.onclick = () => pick(b, k, s)
      return b
    }))
    busy = false
    let life = 0
    // темп: через 9 с пузыри улетают вверх и всплывают заново (серия сгорает)
    driftT = kit.every(() => {
      if (!alive || busy) return
      life += 0.5
      if (life >= 9) {
        life = 0; streak = 0; score(); fx.tick()
        poolEl.classList.add('away')
        later(() => { if (!alive) return; poolEl.classList.remove('away'); poolEl.querySelectorAll('.idr-bub').forEach((x) => { x.classList.remove('in'); void (x as HTMLElement).offsetWidth; x.classList.add('in') }) }, 650)
      }
    }, 500)
    poolEl.querySelectorAll('.idr-bub').forEach((x) => x.classList.add('in'))
    if (first) later(() => {
      if (!alive || busy) return
      const b = poolEl.querySelector<HTMLElement>('[data-go]')
      if (b) { ghost(b, dc); tip(arena, set === 'wish' ? `Поймай мечту Бомборы: ${ka('ნეტავ')} или ${ka('მინდა')} + «был бы»` : `Поймай ответ «я бы» — с ${ka('დი')} на конце`, 'above') }
    }, 900)
    first = false
  }

  function pick(b: HTMLElement, k: string, s: Sit) {
    if (busy || !alive) return
    untip(); unghost()
    if (!s.good.includes(k)) {
      fx.bad(); haptic('bad'); streak = 0; score(); shake(b)
      b.classList.add('pop-bad'); b.removeAttribute('data-go')
      later(() => b.remove(), 380)
      pup.innerHTML = bomboraBody('think')
      tip(card, `${ka(W(k).ka)} — ${W(k).ru}. ${s.set === 'wish' ? 'Это другая мечта' : 'Не про эту картинку'}`, 'below')
      return
    }
    win(b, k)
  }

  // ── сборка: слова по порядку, засчитывается любой верный ответ ──
  function buildRound(s: Sit) {
    poolEl.hidden = true; buildEl.hidden = false; arena.classList.add('build')
    const goods = s.good.filter((k) => tokens(kit, k).every((t) => s.tiles!.includes(t)))
    const target = goods[0]
    const picked: string[] = []
    const want = tokens(kit, target)
    buildEl.innerHTML = `<div class="idr-ans"></div><div class="idr-tiles">${shuffle(s.tiles!).map((t) => `<button class="idr-tile" data-t="${t}"><b lang="ka">${t}</b><span class="tr">${cyr(t)}</span></button>`).join('')}</div><button class="cta idr-send" disabled>Готово</button>`
    const ans = buildEl.querySelector<HTMLElement>('.idr-ans')!, send = buildEl.querySelector<HTMLButtonElement>('.idr-send')!
    const tiles = [...buildEl.querySelectorAll<HTMLElement>('.idr-tile')]
    const markGo = () => {
      tiles.forEach((t) => t.removeAttribute('data-go'))
      send.removeAttribute('data-go')
      const nextWord = want[picked.length]
      if (picked.length === want.length && picked.every((p, j) => p === want[j])) send.setAttribute('data-go', '1')
      else if (picked.every((p, j) => p === want[j])) tiles.find((t) => t.dataset.t === nextWord && !t.classList.contains('used'))?.setAttribute('data-go', '1')
    }
    const draw = () => {
      ans.innerHTML = picked.length ? picked.map((w, j) => `<span class="w" data-j="${j}" lang="ka">${w}</span>`).join(' ') : '<span class="ph">Собери ответ из слов</span>'
      ans.querySelectorAll<HTMLElement>('.w').forEach((x) => x.onclick = () => { const w = picked.splice(+x.dataset.j!, 1)[0]; tiles.find((t) => t.dataset.t === w && t.classList.contains('used'))?.classList.remove('used'); fx.pick(); draw() })
      send.disabled = !picked.length
      markGo()
    }
    tiles.forEach((t) => t.onclick = () => { if (busy || t.classList.contains('used')) return; picked.push(t.dataset.t!); t.classList.add('used'); fx.pick(); draw() })
    send.onclick = () => {
      if (busy) return
      const said = picked.join(' ')
      const k = s.good.find((g2) => tokens(kit, g2).join(' ') === said)
      if (k) { win(send, k); return }
      fx.bad(); haptic('bad'); streak = 0; score(); shake(ans)
      const bad = picked.find((p) => TRAP_RU[p])
      tip(ans, bad ? `${ka(bad)} — ${TRAP_RU[bad]}. Мечта — с ${ka('დი')} на конце` : 'Не та мечта или не тот порядок. Нажми на слово, чтобы убрать', 'above')
    }
    draw(); busy = false
    if (first) later(() => { if (!alive) return; const b = buildEl.querySelector<HTMLElement>('[data-go]'); if (b) { ghost(b, ans); tip(ans, `Собери «я бы…»: глагол с ${ka('დი')} на конце`, 'above') } }, 800)
    first = false
  }

  function win(from: HTMLElement, k: string) {
    busy = true; clearInterval(driftT)
    got++; streak++; st.got = got
    score(); fx.ok(); haptic('good')
    const w = W(k)
    // пузырь летит в облако-мечту над Бомборой, облако раздувается и показывает мечту
    const a = arena.getBoundingClientRect(), f = from.getBoundingClientRect(), t = dc.getBoundingClientRect()
    const fly = $(`<div class="idr-fly"><b lang="ka">${w.ka}</b></div>`)
    fly.style.left = f.left - a.left + 'px'; fly.style.top = f.top - a.top + 'px'; fly.style.width = f.width + 'px'
    arena.append(fly)
    from.classList.add('gone'); poolEl.querySelectorAll('.idr-bub').forEach((x) => x.removeAttribute('data-go'))
    requestAnimationFrame(() => { fly.style.transform = `translate(${t.left + t.width / 2 - f.left - f.width / 2}px, ${t.top + t.height / 2 - f.top - f.height / 2}px) scale(.3)`; fly.style.opacity = '0' })
    later(() => {
      if (!alive) return
      fly.remove()
      dcPic.innerHTML = kit.IC(w.ic as string)
      dc.classList.remove('on'); void dc.offsetWidth; dc.classList.add('on')
      pup.innerHTML = bomboraBody('cheer')
      try { rig = bomboraRig(pup.querySelector('svg')); rig.pose('jump') } catch { /* */ }
      kit.say(k); burst(dc, 12)
      card.querySelector('.idr-say')?.insertAdjacentHTML('beforeend', `<span class="ans"><b lang="ka">${tailMarked(w.ka)}</b></span>`)
      // в галерею мечт — маленькая карточка
      gallery.insertAdjacentHTML('beforeend', `<span class="idr-gal">${kit.IC(w.ic as string)}</span>`)
      if (streak > 0 && streak % 3 === 0) { dc.classList.add('party'); fx.level(); burst(dc, 20) }
      i++
      if (i < cards.length) later(deal, 1500)
      else {
        head.classList.add('fin')
        later(() => { if (!alive) return; gallery.classList.add('fin'); fx.win(); later(done, 1300) }, 900)
      }
    }, kit.reduced() ? 0 : 420)
  }
  deal()
}

export const MECHANICS: ModuleMechanics = { balloonLevel, wouldLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
const part = (mech: string, run: Part): Part => Object.assign(run, { mech })
export const RECALL: Record<string, (kit: Kit) => Part> = {
  balloon: (kit) => part('balloonLevel', (stage, lbl, done) => balloonLevel(kit)(stage, { rounds: 2, set: 'mix', half: 'then', lbl }, done)),
  would: (kit) => part('wouldLevel', (stage, lbl, done) => wouldLevel(kit)(stage, { cards: 1, set: 'would', lbl }, done)),
}
