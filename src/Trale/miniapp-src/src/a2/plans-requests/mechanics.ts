// @ts-nocheck — механики рисуют DOM и водят сцену; подписи параметров — в интерфейсах DoOpts и QueueOpts ниже.
// Новые механики модуля «Сделай, пожалуйста» (план, раздел 9.2): doLevel, queueLevel.
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки),
// она берёт из kit — так её смогут запустить и другие модули (recall.use('plans-requests.<имя>', opts)).
// Этот файл не импортирует engine.ts; тяжёлое (кухня на холсте, scene.ts) подгружается лениво, когда механика началась.
import type { Kit, Lbl, Mechanic, ModuleMechanics, Part } from '../../lessonkit/types'
import { DATA, VERBS, askKey } from './data'
import type { Ask } from './data'
import { bomboraHead } from '../../lessonkit/puppets'

export interface DoOpts {
  /** Просьбы по порядку: действие (ключ VERBS), вещь (ключ слова), место ('table'). */
  asks: Ask[]
  /** «Кого просят»: говорит Бомбора, ученик показывает адресата — подругу Нино (без თ) или её маму (с თ). */
  polite?: boolean
  /** Среди просьб есть «не делай» (ნუ …): верный ход — ничего не трогать. */
  neg?: boolean
  /** Только на слух: текст просьбы открывается после хода. */
  ear?: boolean
  /** Полоска времени на каждую просьбу. */
  fuse?: boolean
  lbl?: Lbl
}
export interface QueueOpts {
  /** Цель (ключ GOALS) или несколько целей подряд. */
  goal: string | string[]
  /** Плитки-команды (ключи слов); верные добавятся сами. */
  chips?: string[]
  len: 2 | 3 | 4
  /** Команды выполняет мама Нино: нужны слова с თ. */
  polite?: boolean
  lbl?: Lbl
}

const PH = DATA.PHRASES
const fastK = () => (typeof window !== 'undefined' && window.__fast ? 3 : 1)
const LEAF = { kari: 'door', panjara: 'window' }
const SHELF_POOL = ['tsqali', 'qveli', 'marili', 'dana', 'kvertskhi', 'tepshi', 'karaki', 'kovzi']
const BAIT = { dontEat: ['table', 'khach'], dontDrink: ['table', 'chai'], dontGo: ['out', null], wait: [null, null] }
const TEMPO = { again: 1.2, slow: 0.45, fast: 2.6 }
const KARGI = 'კარგი!' // из таблицы материала: «хорошо!»

// Кухня грузится отдельным куском: холст и спрайты не попадают в общий бандл
export function mountKitchen(kit, host, opts) {
  let K = null, dead = false
  const ready = import('./scene').then(m => {
    if (dead || !host.isConnected) return null
    K = m.makeKitchen(host, { tone: kit.tone, font: `'Noto Sans Georgian', system-ui, sans-serif`, ic: key => kit.W(key)?.ic ?? key, dishes: kit.lessonNo(), ...opts })
    return K
  })
  const kill = () => { if (dead) return; dead = true; K?.destroy(); K = null }
  kit.onReset(kill)
  return { ready, kill, dead: () => dead }
}
// Награда шага: готовое блюдо крупно, над ним пар
function reward(kit, host, title, sub) {
  const el = kit.$(`<div class="kreward"><span class="steam"><i></i><i></i><i></i></span><span class="ic">${kit.IC('khach')}</span><b>${title}</b><small>${sub}</small></div>`)
  host.append(el); kit.fx.win(); kit.burst(el.querySelector('.ic'), 18)
}

/* ───────── doLevel: выполни просьбу жестом ─────────
   Мама Нино просит — ученик делает это в кухне: берёт вещь с полки, несёт её маме, на стол или Бомборе в рот,
   распахивает дверь и окно, зовёт Бомбору на коврик, сажает на стул. «Подожди» и «не ешь» — не трогать ничего.
   Каждая выполненная просьба допекает хачапури на столе; серия без ошибок — искры. */
export const doLevel: Mechanic<DoOpts> = (kit: Kit) => (stage, o, done) => {
  const { asks, polite, ear, fuse, lbl } = o
  const $ = kit.$, W = k => kit.W(k)
  const textOf = key => PH[key] ?? W(key)
  stage.replaceChildren(); kit.fill(stage)
  const root = $(`<div class="kdo${polite ? ' pol' : ''}"></div>`)
  const head = $(`<div class="round"></div>`)
  const spk = kit.speaker(polite ? 1 : 0)
  spk.el.querySelector('.ava').innerHTML = polite ? `<span class="face bom"><svg viewBox="20 14 160 160">${bomboraHead('happy')}</svg></span>` : `<span class="face">${kit.IC('mama')}</span>`
  const bar = $(`<div class="fuse"${fuse ? '' : ' hidden'}><i></i></div>`)
  const host = $(`<div class="khost"></div>`)
  const ctl = $(`<div class="kctl" hidden>${['slow', 'again', 'fast'].map(v => `<button class="kbtn" data-v="${v}" aria-label="${W(VERBS[v].w).ru}">${kit.IC(VERBS[v].w)}</button>`).join('')}</div>`)
  root.append(head, spk.el, bar, host, ctl); stage.append(root)

  const total = asks.length
  let i = 0, streak = 0, K = null, R = null, busy = true, timer = 0, held = null, first = true
  const M = mountKitchen(kit, host, { nino: !!polite })
  const stop = () => { clearInterval(timer); timer = 0 }
  const count = () => { head.innerHTML = `${lbl ? lbl() : `Просьба ${Math.min(i + 1, total)} из ${total}`}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const hasPolite = a => { const k = askKey(a, true); return k !== askKey(a) && !!(PH[k] ?? kit.WORD[k]) }
  const flip = Math.random() < 0.5 ? 0 : 1

  function shelfFor(thing, skip) {
    const own = asks.map(a => a.thing).filter(t => t && !LEAF[t])
    const pool = [...new Set([...own, ...SHELF_POOL])].filter(t => t !== thing && t !== skip)
    return kit.shuffle([...(thing ? [thing] : []), ...kit.shuffle(pool).slice(0, thing ? 2 : 3)])
  }
  const markGo = () => {
    root.querySelectorAll('[data-go]').forEach(e => { e.removeAttribute('data-go'); e.style.zIndex = '' })
    K.sync()
    const id = R && !R.hold ? R.steps[R.at] : null
    if (!id) return
    const el = id.startsWith('ctl:') ? ctl.querySelector(`[data-v="${id.slice(4)}"]`) : K.hot(id)
    el.dataset.go = '1'; if (!id.startsWith('ctl:')) el.style.zIndex = '20'
  }
  // полоска времени: бежит, пока ученик думает; кончилась — та же просьба заново
  function startFuse(ms, onEnd, grow) {
    stop(); let left = 1; bar.hidden = false; bar.classList.toggle('grow', !!grow); bar.classList.remove('low')
    const paint = () => { bar.firstElementChild.style.transform = `scaleX(${grow ? 1 - Math.max(left, 0) : Math.max(left, 0)})` }
    paint()
    timer = kit.every(() => {
      if (busy) return
      left -= 100 * (grow ? fastK() : 1) / ms; paint()
      if (!grow && left < 0.3) bar.classList.add('low')
      if (left <= 0) { stop(); onEnd() }
    }, 100)
  }

  async function round() {
    if (M.dead()) return
    busy = true; stop(); bar.hidden = !fuse; count(); kit.untip(); kit.unghost()
    const a = asks[i], v = a.verb
    const pol = polite ? hasPolite(a) && (i + flip) % 2 === 0 : false
    const key = askKey(a, pol), t = textOf(key)
    const w = K.state(), thing = a.thing && !LEAF[a.thing] ? a.thing : null
    R = { a, v, key, t, pol, at: 0, steps: [], hold: 0, thing }
    ctl.hidden = !TEMPO[v]
    root.querySelectorAll('.bait').forEach(e => e.classList.remove('bait'))
    // мир встаёт так, чтобы просьбу можно было выполнить
    // «иди сюда» начинается издалека (у двери или за ней), всё остальное — с середины кухни
    if (v === 'come') { if (w.bom.sit || !['right', 'out'].includes(w.bom.at)) { if (i === 0 && !w.bom.sit) K.set({ bom: 'right' }); else await K.walk('bom', 'right') } }
    else if (v !== 'enter' && (w.bom.sit || (w.bom.at !== 'home' && !(v === 'go' && w.bom.at !== 'out')))) await K.walk('bom', 'home')
    if (M.dead()) return
    const leaf = LEAF[a.thing]
    if (polite) {
      K.set({ things: shelfFor(thing), mama: 'mhome', nino: 'nino' })
      if (leaf) await (leaf === 'door' ? K.setDoor(v === 'close') : K.setWindow(v === 'close'))
      R.steps = [pol ? 'mama' : 'nino']
    } else if (BAIT[v]) {
      const [where, bait] = BAIT[v]
      R.hold = 2600
      if (bait) K.set({ things: shelfFor(null, bait), table: [bait] }); else if (v === 'dontGo') await K.setDoor(true)
      const el = bait ? K.hot('thing:' + bait) : where ? K.hot(where) : null
      el?.classList.add('bait')
    } else if (TEMPO[v]) { K.set({ things: shelfFor(null) }); K.whisk(0.9); R.steps = ['ctl:' + v] }
    else if (leaf) { await (leaf === 'door' ? K.setDoor(v === 'close') : K.setWindow(v === 'close')); R.steps = [leaf] }
    else if (v === 'enter') { K.set({ bom: 'out' }); await K.setDoor(true); R.steps = ['here'] }
    else if (v === 'come') R.steps = ['here']
    else if (v === 'go') R.steps = ['out']
    else if (v === 'sit' || v === 'sitP' || v === 'sitV') R.steps = ['chair']
    else if (v === 'put' && !thing) { held = held ?? 'qveli'; K.set({ things: shelfFor(null, held), hold: held }); R.thing = held; R.steps = ['table'] }
    else if (thing) {
      K.set({ things: shelfFor(thing) })
      R.steps = ['thing:' + thing, ...(v === 'give' ? ['mama'] : v === 'put' ? ['table'] : v === 'eat' || v === 'drink' ? ['bom'] : [])]
    }
    if (M.dead()) return
    wire()
    root.dataset.need = JSON.stringify({ verb: v, thing: a.thing ?? null, place: a.place ?? null, polite: pol, steps: R.steps })
    spk.set(t.ka, '', key, { hide: !!ear })
    busy = false; markGo()
    if (R.hold) startFuse(R.hold, () => success(), true)
    else if (fuse) { const late = () => { kit.fx.bad(); kit.tip(spk.el, 'Не успел — ещё раз', 'below'); kit.say(key); startFuse(7000, late) }; startFuse(7000, late) }
    if (first && !lbl) {
      first = false
      kit.later(() => {
        if (busy || M.dead() || R.at) return
        if (R.hold) return kit.tip(spk.el, 'Иногда верный ход — ничего не трогать', 'below')
        if (polite) return kit.tip(spk.el, 'Кого просит Бомбора? Нажми на него', 'below')
        const el = id => (id?.startsWith('ctl:') ? ctl.querySelector(`[data-v="${id.slice(4)}"]`) : id ? K.hot(id) : null)
        kit.ghost(el(R.steps[0]), el(R.steps[1])); kit.tip(spk.el, ear ? 'Слушай и делай то, что просят' : 'Сделай в кухне то, что просят', 'below')
      }, 700)
    }
  }
  // касания кухни: каждая кнопка-место знает своё имя
  function wire() {
    const ids = ['bom', 'mama', 'cat', 'table', 'chair', 'here', 'out', ...(polite ? ['nino'] : [])]
    ids.forEach(id => { K.hot(id).onclick = () => tap(id) })
    Object.keys(K.state().things).forEach(k => K.dragThing(k, { targets: () => ['mama', 'table', 'bom', ...(polite ? ['nino'] : [])], tap: () => tap('thing:' + k), drop: id => { if (tap('thing:' + k) !== false) later2(() => tap(id)) } }))
    K.swipeLeaf('door', open => leafTap('door', open)); K.swipeLeaf('window', open => leafTap('window', open))
    ctl.querySelectorAll('.kbtn').forEach(b => { b.onclick = () => tap('ctl:' + b.dataset.v) })
    K.sync()
  }
  // второй ход перетаскивания ждёт, пока кончится первый (вещь долетит до лап)
  const later2 = fn => { const t = kit.every(() => { if (!busy) { clearInterval(t); fn() } }, 60) }
  function leafTap(id, open) {
    if (busy || !R) return K[id === 'door' ? 'setDoor' : 'setWindow'](!open)
    if (!R.hold && R.steps[R.at] === id && open === (R.v === 'open')) return act(id)
    K[id === 'door' ? 'setDoor' : 'setWindow'](!open); fail(id)
  }
  function tap(id) {
    if (busy || !R || M.dead()) return false
    kit.unghost(); kit.untip()
    if (!R.hold && id === R.steps[R.at]) { act(id); return true }
    if (!R.hold && (id === 'cat' || (id === 'bom' && !polite))) { K.jump(id, 0.12); kit.fx.pick(); return false }
    fail(id); return false
  }
  function fail(id) {
    streak = 0; count(); kit.fx.bad(); K.shake(polite ? 'bom' : 'mama')
    spk.reveal(R.t.ka); spk.ru(R.t.ru)
    const th = id.startsWith('thing:') ? W(id.slice(6)) : null
    const why = R.hold ? (R.v === 'wait' ? `<b lang="ka">${R.t.ka}</b> — «${R.t.ru}»: ничего не трогай` : `<b lang="ka">ნუ</b> — «не»: просят этого не делать. Ничего не трогай`)
      : polite ? (R.pol ? `С <b lang="ka">თ</b> на конце — вежливо: так просят маму Нино` : `Без <b lang="ka">თ</b> — так просят друга: это Нино`)
      : th && R.steps[R.at].startsWith('thing:') ? `Это «${th.ru}». Просят: «${R.t.ru}»` : `Просят: «${R.t.ru}»`
    kit.tip(spk.el, why, 'below'); kit.say(R.key)
    if (R.hold) startFuse(R.hold, () => success(), true)
  }
  async function act(id) {
    busy = true; kit.fx.pick()
    const { v, thing } = R, who = polite ? id : 'bom'
    if (polite) {
      if (v === 'give') { await K.take(who, thing); await K.giveTo(who, thing, 'bom') }
      else if (v === 'take') await K.take(who, thing)
      else if (LEAF[R.a.thing]) { await K.nod(who); await (LEAF[R.a.thing] === 'door' ? K.setDoor(v === 'open') : K.setWindow(v === 'open')) }
      else if (v === 'come') await K.walk(who, 'here')
      else await K.nod(who)
    }
    else if (id.startsWith('thing:')) { await K.take('bom', thing); held = thing }
    else if (id === 'mama') { await K.giveTo('bom', thing, 'mama'); held = null }
    else if (id === 'table') { await K.putOnTable('bom', R.thing); held = null }
    else if (id === 'bom') { await K.consume('bom', thing, v === 'drink' ? 'drink' : 'eat'); held = null }
    else if (id === 'door') await K.setDoor(v === 'open')
    else if (id === 'window') await K.setWindow(v === 'open')
    else if (id === 'here') await K.walk('bom', 'here')
    else if (id === 'out') { await K.setDoor(true); await K.walk('bom', 'out') }
    else if (id === 'chair') await K.sit('bom')
    else if (id.startsWith('ctl:')) { K.whisk(TEMPO[v]); await K.jump('bom', 0.14) }
    if (M.dead()) return
    R.at++
    if (R.at >= R.steps.length) return success()
    busy = false; markGo()
  }
  async function success() {
    if (M.dead()) return
    busy = true; stop(); kit.untip(); kit.unghost()
    root.querySelectorAll('[data-go]').forEach(e => e.removeAttribute('data-go'))
    root.querySelectorAll('.bait').forEach(e => e.classList.remove('bait'))
    streak++; i++; kit.fx.ok(); count()
    spk.reveal(R.t.ka); spk.ru(R.t.ru)
    const happy = polite ? 'bom' : 'mama'
    K.bubble(happy, KARGI, 900); K.nod(happy)
    if (streak >= 3) K.sparkle(K.world.bom.x, K.world.bom.y, 1.2, 14)
    K.bake(true); await K.setStage(Math.max(1, Math.round(4 * i / total)))
    await kit.wait(650)
    if (M.dead()) return
    if (polite) K.set({ mama: 'mhome', nino: 'nino' })
    R = null
    if (i < total) return round()
    if (!lbl) { K.puff(10, [2.85, 2.5, 1.2]); reward(kit, host, 'Хачапури готов', `Просьб выполнено: ${total}`); await kit.wait(1700) } else await kit.wait(300)
    M.kill(); kit.unfill(stage); done()
  }
  M.ready.then(k => {
    if (!k) return
    K = k
    // для тестов: сделать верный ход текущей просьбы без касания
    try { window.__scene.do = () => { const id = R && !busy && !R.hold ? R.steps[R.at] : null; if (!id) return false; LEAF_ID[id] ? leafTap(id, R.v === 'open') : tap(id); return true } } catch {}
    round()
  })
}
const LEAF_ID = { door: 1, window: 1 }

/* ───────── queueLevel: собери очередь команд ─────────
   Цель показана картинкой и одной строкой. Ученик кладёт слова-команды на ленту и жмёт «Пуск»: Бомбора выполняет
   всё буквально и по порядку. Положил раньше, чем взял, — аккуратно положит «ничего»; пошёл в закрытую дверь —
   вежливо постучит. Без падений и боли: смешно ровно то, что команда понята дословно. */
const CMD = {
  modi: ['come'], modit: ['come', 1], tsadi: ['go'], tsadit: ['go', 1], dajeki: ['sit'], dajekit: ['sit', 1], aighe: ['take'], aighet: ['take', 1], dade: ['put'],
  gaaghe: ['open'], gaaghet: ['open', 1], dakhure: ['close'], dakhuret: ['close', 1], dalie: ['drink'], shechame: ['eat'], daitsade: ['wait'],
  avighe: ['past', 0, 'aighe'], davlie: ['past', 0, 'dalie'], viqide: ['past', 0, 'iqide'], tsavedi: ['past', 0, 'tsadi'],
}
/** Цели очереди: с чего начинается, что должно получиться, верная очередь (одна из возможных) и ловушки по умолчанию. */
export const GOALS = {
  tea: { ru: 'Бомбора у двери. Пусть выпьет чай', pics: ['chai'], thing: 'chai', start: { bom: 'door', table: ['chai'] }, sol: ['modi', 'dalie'], traps: ['tsadi', 'davlie'], ok: s => s.drunk },
  eatSit: { ru: 'Пусть сядет и съест хлеб', pics: ['skami', 'puri'], thing: 'puri', start: { bom: 'home', table: ['puri'] }, sol: ['dajeki', 'shechame'], traps: ['dalie', 'tsadi'], ok: s => s.eatenSit, miss: s => (s.eaten ? 'Съел стоя. А просили сначала сесть' : '') },
  cheese: { ru: 'Сыр с полки — на стол', pics: ['qveli', 'magida'], thing: 'qveli', start: { bom: 'home', things: ['qveli'] }, sol: ['aighe', 'dade'], traps: ['avighe', 'gaaghe'], ok: s => s.on },
  comeCheese: { ru: 'Бомбора у двери. Сыр — на стол', pics: ['qveli', 'magida'], thing: 'qveli', start: { bom: 'door', things: ['qveli'] }, sol: ['modi', 'aighe', 'dade'], traps: ['tsadi', 'avighe'], ok: s => s.on },
  oven: { ru: 'Хачапури из духовки — в лапы, духовку закрыть', pics: ['khach', 'dakhure'], thing: 'khach', leaf: 'oven', start: { bom: 'home', oven: 'khach', ovenOpen: false }, sol: ['gaaghe', 'aighe', 'dakhure'], traps: ['dade', 'avighe'], ok: s => s.hold && !s.oven },
  ovenTable: { ru: 'Хачапури из духовки — на стол, духовку закрыть', pics: ['khach', 'magida'], thing: 'khach', leaf: 'oven', start: { bom: 'home', oven: 'khach', ovenOpen: false }, sol: ['gaaghe', 'aighe', 'dade', 'dakhure'], traps: ['avighe', 'tsadi'], ok: s => s.on && !s.oven },
  window: { ru: 'Сыр — на стол, окно закрыть', pics: ['qveli', 'panjara'], thing: 'qveli', leaf: 'window', start: { bom: 'home', things: ['qveli'], window: true }, sol: ['aighe', 'dade', 'dakhure'], traps: ['gaaghe', 'avighe'], ok: s => s.on && !s.window },
  leave: { ru: 'Пусть Бомбора выйдет погулять', pics: ['kari', 'tsadi'], leaf: 'door', start: { bom: 'home', door: false }, sol: ['gaaghe', 'tsadi'], traps: ['modi', 'dakhure'], ok: s => s.out },
  comeWindow: { ru: 'Бомбора у двери. Сыр — на стол, окно закрыть', pics: ['qveli', 'panjara'], thing: 'qveli', leaf: 'window', start: { bom: 'door', things: ['qveli'], window: true }, sol: ['modi', 'aighe', 'dade', 'dakhure'], traps: ['tsavedi', 'gaaghe'], ok: s => s.on && !s.window },
  // вежливо: просим маму Нино
  pOven: { actor: 'mama', ru: 'Попроси маму Нино достать хачапури и закрыть духовку', pics: ['khach', 'dakhure'], thing: 'khach', leaf: 'oven', start: { mama: 'mhome', bom: 'right', oven: 'khach', ovenOpen: false }, sol: ['gaaghet', 'aighet', 'dakhuret'], traps: ['aighe', 'gaaghe'], ok: s => s.hold && !s.oven },
  pWindow: { actor: 'mama', ru: 'Попроси маму Нино взять сыр и открыть окно', pics: ['qveli', 'panjara'], thing: 'qveli', leaf: 'window', start: { mama: 'mhome', bom: 'right', things: ['qveli'], window: false }, sol: ['aighet', 'gaaghet'], traps: ['aighe', 'dakhuret'], ok: s => s.hold && s.window },
  pCome: { actor: 'mama', ru: 'Мама Нино у двери. Попроси подойти, взять сыр и закрыть окно', pics: ['qveli', 'panjara'], thing: 'qveli', leaf: 'window', start: { mama: 'door', bom: 'right', things: ['qveli'], window: true }, sol: ['modit', 'aighet', 'dakhuret'], traps: ['modi', 'tsadit', 'dakhure'], ok: s => s.hold && !s.window },
}

export const queueLevel: Mechanic<QueueOpts> = (kit: Kit) => (stage, o, done) => {
  const { len, lbl } = o
  const $ = kit.$, W = k => kit.W(k)
  const goals = (Array.isArray(o.goal) ? o.goal : [o.goal]).map(g => GOALS[g]).filter(Boolean)
  stage.replaceChildren(); kit.fill(stage)
  const root = $(`<div class="kq"></div>`)
  const head = $(`<div class="round"></div>`)
  const card = $(`<div class="kgoal"><span class="pics"></span><span class="txt"><small>цель</small><b></b></span></div>`)
  const host = $(`<div class="khost"></div>`)
  const tape = $(`<div class="ktape">${Array.from({ length: len }, (_, n) => `<button class="kslot" data-n="${n}"><i>${n + 1}</i><b lang="ka"></b></button>`).join('')}<button class="krun" disabled aria-label="Пуск"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg></button></div>`)
  const tray = $(`<div class="tray"></div>`)
  root.append(head, card, host, tape, tray); stage.append(root)
  const slots = [...tape.querySelectorAll('.kslot')], runBtn = tape.querySelector('.krun')
  let gi = 0, G = null, K = null, line = [], running = false, first = true, tries = 0
  const M = mountKitchen(kit, host, {})
  const near = a => (a === 'mama' ? 'mhome' : 'home')

  function markGo() {
    root.querySelectorAll('[data-go]').forEach(e => e.removeAttribute('data-go'))
    if (running) return
    const j = G.sol.findIndex((k, n) => line[n] !== k)
    if (j < 0 && line.length === G.sol.length) { runBtn.dataset.go = '1'; return }
    if (j >= 0 && j === line.length) tray.querySelector(`.chip[data-k="${G.sol[j]}"]:not(.used)`)?.setAttribute('data-go', '1')
  }
  function draw() {
    slots.forEach((s, n) => { const k = line[n]; s.classList.toggle('full', !!k); s.classList.remove('now', 'bad'); s.querySelector('b').textContent = k ? W(k).ka : '' })
    tray.querySelectorAll('.chip').forEach(c => c.classList.toggle('used', line.includes(c.dataset.k)))
    runBtn.disabled = running || !line.length
    markGo()
  }
  function setup() {
    G = goals[gi]; line = []; running = false; tries = 0
    head.textContent = lbl ? lbl() : goals.length > 1 ? `Очередь ${gi + 1} из ${goals.length}` : 'Собери очередь команд'
    card.querySelector('.pics').innerHTML = G.pics.map(p => `<i>${kit.IC(p)}</i>`).join('')
    card.querySelector('b').textContent = G.ru
    const keys = kit.shuffle([...new Set([...G.sol, ...(o.chips ?? []), ...G.traps])].slice(0, Math.max(G.sol.length + 2, 4)))
    tray.replaceChildren(...keys.map(k => $(`<button class="chip" data-k="${k}"><b lang="ka">${W(k).ka}</b><span class="tr">${kit.cyr(W(k).ka)}</span></button>`)))
    tray.querySelectorAll('.chip').forEach(c => kit.draggable(c, { targets: () => slots.filter(s => !s.classList.contains('full')), drop: () => add(c.dataset.k), tap: () => add(c.dataset.k) }))
    root.dataset.need = JSON.stringify(G.sol)
    world(); draw()
    if (first && !lbl) { first = false; kit.later(() => { if (line.length || running) return; kit.ghost(tray.querySelector('[data-go]'), slots[0]); kit.tip(tape, 'Собери команды по порядку и нажми «Пуск». Бомбора сделает всё буквально', 'above') }, 700) }
  }
  const world = () => K.set({ things: [], table: [], oven: null, door: false, window: false, ovenOpen: false, bom: 'home', mama: 'mhome', nino: false, bowl: false, mood: '', ...G.start })
  function add(k) {
    if (running || line.length >= len || line.includes(k)) return
    kit.unghost(); kit.untip(); line.push(k); kit.fx.drop(); kit.say(k); draw()
  }
  slots.forEach((s, n) => { s.onclick = () => { if (running || !line[n]) return; line.splice(n, 1); kit.fx.pick(); draw() } })

  async function run() {
    if (running || !line.length) return
    running = true; kit.untip(); kit.unghost(); draw(); kit.fx.pick()
    const who = G.actor ?? 'bom', st = G.start
    const s = { near: (st[who] ?? near(who)) !== 'door', sit: false, hold: null, on: false, drunk: false, eaten: false, eatenSit: false, out: false, door: !!st.door, window: !!st.window, oven: !!st.ovenOpen }
    let why = '', badAt = -1
    const oops = (n, text) => { if (!why) { why = text; badAt = n } }
    const setLeaf = (leaf, open) => (leaf === 'door' ? K.setDoor(open) : leaf === 'window' ? K.setWindow(open) : K.setOven(open))
    for (let n = 0; n < line.length; n++) {
      if (M.dead()) return
      const k = line[n], [op, pol, base] = CMD[k] ?? ['wait'], word = W(k)
      slots.forEach((x, j) => x.classList.toggle('now', j === n)); kit.say(k)
      if (op === 'past') { K.bubble(who, '?', 800); await K.mime(who); oops(n, `<b lang="ka">${word.ka}</b> — «${word.ru}»: это рассказ о себе. Просьба — <b lang="ka">${W(base).ka}</b>`) }
      else if (G.actor && !pol) { K.bubble(who, '?', 800); await K.shake(who); oops(n, `<b lang="ka">${word.ka}</b> — так просят друга. Маму Нино — вежливо, с <b lang="ka">თ</b> на конце`) }
      else if (op === 'come') { if (s.near && !s.out) await K.jump(who, 0.14); else { if (s.out) await K.setDoor(true); await K.walk(who, near(who)) } s.near = true; s.out = false }
      else if (op === 'go') {
        if (!s.door) { await K.walk(who, 'door'); await K.knock(who); K.bubble(who, '?', 800); s.near = false; oops(n, 'Дверь закрыта: Бомбора вежливо постучал и ждёт') }
        else { await K.walk(who, 'out'); s.out = true; s.near = false }
      }
      else if (op === 'sit') { if (s.near) { await K.sit(who); s.sit = true } else { await K.sitFloor(who); oops(n, 'Сел прямо у двери. Сначала позови его к столу') } }
      else if (op === 'take') {
        const shut = G.start.oven && !s.oven && !s.hold && !s.on
        if (!G.thing || s.hold || s.on || !s.near || shut) { await K.mime(who); oops(n, shut ? 'Духовка закрыта: взял… ничего' : !s.near ? 'От двери не достать: взял… ничего' : 'Брать уже нечего') }
        else { await K.take(who, G.thing); s.hold = G.thing }
      }
      else if (op === 'put') { if (s.hold) { await K.putOnTable(who, s.hold); s.hold = null; s.on = true } else { await K.mime(who); await K.nod(who); oops(n, 'Аккуратно положил на стол… ничего. Сначала надо взять') } }
      else if (op === 'open' || op === 'close') { const leaf = G.leaf ?? 'door'; if (s[leaf] === (op === 'open')) await K.nod(who); else { await setLeaf(leaf, op === 'open'); s[leaf] = op === 'open' } }
      else if (op === 'drink' || op === 'eat') {
        const there = G.thing && G.start.table?.includes(G.thing) && !s.drunk && !s.eaten
        if (!there || !s.near) { await K.mime(who); oops(n, !there ? 'Тут нечего: Бомбора сделал вид' : 'Стол далеко: Бомбора сделал вид. Сначала позови его') }
        else if ((op === 'drink') !== (G.thing === 'chai')) { await K.mime(who); oops(n, op === 'drink' ? 'Хлеб не пьют: Бомбора честно попробовал' : 'Чай не едят: Бомбора честно попробовал') }
        else { await K.consume(who, G.thing, op); if (op === 'drink') s.drunk = true; else { s.eaten = true; s.eatenSit = s.sit } }
      }
      else { K.bubble(who, '…', 700); await K.wait(700) }
      await kit.wait(260)
    }
    if (M.dead()) return
    slots.forEach(x => x.classList.remove('now'))
    if (G.ok(s)) {
      kit.fx.ok(); K.bubble(G.actor ? 'bom' : 'mama', KARGI, 1000); K.nod(G.actor ? 'bom' : 'mama'); K.sparkle(K.world[who].x, K.world[who].y, 1.2, 16); kit.burst(card, 12)
      gi++; K.bake(true); await K.setStage(Math.max(1, Math.round(4 * gi / goals.length)))
      await kit.wait(800)
      if (M.dead()) return
      if (gi < goals.length) return setup()
      if (!lbl) { K.puff(10, [2.85, 2.5, 1.2]); reward(kit, host, 'Хачапури готов', goals.length > 1 ? `Очередей собрано: ${goals.length}` : 'Очередь собрана верно'); await kit.wait(1700) }
      M.kill(); kit.unfill(stage); done()
    } else {
      kit.fx.bad(); K.shake('mama'); tries++
      if (badAt >= 0) slots[badAt]?.classList.add('bad')
      kit.tip(card, why || G.miss?.(s) || `Не вышло: ${G.ru.toLowerCase()}`, 'below')
      await kit.wait(1500)
      if (M.dead()) return
      line = []; running = false; world(); draw()
    }
  }
  runBtn.onclick = run
  M.ready.then(k => { if (!k) return; K = k; setup() })
}

export const MECHANICS: ModuleMechanics = { doLevel, queueLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
const pick = list => list[Math.floor(Math.random() * list.length)]
export const RECALL: Record<string, (kit: Kit) => Part> = {
  doOne: kit => Object.assign((stage, lbl, done) => doLevel(kit)(stage, { asks: [pick([{ verb: 'give', thing: 'tsqali' }, { verb: 'open', thing: 'kari' }, { verb: 'take', thing: 'qveli' }, { verb: 'sit' }])], lbl }, done), { mech: 'doLevel' }),
  queueOne: kit => Object.assign((stage, lbl, done) => queueLevel(kit)(stage, { goal: pick(['cheese', 'tea', 'leave']), len: 2, lbl }, done), { mech: 'queueLevel' }),
}
