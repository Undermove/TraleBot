// Новые механики модуля «Нравится» (план B1, раздел 8.2): showcaseLevel «Витрина» и tasteLevel «Свайп вкусов».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её смогут запустить и другие модули (recall.use('like-taste.<имя>', opts)),
// и слова с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
// Сцена лавки (scene.ts) грузится отдельным куском, когда «Витрина» открывается.
// Главное правило модуля — «кому»: буква в начале слова (მ — мне, გ — тебе, ს или без буквы — ему, ей).
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'
import { bomboraBody, bomboraRig, catBody } from '../../lessonkit/puppets'
import './like-taste.css'

const ka = (s: string) => `<b lang="ka">${s}</b>`
const once = <T,>(fn: () => T) => { let v: T | undefined; return () => (v ??= fn()) }
type Who = 'me' | 'you' | 'he'
type Buyer = 'me' | 'you' | 'nino' | 'cat'

/** Буква «кому» в слове: где она стоит и какая (для подсветки при ошибке). Слова — из данных модуля. */
const WHO_AT: Record<string, [number, number]> = {
  'მომწონს': [2, 1], 'მოგწონს': [2, 1], 'მოსწონს': [2, 1], 'მჭირდება': [0, 1], 'გჭირდება': [0, 1], 'სჭირდება': [0, 1],
  'მომეწონა': [2, 1], 'მოგეწონა': [2, 1], 'მახსოვს': [0, 1], 'გახსოვს': [0, 1], 'დამავიწყდა': [2, 1], 'დაგავიწყდა': [2, 1], 'დაგავიწყდეთ': [2, 1],
}
/** Фраза с подсвеченной буквой «кому» (hot — мигает: ученик ошибся). */
export function whoMarked(s: string, hot: boolean, show: boolean) {
  return s.split(' ').map((w) => {
    const bare = w.replace(/[?!.,]+$/, ''), tail = w.slice(bare.length), at = WHO_AT[bare]
    if (!at || !show) return w
    const [i, n] = at
    return `${bare.slice(0, i)}<u class="lt-who${hot ? ' hot' : ''}">${bare.slice(i, i + n)}</u>${bare.slice(i + n)}${tail}`
  }).join(' ')
}
const LETTER: Record<Who, string> = { me: 'მ', you: 'გ', he: 'ს' }
const WHO_RU: Record<Who, string> = { me: 'мне', you: 'тебе', he: 'ему, ей' }

/* ═════════ «Витрина»: отдать вещь тому, кому она нравится или нужна ═════════ */
export interface ShowcaseOpts {
  /** Сколько покупателей у прилавка, кроме твоей корзины: 2 — Бомбора и кот, 3 — ещё Нино. */
  buyers: 2 | 3
  /** Чьи фразы: мне (корзина), тебе (Бомбора), ему, ей (кот, Нино — по имени с -ს). */
  who: Who[]
  /** Что: нравится, нужно или вперемешку. */
  verb: 'like' | 'need' | 'mix'
  /** На слух: фраза только звучит. */
  ear?: boolean
  /** Ещё и «забыл» (урок 13): забытую вещь — тому, кто забыл. */
  forgot?: boolean
  rounds?: number
  /** Рука и подсказка на первом ходе. */
  hint?: boolean
  /** Подсказки-буквы у покупателей (მ, გ, ს). По умолчанию — есть, кроме режима на слух. */
  marks?: boolean
  lbl?: Lbl
}
interface Order { key: string; item: string; to: Buyer; who: Who; find: boolean }
// фразы с вещью: вещь надо найти на полке (ключ фразы → картинка вещи)
const FIND_LIKE: [string, string][] = [['p_saati', 'watch'], ['p_mtsvane', 'green'], ['p_modeli', 'model']]
const FIND_NEED: [string, string][] = [['p_shakari', 'sugar'], ['p_qolga', 'umbrella'], ['p_puli', 'money'], ['p_dro', 'hourglass'], ['p_dakhmareba', 'help']]
const FIND_FORGOT: [string, string, Buyer][] = [['p_gasaghebi', 'key', 'me'], ['p_misamarti', 'envelope', 'me'], ['p_qolga_d', 'umbrella', 'me'], ['p_puli_d', 'money', 'you'], ['p_pasporti', 'passport', 'you']]
// вещи «вот эта» для фраз без вещи: она уже лежит на прилавке под лампой
const SPOT = ['cheese', 'khach', 'red', 'blue', 'music', 'film', 'apple_lt']
const SHELF = ['watch', 'green', 'model', 'sugar', 'umbrella', 'money', 'hourglass', 'help', 'fish', 'key', 'envelope', 'passport', 'red', 'cheese', 'khach', 'music']

const showcaseLevel = (kit: Kit) => (stage: HTMLElement, o: ShowcaseOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic, shuffle } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  kit.onReset(() => { alive = false })
  const rounds = o.rounds ?? 5, marks = o.marks ?? !o.ear
  const verbs = o.verb === 'mix' ? ['like', 'need'] : [o.verb]

  // ── колода заказов ──
  const make = (who: Who, verb: string): Order => {
    const spot = () => shuffle(SPOT)[0]
    if (verb === 'forgot') {
      const f = shuffle(FIND_FORGOT.filter(([, , b]) => (who === 'me' ? b === 'me' : b === 'you')))[0] ?? FIND_FORGOT[0]
      return { key: f[0], item: f[1], to: f[2], who: f[2] === 'me' ? 'me' : 'you', find: true }
    }
    if (who === 'me') {
      const pool = verb === 'like' ? [...FIND_LIKE.map(([k, i]) => ({ key: k, item: i, find: true })), { key: 'momtsons', item: spot(), find: false }, { key: 'es_momtsons', item: spot(), find: false }]
        : [...FIND_NEED.map(([k, i]) => ({ key: k, item: i, find: true })), { key: 'mchirdeba', item: spot(), find: false }]
      return { ...shuffle(pool)[0], to: 'me', who }
    }
    if (who === 'you') return { key: verb === 'like' ? 'mogtsons' : 'gchirdeba', item: spot(), to: 'you', who, find: false }
    // ему, ей: при трёх покупателях — только по имени (ნინოს / კატას), иначе слово без имени — коту
    if (o.buyers === 3 || verb === 'like') {
      const named = [{ key: 'ninos_mostsons', item: spot(), to: 'nino' as Buyer, find: false }, { key: 'katas_tevzi', item: 'fish', to: 'cat' as Buyer, find: true }]
      if (o.buyers === 2) named.push({ key: 'mostsons', item: spot(), to: 'cat', find: false })
      const pick = shuffle(named.filter((x) => o.buyers === 3 || x.to !== 'nino'))[0]
      return { ...pick, who }
    }
    return { key: 'schirdeba', item: spot(), to: 'cat', who, find: false }
  }
  const whoDeck = kit.deck(o.who), verbDeck = kit.deck(o.forgot ? [...verbs, 'forgot'] : verbs)
  const orders: Order[] = []
  for (let i = 0; i < rounds; i++) {
    let x = make(whoDeck(), verbDeck())
    for (let t = 0; t < 4 && orders.length && orders[orders.length - 1].key === x.key; t++) x = make(whoDeck(), verbDeck())
    orders.push(x)
  }

  // ── экран ──
  kit.fill(stage)
  stage.classList.add('lt-sc-stage')
  const head = $(`<div class="round lt-head"></div>`)
  const card = $(`<div class="lt-order"></div>`)
  const shop = $(`<div class="lt-shop"><div class="lt-items"></div><div class="lt-spot" aria-hidden="true"></div></div>`)
  const items = shop.querySelector<HTMLElement>('.lt-items')!
  const spotEl = shop.querySelector<HTMLElement>('.lt-spot')!
  const BUY: Buyer[] = o.buyers === 3 ? ['me', 'you', 'nino', 'cat'] : ['me', 'you', 'cat']
  const CAP: Record<Buyer, [string, Who]> = { me: ['мне', 'me'], you: ['тебе', 'you'], nino: ['Нино', 'he'], cat: ['коту', 'he'] }
  const ninoSvg = `<svg viewBox="0 0 60 92"><path d="M10 90q2-34 20-34t20 34z" fill="#E01A3C" stroke="#2A1F18" stroke-width="3"/><path d="M14 40Q12 10 30 10Q48 10 46 40L48 56Q40 60 38 50L22 50Q20 60 12 56Z" fill="#3A2412" stroke="#2A1F18" stroke-width="2.4"/><circle cx="30" cy="36" r="14" fill="#F6CBA8" stroke="#2A1F18" stroke-width="3"/><path d="M16 34Q17 20 30 21Q43 20 44 34Q37 27 29 28Q21 28 16 34Z" fill="#3A2412"/><circle cx="25" cy="37" r="1.8" fill="#2A1F18"/><circle cx="35" cy="37" r="1.8" fill="#2A1F18"/><path d="M25 43q5 4 10 0" fill="none" stroke="#2A1F18" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="41" r="2.6" fill="#F2A7B0" opacity=".7"/><circle cx="40" cy="41" r="2.6" fill="#F2A7B0" opacity=".7"/></svg>`
  const figure: Record<Buyer, () => string> = {
    me: () => kit.IC('me'), you: () => bomboraBody('happy'), cat: () => catBody('happy'), nino: () => ninoSvg,
  }
  const row = $(`<div class="lt-buyers n${BUY.length}">${BUY.map((b) => `<button class="lt-buyer b-${b}" data-b="${b}" aria-label="${CAP[b][0]}"><span class="lt-fig">${figure[b]()}</span><span class="lt-cap">${CAP[b][0]}${marks ? ` <i lang="ka">${LETTER[CAP[b][1]]}</i>` : ''}</span><span class="lt-got" aria-hidden="true"></span></button>`).join('')}</div>`)
  stage.replaceChildren(head, card, shop, row)
  const buyers = [...row.querySelectorAll<HTMLElement>('.lt-buyer')]
  const bOf = (b: Buyer) => buyers.find((x) => x.dataset.b === b)!
  const rig = (() => { try { return bomboraRig(bOf('you').querySelector('svg')) } catch { return null } })()

  let r = 0, sold = 0, streak = 0, first = !o.lbl && !!o.hint, busy = true, lifted: HTMLElement | null = null, cur: Order
  const st = { round: 0, sold: 0 }
  ;(window as any).__showcase = st
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Продано: <b>${sold}</b>${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()

  const sc = once(() => import('./scene').then(({ makeShopScene }) => {
    const s = makeShopScene(shop, { level: kit.lessonNo() + 1, reduced: kit.reduced() })
    kit.onReset(() => s.destroy())
    return s
  }))
  void sc()

  // вещи на полках: нужная обязательно есть, остальные — разные (картинки в задании не повторяются)
  function stock(o2: Order) {
    const need = o2.find ? [o2.item] : []
    const rest = shuffle(SHELF.filter((x) => x !== o2.item && !need.includes(x)))
    const all = shuffle([...need, ...rest.slice(0, 6 - need.length)])
    items.replaceChildren(...all.map((ic, i) => {
      const b = $(`<button class="lt-item" data-ic="${ic}" style="--c:${i % 3};--r:${Math.floor(i / 3)}" aria-label="вещь">${kit.IC(ic)}</button>`)
      return b
    }))
    place()
    items.querySelectorAll<HTMLElement>('.lt-item').forEach((b) => kit.draggable(b, {
      targets: () => buyers, drop: (t) => give(b, (t as HTMLElement).dataset.b as Buyer),
      tap: () => { if (busy) return; items.querySelectorAll('.lt-item.up').forEach((x) => x !== b && x.classList.remove('up')); b.classList.toggle('up'); lifted = b.classList.contains('up') ? b : null; fx.pick(); markGo(); if (lifted) { untip(); const want = bOf(cur.to); if (o.hint || first) ghost(b, want) } },
    }))
  }
  // метка автоигрока: поднятую вещь второй раз не трогать — следующий ход уже покупатель
  function markGo() {
    if (!cur.find) return
    const right = items.querySelector<HTMLElement>(`.lt-item[data-ic="${cur.item}"]`)
    if (!right) return
    if (right.classList.contains('up')) right.removeAttribute('data-go'); else right.setAttribute('data-go', '1')
  }
  // полки рисует холст; вещи встают на доски
  async function place() {
    const s = await sc(); if (!alive) return
    let shelves = s.shelves()
    if (!shelves.length) { await kit.wait(60); shelves = s.shelves() }
    items.querySelectorAll<HTMLElement>('.lt-item').forEach((b) => {
      const c = +b.style.getPropertyValue('--c'), rr = +b.style.getPropertyValue('--r'), sh = shelves[rr] ?? shelves[0]
      if (!sh) return
      b.style.left = `${(sh.x0 + (sh.x1 - sh.x0) * (c + 0.5) / 3) * 100}%`
      b.style.top = `${sh.y * 100}%`
    })
  }

  function show() {
    if (!alive) return
    untip(); unghost()
    cur = orders[r]; st.round = r
    const w = W(cur.key)
    lifted = null
    stock(cur)
    // «вот эта» — вещь под лампой на прилавке
    spotEl.innerHTML = cur.find ? '' : `<button class="lt-item lt-spot-item" data-ic="${cur.item}" aria-label="эта вещь">${kit.IC(cur.item)}</button>`
    spotEl.classList.toggle('on', !cur.find)
    const spotItem = spotEl.querySelector<HTMLElement>('.lt-spot-item')
    if (spotItem) kit.draggable(spotItem, { targets: () => buyers, drop: (t) => give(spotItem, (t as HTMLElement).dataset.b as Buyer), tap: () => { if (busy) return; spotItem.classList.toggle('up'); lifted = spotItem.classList.contains('up') ? spotItem : null; fx.pick() } })
    card.innerHTML = o.ear
      ? `<button class="ear loud" aria-label="Послушать">${kit.EAR}</button><span class="hidden-txt">Слушай: кому и что?</span>`
      : `<button class="ear" aria-label="Послушать">${kit.EAR}</button><div class="lt-say"><b lang="ka">${whoMarked(w.ka, false, marks)}</b><span class="tr">${cyr(w.ka)}</span></div>`
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in')
    card.querySelector<HTMLElement>('.ear')!.onclick = () => kit.say(cur.key)
    later(() => kit.say(cur.key), 250)
    // метки для автоигрока: сначала вещь (если её надо найти), потом покупатель
    buyers.forEach((b) => b.removeAttribute('data-go'))
    const right = cur.find ? items.querySelector<HTMLElement>(`.lt-item[data-ic="${cur.item}"]`) : spotItem
    if (cur.find && right) right.setAttribute('data-go', '1')
    bOf(cur.to).setAttribute('data-go', cur.find ? '2' : '1')
    busy = false
    if (first) later(() => {
      if (!alive || busy) return
      const to = bOf(cur.to)
      if (right) ghost(right, to)
      tip(card, cur.find ? `Найди вещь на полке и отдай. ${ka(LETTER[cur.who])} в начале слова — ${WHO_RU[cur.who]}` : `Кому? Смотри на букву: ${ka('მ')} — мне, ${ka('გ')} — тебе, ${ka('ს')} — ему`, 'below')
    }, 700)
    first = false
  }

  buyers.forEach((b) => b.addEventListener('click', () => {
    if (busy) return
    const it = lifted ?? (cur.find ? null : spotEl.querySelector<HTMLElement>('.lt-spot-item'))
    if (!it) { fx.bad(); tip(shop, 'Сначала возьми вещь с полки', 'below'); return }
    give(it, b.dataset.b as Buyer)
  }))

  function nope(to: Buyer, wrongItem: boolean) {
    fx.bad(); haptic('bad'); streak = 0; score()
    const b = bOf(to)
    b.classList.remove('no'); void b.offsetWidth; b.classList.add('no')
    if (!o.ear) { const say = card.querySelector('.lt-say b'); if (say) say.innerHTML = whoMarked(W(cur.key).ka, true, true) }
    else kit.say(cur.key)
    if (wrongItem) tip(card, `Не та вещь. ${ka(W(cur.key).ka)} — ${W(cur.key).ru}`, 'below')
    else {
      const l = LETTER[cur.who]
      tip(card, cur.to === 'nino' ? `${ka('ნინოს')} — Нино. Отдай Нино`
        : cur.to === 'cat' && cur.key === 'katas_tevzi' ? `${ka('კატას')} — коту`
        : `${ka(l)} в начале — ${WHO_RU[cur.who]}: ${cur.to === 'me' ? 'в твою корзину' : cur.to === 'you' ? 'Бомборе, ты говоришь с ним' : 'коту'}`, 'below')
    }
  }

  async function give(it: HTMLElement, to: Buyer) {
    if (busy || !alive) return
    untip(); unghost()
    const ic = it.dataset.ic!
    const wrongItem = ic !== cur.item
    if (wrongItem || to !== cur.to) {
      it.classList.remove('up'); lifted = null; shake(it); markGo()
      nope(to, wrongItem); return
    }
    busy = true; lifted = null
    const s = await sc(); if (!alive) return
    fx.drop(); haptic('pop'); streak++; sold++; st.sold = sold
    if (!o.ear) { const say = card.querySelector('.lt-say b'); if (say) say.innerHTML = whoMarked(W(cur.key).ka, false, true) }
    else card.innerHTML = `<div class="lt-say"><b lang="ka">${whoMarked(W(cur.key).ka, false, true)}</b><span class="ru">${W(cur.key).ru}</span></div>`
    // вещь прыгает в руки покупателю
    const base = stage.getBoundingClientRect(), a = it.getBoundingClientRect(), bEl = bOf(to), t = bEl.querySelector('.lt-fig')!.getBoundingClientRect()
    const fly = $(`<div class="lt-fly">${kit.IC(ic)}</div>`)
    fly.style.left = a.left - base.left + 'px'; fly.style.top = a.top - base.top + 'px'; fly.style.width = a.width + 'px'; fly.style.height = a.height + 'px'
    stage.append(fly); it.classList.add('gone')
    requestAnimationFrame(() => { fly.style.transform = `translate(${t.left + t.width / 2 - a.left - a.width / 2}px, ${t.top + t.height * 0.35 - a.top - a.height / 2}px) scale(.62)`; fly.classList.add('go') })
    await kit.wait(kit.reduced() ? 0 : 480); if (!alive) return
    fly.remove()
    const got = bEl.querySelector<HTMLElement>('.lt-got')!
    got.innerHTML = kit.IC(ic); got.classList.remove('pop'); void got.offsetWidth; got.classList.add('pop')
    bEl.classList.remove('yes'); void bEl.offsetWidth; bEl.classList.add('yes')
    if (to === 'you' && rig) { try { rig.pose('jump'); later(() => { try { rig.pose('rest') } catch { /* */ } }, 700) } catch { /* */ } }
    // сердечко-искра над покупателем (на холсте лавки, у её нижнего края)
    const sh = shop.getBoundingClientRect()
    s.spark(t.left + t.width / 2 - sh.left, sh.height - 6)
    fx.ok(); score(); burst(bEl, 8)
    kit.say(cur.key)
    r++
    if (streak > 0 && streak % 3 === 0) { s.sign(true); fx.level(); kit.tone(1700, 0.06, 'sine', 0.05); kit.tone(2300, 0.06, 'sine', 0.04); later(() => alive && r < rounds && s.sign(false), 1800) }
    if (r < rounds) later(show, 900)
    else {
      await kit.wait(700); if (!alive) return
      head.classList.add('fin'); s.sign(true)
      card.innerHTML = `<div class="lt-cash"><span>Нино считает выручку</span><b class="lt-cash-n">0</b></div>`
      const n = card.querySelector<HTMLElement>('.lt-cash-n')!
      let k = 0; const step = kit.every(() => { k++; n.textContent = String(k); kit.tone(1500 + k * 60, 0.04, 'square', 0.03); if (k >= sold) clearInterval(step) }, 120)
      await s.cash(sold); if (!alive) return
      fx.win(); later(done, 700)
    }
  }
  show()
}

/* ═════════ «Свайп вкусов»: нравится — вправо, не нравится — влево ═════════ */
export interface TasteOpts {
  /** Сколько карточек. */
  cards: number
  /** Кто пробует: me — Бомбора говорит сам (მომწონს / არ მომწონს), cat — кот молча, ученик ставит печать (მოსწონს / არ მოსწონს); mix — по очереди. */
  who: 'me' | 'cat' | 'mix'
  /** После пробы: მომეწონა / არ მომეწონა. */
  past?: boolean
  /** Фитиль: на каждую карточку — время. */
  fuse?: boolean
  /** Только звук: Бомбора говорит, текста нет. */
  ear?: boolean
  hint?: boolean
  lbl?: Lbl
}
// карточки вкусов: еда, музыка, цвета (ключи слов модуля)
const TASTES = ['tevzi', 'qveli', 'khachapuri', 'musika', 'pilmi', 'tsiteli', 'mtsvane', 'lurji', 'vashli', 'zghva']

const tasteLevel = (kit: Kit) => (stage: HTMLElement, o: TasteOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic, shuffle } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  kit.onReset(() => { alive = false })
  const nextCard = kit.deck(TASTES)
  // что скажет Бомбора: вперемешку «да» и «нет», первая карточка — «да» (её показывает рука)
  const plan: { k: string; who: 'me' | 'cat'; yes: boolean }[] = []
  const yesNo = [true, ...shuffle(Array.from({ length: o.cards - 1 }, (_, i) => i % 2 === 0))]
  for (let i = 0; i < o.cards; i++) plan.push({ k: nextCard(), who: o.who === 'mix' ? (i % 2 ? 'cat' : 'me') : o.who, yes: yesNo[i] })

  kit.fill(stage)
  stage.classList.add('lt-tz-stage')
  const head = $(`<div class="round lt-head"></div>`)
  const table = $(`<div class="lt-tz">
    <div class="lt-taster"><div class="lt-pup"></div><div class="lt-bub" hidden></div></div>
    <button class="lt-pile no" data-side="l" aria-label="не нравится"><span class="lt-pile-ic">${kit.IC('dislike_he')}</span><span class="lt-pile-n">0</span></button>
    <div class="lt-deck"></div>
    <button class="lt-pile yes" data-side="r" aria-label="нравится"><span class="lt-pile-ic">${kit.IC('heart_lt')}</span><span class="lt-pile-n">0</span></button>
  </div>`)
  const stamps = $(`<div class="lt-stamps"></div>`)
  stage.replaceChildren(head, table, stamps)
  const pup = table.querySelector<HTMLElement>('.lt-pup')!, bub = table.querySelector<HTMLElement>('.lt-bub')!, deckEl = table.querySelector<HTMLElement>('.lt-deck')!
  const piles = [...table.querySelectorAll<HTMLElement>('.lt-pile')]
  const pileOf = (s: 'l' | 'r') => piles.find((p) => p.dataset.side === s)!
  const cnt = { l: 0, r: 0 }

  let i = 0, n = 0, streak = 0, first = !o.lbl && !!o.hint, phase: 'wait' | 'swipe' | 'stamp' = 'wait', fuseT = 0, rigB: ReturnType<typeof bomboraRig> | null = null
  const st = { card: 0, phase: '' }
  ;(window as any).__taste = st
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Вкусов: <b>${n}</b>${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()

  const lineOf = (c: typeof plan[0]) => c.who === 'cat' ? (c.yes ? 'mostsons' : 'ar_mostsons') : o.past ? (c.yes ? 'momewona' : 'ar_momewona') : (c.yes ? (Math.random() < 0.3 ? 'dzalian' : 'momtsons') : 'ar_momtsons')
  let line = ''

  function deal() {
    if (!alive) return
    untip(); unghost(); clearInterval(fuseT)
    const c = plan[i]; st.card = i
    line = lineOf(c)
    const w = W(c.k)
    pup.className = `lt-pup ${c.who}`
    pup.innerHTML = c.who === 'cat' ? catBody('happy') : bomboraBody(o.past ? 'chewing' : 'hungry')
    rigB = null
    if (c.who === 'me') { try { rigB = bomboraRig(pup.querySelector('svg')); rigB.pose('rest') } catch { /* без анимации */ } }
    bub.hidden = true; bub.className = 'lt-bub'
    const card = $(`<div class="lt-card" data-k="${c.k}"><span class="lt-card-pic">${kit.IC(w.ic as string ?? c.k)}</span><b lang="ka">${w.ka}</b><span class="tr">${cyr(w.ka)}</span>${o.fuse ? '<div class="fuse lt-fuse"><i></i></div>' : ''}<span class="lt-stamp" hidden></span></div>`)
    deckEl.replaceChildren(card)
    card.classList.add('in')
    stamps.replaceChildren()
    piles.forEach((p) => p.removeAttribute('data-go'))
    phase = 'wait'
    // проба: Бомбора жуёт и говорит; кот нюхает и молча показывает
    later(() => {
      if (!alive) return
      if (c.who === 'me') {
        pup.innerHTML = bomboraBody(c.yes ? 'cheer' : 'think')
        try { rigB = bomboraRig(pup.querySelector('svg')); rigB.pose(c.yes ? 'jump' : 'rest') } catch { /* */ }
        pup.classList.toggle('shake', !c.yes)
        bub.hidden = false
        bub.innerHTML = o.ear ? `<button class="ear" aria-label="Послушать">${kit.EAR}</button>` : `<b lang="ka">${W(line).ka}</b><span class="tr">${cyr(W(line).ka)}</span>`
        bub.querySelector<HTMLElement>('.ear')?.addEventListener('click', () => kit.say(line))
        kit.say(line)
        phase = 'swipe'
        pileOf(c.yes ? 'r' : 'l').setAttribute('data-go', '1')
        if (first) later(() => { if (!alive || phase !== 'swipe') return; ghost(card, pileOf('r')); tip(table, `Бомбора сказал ${ka('მომწონს')} — нравится. Смахни вправо, к сердцу`, 'below') }, 500)
      } else {
        // кот: мурчит и тянется к миске — или фыркает и отворачивается
        pup.innerHTML = catBody(c.yes ? 'cheer' : 'happy')
        pup.classList.add(c.yes ? 'purr' : 'turn')
        bub.hidden = false; bub.classList.add('mute')
        bub.innerHTML = c.yes ? `<span class="lt-hearts" aria-hidden="true">${kit.IC('heart_lt')}${kit.IC('heart_lt')}</span>` : `<span class="lt-puff" aria-hidden="true">${kit.IC('dislike_he')}</span>`
        fx.tick()
        phase = 'stamp'
        const opts = shuffle(['mostsons', 'ar_mostsons', 'momtsons'])
        stamps.innerHTML = opts.map((k) => `<button class="lt-stampbtn" data-k="${k}"${k === line ? ' data-go="1"' : ''}><b lang="ka">${W(k).ka}</b><span class="tr">${cyr(W(k).ka)}</span></button>`).join('')
        stamps.querySelectorAll<HTMLElement>('.lt-stampbtn').forEach((b) => b.onclick = () => stamp(b))
        if (first || (o.who === 'mix' && i === 1 && o.hint)) later(() => { if (!alive || phase !== 'stamp') return; const b = stamps.querySelector<HTMLElement>('[data-go]'); if (b) { ghost(b, card); tip(stamps, `Кот не говорит. Скажи за него: ему — ${ka('მოსწონს')}, с ${ka('ს')}`, 'above') } }, 500)
      }
      first = false
      if (o.fuse) startFuse(card)
    }, o.past ? 900 : 550)
    // смахивание пальцем
    let sx = 0, dx = 0, pid: number | null = null
    card.addEventListener('pointerdown', (e) => { if (phase !== 'swipe') return; pid = e.pointerId; sx = e.clientX; dx = 0; try { card.setPointerCapture(pid) } catch { /* */ } card.classList.add('drag'); unghost(); fx.pick() })
    card.addEventListener('pointermove', (e) => { if (e.pointerId !== pid) return; dx = e.clientX - sx; card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; pileOf('l').classList.toggle('over', dx < -40); pileOf('r').classList.toggle('over', dx > 40) })
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pid) return
      pid = null; card.classList.remove('drag'); piles.forEach((p) => p.classList.remove('over'))
      if (Math.abs(dx) > 60) swipe(dx > 0 ? 'r' : 'l'); else { card.style.transform = '' }
    }
    card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up)
  }
  function startFuse(card: HTMLElement) {
    const fz = card.querySelector<HTMLElement>('.lt-fuse'); if (!fz) return
    let left = 1; clearInterval(fuseT)
    fuseT = kit.every(() => {
      if (!card.isConnected || phase === 'wait') { clearInterval(fuseT); return }
      left -= 0.014; (fz.firstElementChild as HTMLElement).style.transform = `scaleX(${Math.max(left, 0)})`
      fz.classList.toggle('low', left < 0.3)
      if (left <= 0) { clearInterval(fuseT); tip(card, 'Не успел — ещё раз', 'below'); fx.bad(); streak = 0; score(); kit.say(line); startFuse(card) }
    }, 100)
  }
  piles.forEach((p) => p.addEventListener('click', () => { if (phase === 'swipe') swipe(p.dataset.side as 'l' | 'r') }))

  function swipe(side: 'l' | 'r') {
    const c = plan[i], card = deckEl.querySelector<HTMLElement>('.lt-card')!
    untip(); unghost()
    if ((side === 'r') !== c.yes) {
      fx.bad(); haptic('bad'); streak = 0; score()
      card.style.transform = ''; shake(card); kit.say(line)
      tip(table, c.yes ? `${ka(W(line).ka)} — без ${ka('არ')}: нравится. Вправо, к сердцу` : `${ka('არ')} — «не»: ${ka(W(line).ka)} — не нравится. Влево`, 'below')
      return
    }
    phase = 'wait'; clearInterval(fuseT)
    win(card, side)
  }
  function stamp(b: HTMLElement) {
    if (phase !== 'stamp') return
    const c = plan[i], card = deckEl.querySelector<HTMLElement>('.lt-card')!, k = b.dataset.k!
    untip(); unghost()
    if (k !== line) {
      fx.bad(); haptic('bad'); streak = 0; score(); shake(b)
      tip(b, k === 'momtsons' ? `${ka('მომწონს')} — «мне». А это про кота — ему: ${ka('მოსწონს')}` : c.yes ? 'Кот мурчит и тянется — ему нравится' : 'Кот отвернулся — ему не нравится', 'above')
      return
    }
    phase = 'wait'; clearInterval(fuseT)
    const s = card.querySelector<HTMLElement>('.lt-stamp')!
    s.hidden = false; s.className = `lt-stamp ${c.yes ? 'yes' : 'no'}`; s.innerHTML = `<b lang="ka">${W(k).ka}</b>`
    fx.drop(); haptic('snap'); kit.say(k)
    stamps.replaceChildren()
    later(() => win(card, c.yes ? 'r' : 'l'), 650)
  }
  function win(card: HTMLElement, side: 'l' | 'r') {
    n++; streak++; cnt[side]++
    score(); fx.ok(); haptic('good')
    card.classList.add('out', side)
    const p = pileOf(side); p.querySelector('.lt-pile-n')!.textContent = String(cnt[side])
    p.classList.remove('got'); void p.offsetWidth; p.classList.add('got')
    if (rigB) { try { rigB.pose(side === 'r' ? 'jump' : 'rest') } catch { /* */ } }
    if (streak > 0 && streak % 3 === 0) { burst(deckEl, 18); fx.level(); deckEl.classList.remove('party'); void deckEl.offsetWidth; deckEl.classList.add('party') }
    else burst(p, 6)
    i++
    if (i < plan.length) later(deal, 700)
    else { head.classList.add('fin'); later(() => { pup.className = 'lt-pup me'; pup.innerHTML = bomboraBody('cheer'); try { bomboraRig(pup.querySelector('svg')).pose('jump') } catch { /* */ } bub.hidden = true; fx.win() }, 400); later(done, 1500) }
  }
  deal()
}

export const MECHANICS: ModuleMechanics = { showcaseLevel, tasteLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
const part = (mech: string, run: Part): Part => Object.assign(run, { mech })
export const RECALL: Record<string, (kit: Kit) => Part> = {
  showcase: (kit) => part('showcaseLevel', (stage, lbl, done) => showcaseLevel(kit)(stage, { buyers: 2, who: ['me', 'you', 'he'], verb: 'mix', rounds: 2, lbl }, done)),
  taste: (kit) => part('tasteLevel', (stage, lbl, done) => tasteLevel(kit)(stage, { cards: 2, who: 'mix', lbl }, done)),
}
