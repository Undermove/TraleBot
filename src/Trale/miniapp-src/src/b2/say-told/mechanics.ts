// Новые механики модуля «Он сказал, что…» (план B2, step-1, раздел 3.2):
//   phoneLevel «Испорченный телефон» — новость бежит по верёвкам, последний исполняет то, что до него дошло. Подслушай верёвки,
//     повесь прищепку на того, кто переврал, и почини фразу.
//   gossipLevel «Передай дальше» — отправь корзинку с чужими словами: попугаю слово в слово и с прищепкой, рассказчику — своими
//     словами (რომ, и «я» становится «он»), коту — со своим поручением.
// Главное правило, которое держит каждая проверка: с -ო, -თქო, -მეთქი слова повторяются как есть, лицо не меняется;
// меняется оно только после რომ. Ошибка ничего не отнимает: двор показывает, что ты сказал на самом деле.
// Механика — функция от набора: kit => (stage, opts, done) => { … }; её запускают и другие модули (recall.use('say-told.<имя>', opts)).
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'
import { CASES, DATA, ERRANDS, NEWS, TAILS } from './data'
import type { Errand, Folk, News, PhoneCase, Tail, TailCase } from './data'
import type { GossipScene, Oops, PhoneScene, Who } from './scene'
import './say-told.css'

const phrase = (k: string) => DATA.WORDS[k] ?? DATA.PHRASES[k]
const kaOf = (k: string) => phrase(k).ka
const ruOf = (k: string) => String(phrase(k).ru).replace(/ \(.*\)$/, '')
const bare = (s: string) => s.replace(/[.!?]+$/, '')
const kaB = (s: string) => `<b lang="ka">${s}</b>`
const WHO: Record<Folk, Who> = { nino: 'nino', cat: 'cat', granny: 'gran', bombora: 'bom' }
const NAME: Record<Folk, string> = { nino: 'Нино', cat: 'Кот', granny: 'Бабушка', bombora: 'Бомбора' }
const NAME_BY: Record<Who, string> = { bom: 'Бомбора', cat: 'кот', nino: 'Нино', gran: 'бабушка', tell: 'рассказчик', curl: 'соседка', boy: 'мальчик', par: 'попугай', dog: 'пёс' }
const FEM: Who[] = ['nino', 'gran', 'curl']
const passed = (w: Who) => `${FEM.includes(w) ? 'Передала' : 'Передал'} ${NAME_BY[w]}:`
const Cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const he = (f: Folk) => f === 'cat' || f === 'bombora'
const pinSvg = (c: string) => `<svg class="sd-pin" viewBox="0 0 24 34" aria-hidden="true"><g fill="${c}" stroke="#2A1F18" stroke-width="2" stroke-linejoin="round"><path d="M4 2h6v14l-2 3 2 13H4z"/><path d="M20 2h-6v14l2 3-2 13h6z"/></g><path d="M2 17h20" stroke="#2A1F18" stroke-width="3" stroke-linecap="round"/></svg>`
const CANS = `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M7 6v15q7 4 14 0V6z" fill="#E01A3C" stroke="#2A1F18" stroke-width="2"/><ellipse cx="14" cy="6" rx="7" ry="2.800" fill="#C9D3DD" stroke="#2A1F18" stroke-width="2"/></svg>`
const TAIL: Record<Tail, { ka: string; fill: string }> = { o: { ka: '-ო', fill: '#E01A3C' }, tko: { ka: '-თქო', fill: '#1B5FB0' }, metki: { ka: '-მეთქი', fill: '#F5B820' } }
const melody = (kit: Kit) => [523, 659, 784, 659, 1047].forEach((f, i) => kit.later(() => kit.tone(f, 0.14, 'triangle', 0.05), i * 120))
/** Долгое нажатие на фразу — перевод. used() — перевод показан, ходом нажатие не считается. */
function holdRu(kit: Kit, el: HTMLElement, ru: () => string) {
  let down = false, held = false
  el.addEventListener('pointerdown', () => { down = true; held = false; kit.later(() => { if (down && el.isConnected && ru()) { held = true; kit.haptic('tap'); kit.tip(el, ru(), 'above'); kit.later(() => kit.untip(), 1800) } }, 480) })
  for (const e of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(e, () => { down = false })
  return () => { const h = held; held = false; return h }
}
/** Номера из колоды без повторов подряд. */
function many<T>(kit: Pick<Kit, 'deck'>, pool: T[], n: number): T[] {
  const d = kit.deck(pool), out: T[] = []
  for (let i = 0; i < n; i++) { let x = d(); if (out.length && x === out[out.length - 1] && pool.length > 1) x = d(); out.push(x) }
  return out
}
/** Подсказка гаснет сама — но только своя: таймер от прошлой ошибки не гасит объяснение новой. */
function tips(kit: Kit) {
  let n = 0
  const tip: Kit['tip'] = (...a) => { n++; return kit.tip(...a) }
  return { tip, fade: (ms: number) => { const my = n; kit.later(() => { if (my === n) kit.untip() }, ms) } }
}
const plural = (n: number, a: string, b: string, c: string) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c)

/* ═════════ «Испорченный телефон» ═════════ */
export interface PhoneOpts {
  rounds: number
  /** Сколько соседей между первым и последним. */
  chain: 3 | 4 | 5
  /** Сколько раз можно подслушать; без числа — сколько хочешь. */
  listens?: number
  /** Случаи (id из CASES). */
  pool?: string[]
  /** Перевод под фразой. */
  ru?: boolean
  /** Шутников двое: второй портит уже испорченное. */
  double?: boolean
  /** Рассказчики пересказывают через რომ: выглядит иначе, а значит то же. */
  retell?: boolean
  hint?: boolean
  lbl?: Lbl
}
/** Что вышло из окна: ключ записи, ярлык на верёвку, врёт ли этот сосед. */
export interface Out { k: string; tag: string; liar: boolean }
export interface PhoneRound { c: PhoneCase; chain: Who[]; outs: Out[]; liars: number[]; act: string }
const RELAYS: Who[] = ['par', 'cat', 'tell', 'curl', 'boy', 'dog']
export function phoneRounds(kit: Pick<Kit, 'deck' | 'shuffle'>, o: PhoneOpts): PhoneRound[] {
  let pool = CASES.filter((c) => !o.pool || o.pool.includes(c.id))
  if (o.double) pool = pool.filter((c) => c.lies.length > 1).concat(CASES.filter((c) => c.lies.length > 1)).filter((c, i, a) => a.indexOf(c) === i)
  const seat = kit.deck(Array.from({ length: o.chain }, (_, i) => i))
  return many(kit, pool, o.rounds).map((c) => {
    const chain = kit.shuffle(RELAYS.filter((w) => w !== WHO[c.who] && w !== WHO[c.doer])).slice(0, o.chain)
    const liars = [seat()]
    if (o.double && c.lies.length > 1) { let b = seat(); if (b === liars[0]) b = seat(); liars.push(b); liars.sort((x, y) => x - y) }
    const lies = kit.shuffle(c.lies)
    // рассказчик в очках сам не врёт: ему подсунули — он пересказал
    const tellAt = chain.indexOf('tell')
    if (tellAt >= 0 && liars.includes(tellAt)) { const free = chain.findIndex((_, i) => !liars.includes(i)); [chain[tellAt], chain[free]] = [chain[free], chain[tellAt]] }
    let say = c.truth as { p: string; t?: string; tag: string; tagT?: string }, act = c.act
    const outs = chain.map((w, i): Out => {
      const n = liars.indexOf(i)
      if (n >= 0) { say = lies[n % lies.length]; act = lies[n % lies.length].act }
      const told = !!o.retell && !!say.t && n < 0 && w === 'tell'
      return told ? { k: say.t!, tag: say.tagT!, liar: false } : { k: say.p, tag: say.tag, liar: n >= 0 }
    })
    return { c, chain, outs, liars, act }
  })
}

const phoneLevel = (kit: Kit) => (stage: HTMLElement, o: PhoneOpts, done: () => void) => {
  const { $, later, untip, ghost, unghost } = kit
  const { tip, fade } = tips(kit)
  let alive = true, sc: PhoneScene | null = null
  kit.onReset(() => { alive = false; sc?.destroy() })
  const list = phoneRounds(kit, o)
  kit.fill(stage); stage.classList.add('sd-stage')
  const head = $(`<div class="round sd-head"></div>`)
  const arena = $(`<div class="sd-arena sd-phone"><div class="sd-hot"></div><button type="button" class="sd-src"></button></div>`)
  const strip = $(`<button type="button" class="sd-strip"></button>`)
  const tray = $(`<div class="sd-tray"></div>`)
  stage.replaceChildren(head, arena, strip, tray)
  const hot = arena.querySelector<HTMLElement>('.sd-hot')!, src = arena.querySelector<HTMLElement>('.sd-src')!
  let i = 0, score = 0, streak = 0, clean = true, busy = true, left = Infinity, cur = list[0], heard = new Map<number, true>(), caught = new Set<number>(), last = '', hand = !!o.hint, phase: 'watch' | 'hunt' | 'fix' = 'watch'
  const count = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Дозвонились: <b>${score}</b> из ${list.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  count()
  const showRu = () => !!o.ru && i < 2
  const setStrip = (html: string, k = '') => { last = k; strip.innerHTML = html; strip.classList.toggle('mute', !k) }
  const heardStrip = (from: string, k: string) => setStrip(`<span class="sd-ear">${kit.EAR}</span><span class="tx"><small>${from}</small><b lang="ka">${kaOf(k)}</b>${showRu() ? `<small>${ruOf(k)}</small>` : ''}</span>`, k)
  const used = holdRu(kit, strip, () => (last ? ruOf(last) : ''))
  strip.onclick = () => { if (!used() && last) kit.say(last) }
  src.onclick = () => { kit.say(cur.c.dir); kit.haptic('tap') }

  function hotspots() {
    if (!sc) return
    const s = sc.spots()
    hot.innerHTML = s.win.map((b, n) => `<button type="button" class="sd-win${n === 0 ? ' src' : ''}${caught.has(n - 1) ? ' got' : ''}" data-win="${n}" aria-label="${n ? NAME_BY[cur.chain[n - 1]] : NAME[cur.c.who]}" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px"></button>`).join('')
      + s.wire.slice(1, -1).map((b, n) => `<button type="button" class="sd-wire${heard.has(n) ? ' on' : ''}" data-wire="${n}" aria-label="Подслушать верёвку ${n + 1}" style="left:${Math.min(b.x, arena.clientWidth - 25 - b.w / 2)}px;top:${b.y}px;width:${b.w}px;height:${b.h}px"><span>${CANS}</span><i class="sd-no">${n + 1}</i></button>`).join('')
      + [...heard.keys()].map((n) => { const b = s.win[n + 1]; return `<button type="button" class="sd-tag" data-tag="${n}" lang="ka" style="left:${b.x + b.w / 2}px;top:${b.y + b.h - 6}px">${cur.outs[n].tag}</button>` }).join('')
    hot.querySelectorAll<HTMLElement>('.sd-wire').forEach((b) => { b.onclick = () => listen(+b.dataset.wire!) })
    hot.querySelectorAll<HTMLElement>('.sd-tag').forEach((b) => { b.onclick = () => { const n = +b.dataset.tag!; kit.say(cur.outs[n].k); heardStrip(passed(cur.chain[n]), cur.outs[n].k) } })
    hot.querySelectorAll<HTMLElement>('.sd-win').forEach((b) => { b.onclick = () => { const n = +b.dataset.win!; if (!n) { src.click(); return } void accuse(n - 1) } })
    // облачко с новостью: между окнами, если там просторно; иначе под окном хозяина — соседа закрывать нельзя, его ловят прищепкой
    const b = s.win[0], tight = s.win[1].x - b.x - b.w < 84
    src.classList.toggle('low', tight)
    src.style.left = `${tight ? b.x : b.x + b.w - 4}px`; src.style.top = `${tight ? b.y + b.h - 8 : Math.max(2, b.y - 8)}px`
    marks()
  }
  // автоигрок: сначала верёвка сразу за шутником, потом сам шутник
  function marks() {
    hot.querySelectorAll('[data-go]').forEach((e) => e.removeAttribute('data-go'))
    if (phase !== 'hunt' || busy) return
    const l = cur.liars.find((x) => !caught.has(x))!
    const w = hot.querySelector<HTMLElement>(`[data-wire="${l}"]`)
    if (w && !heard.has(l) && left > 0) w.dataset.go = '1'
    else hot.querySelector<HTMLElement>(`[data-win="${l + 1}"]`)!.dataset.go = '1'
    arena.dataset.liar = String(l + 1)
  }
  const cans = () => (left === Infinity ? '' : `<span class="sd-cans" aria-label="Подслушать ещё ${left}">${Array.from({ length: Math.max(left, o.listens ?? 0) }, (_, n) => `<i class="${n < left ? '' : 'off'}">${CANS}</i>`).join('')}</span>`)
  function huntTray() {
    tray.innerHTML = `<div class="sd-ask"><b>Кто переврал?</b><small>${left === Infinity ? 'Дёргай верёвки и слушай' : 'Слушай с умом'}</small></div>${cans()}<button type="button" class="sd-clip" aria-label="Прищепка: тяни на того, кто переврал">${pinSvg('#E01A3C')}<small>на шутника</small></button>`
    const clip = tray.querySelector<HTMLElement>('.sd-clip')!
    kit.draggable(clip, { targets: () => [...hot.querySelectorAll('.sd-win:not(.src):not(.got)')], drop: (t) => void accuse(+(t as HTMLElement).dataset.win! - 1), tap: () => { tip(clip, 'Тяни прищепку на окно шутника. Или просто нажми на окно', 'above'); fade(2200) } })
  }
  async function round() {
    if (!alive || !sc) return
    untip(); unghost(); cur = list[i]; phase = 'watch'; stage.dataset.phase = 'watch'; busy = true; clean = true; heard = new Map(); caught = new Set(); left = o.listens ?? Infinity
    sc.round({ speaker: WHO[cur.c.who], chain: cur.chain, doer: WHO[cur.c.doer] }); hotspots()
    src.innerHTML = `<span class="pic">${kit.IC(cur.c.pic)}</span>${showRu() ? `<small>${ruOf(cur.c.dir)}</small>` : `<span class="sd-ear">${kit.EAR}</span>`}`
    src.classList.remove('in'); void src.offsetWidth; src.classList.add('in')
    setStrip(`<span class="tx"><b>${NAME[cur.c.who]} передаёт новость</b><small>Запомни, что на картинке</small></span>`); tray.innerHTML = ''
    kit.say(cur.c.dir)
    await kit.wait(1100); if (!alive) return
    await sc.send(o.chain > 4 ? 300 : 420); if (!alive) return
    kit.fx.bad(); await sc.act(cur.act); if (!alive) return
    setStrip(`<span class="tx"><b class="oops">${cur.c.oops}</b></span>`)
    await kit.wait(700); if (!alive) return
    phase = 'hunt'; stage.dataset.phase = 'hunt'; busy = false; huntTray(); hotspots()
    if (hand) { hand = false; later(() => { const w = hot.querySelector<HTMLElement>('.sd-wire'); if (alive && w && phase === 'hunt' && !heard.size) { ghost(w); tip(w, 'Дёрни верёвку — услышишь, что по ней передали', 'below') } }, 500) }
  }
  async function listen(n: number) {
    if (phase !== 'hunt') return
    if (heard.has(n)) { hot.querySelector<HTMLElement>(`[data-tag="${n}"]`)?.click(); return }
    if (busy) return
    if (left <= 0) { tip(tray, 'Прослушивания кончились. Сравни, что слышал, и вешай прищепку', 'above'); fade(2600); return }
    untip(); unghost(); busy = true; marks(); left--; heard.set(n, true); kit.haptic('snap')
    huntTray(); hotspots(); heardStrip(passed(cur.chain[n]), cur.outs[n].k)
    void sc!.listen(n + 1); await kit.wait(300); if (!alive) return
    kit.say(cur.outs[n].k); busy = false; marks()
    if (o.hint && heard.size === 2 && i === 0) { tip(tray, `Где новость впервые стала другой? Туда и прищепку`, 'above'); fade(3400) }
  }
  async function accuse(n: number) {
    if (phase === 'watch' || busy || caught.has(n) || phase === 'fix') return
    busy = true; untip(); unghost(); marks()
    const o1 = cur.outs[n]
    if (!o1.liar) {
      clean = false; streak = 0; count(); kit.fx.bad(); kit.haptic('bad'); const had = left; if (left !== Infinity) left = Math.min(left + 1, o.listens ?? left)
      heard.set(n, true); huntTray(); hotspots(); heardStrip(`${Cap(NAME_BY[cur.chain[n]])} показывает банку:`, o1.k); kit.say('so_told'); later(() => { if (alive) kit.say(o1.k) }, 1150)
      await sc!.innocent(n + 1); await kit.wait(500); if (!alive) return
      tip(strip, honestTip(cur, n, caught, left > had), 'above'); fade(3000)
      busy = false; marks(); return
    }
    caught.add(n); kit.fx.ok(); kit.haptic('good'); hotspots(); heardStrip(`${FEM.includes(cur.chain[n]) ? 'Попалась' : 'Попался'}! ${passed(cur.chain[n])}`, o1.k); kit.say(o1.k)
    await sc!.caught(n + 1); if (!alive) return
    if (cur.liars.some((l) => !caught.has(l))) { tip(strip, 'Один есть. Но шутников сегодня двое!', 'above'); fade(2600); busy = false; marks(); return }
    fix()
  }
  function fix() {
    const c = cur.c, bad = cur.outs[Math.max(...cur.liars)], lie = c.lies.find((l) => l.p === bad.k || l.t === bad.k) ?? c.lies[0]
    phase = 'fix'; stage.dataset.phase = 'fix'; busy = false; marks()
    setStrip(`<span class="tx"><small>Что на самом деле ${he(c.who) ? 'сказал' : 'сказала'} ${NAME_BY[WHO[c.who]]}?</small><b lang="ka">${c.pre} <s>${lie.tile}</s><i class="sd-slot"></i> ${c.post}</b></span>`)
    src.classList.add('call')
    const ts = kit.shuffle(c.tiles)
    tray.innerHTML = `<div class="sd-tiles">${ts.map((t) => `<button type="button" class="sd-tile" lang="ka" ${t === c.right ? 'data-go="1"' : 'data-w="1"'}>${t}</button>`).join('')}</div>`
    tray.querySelectorAll<HTMLElement>('.sd-tile').forEach((b, n) => kit.draggable(b, { targets: () => [strip], drop: () => void put(b, ts[n]), tap: () => void put(b, ts[n]) }))
    kit.say(c.dir)
  }
  async function put(b: HTMLElement, t: string) {
    if (busy || phase !== 'fix') return
    busy = true; untip()
    if (t !== cur.c.right) {
      clean = false; streak = 0; count(); kit.fx.bad(); kit.haptic('bad'); b.classList.add('no'); void sc!.shake()
      tip(strip, `${kaB(t)} — ${cur.c.why[t] ?? 'не то'}. Послушай ещё раз, что ${he(cur.c.who) ? 'он сказал сам' : 'она сказала сама'}`, 'above'); fade(3400)
      busy = false; const at = i
      later(() => { b.classList.remove('no'); if (alive && phase === 'fix' && i === at && !busy) kit.say(cur.c.dir) }, 700); return
    }
    const c = cur.c
    b.classList.add('used'); b.removeAttribute('data-go'); src.classList.remove('call'); kit.haptic('snap')
    heardStrip('Теперь верно:', c.truth.p); tray.innerHTML = ''; phase = 'watch'; stage.dataset.phase = 'watch'
    kit.say(c.truth.p); await sc!.send(240); if (!alive) return
    kit.fx.ok(); await sc!.act(c.act); if (!alive) return
    score++; if (clean) streak++; else streak = 0; count()
    if (streak && streak % 3 === 0) { melody(kit); sc!.tune(); tip(arena, 'Три подряд! Двор играет на банках', 'below'); fade(1800) }
    later(() => {
      if (!alive) return
      untip(); i++; if (i < list.length) return void round()
      sc!.tune(); head.classList.add('fin'); setStrip(`<span class="tx"><b>Дозвонились ${score} ${plural(score, 'раз', 'раза', 'раз')}. Во дворе опять всё ясно</b></span>`); src.hidden = true; hot.innerHTML = ''
      kit.fx.level(); if (!o.lbl) kit.confetti(); later(() => alive && done(), 1300)
    }, 1100)
  }
  try { (window as any).__phone = { state: () => ({ i, phase, busy, chain: cur.chain, liar: cur.liars, left, caught: [...caught], score }) } } catch { /* тест без окна */ }
  import('./scene').then(({ makePhoneScene }) => {
    if (!alive) return
    sc = makePhoneScene(arena, { lesson: kit.lessonNo() + 1, reduced: kit.reduced(), tone: (f, d, t, g, s) => kit.tone(f, d, t as OscillatorType, g, s), onLayout: () => { if (sc && phase) hotspots() } })
    void round()
  })
}

/* ═════════ «Передай дальше» ═════════ */
export interface GossipOpts {
  rounds: number
  /** Кому: попугаю (слово в слово), рассказчику (რომ), обоим подряд одну новость, коту — своё поручение. */
  to: 'parrot' | 'teller' | 'both' | 'cat'
  /** Сколько прищепок на выбор: 1 — только -ო, 2 — ещё -თქო, 3 — ещё -მეთქი (тогда хвостик решает начало фразы). */
  tails?: 1 | 2 | 3
  /** Новость только на слух. */
  hear?: boolean
  /** Корзинка едет сама: сколько секунд до соседа. */
  speed?: number
  /** Новости (id из NEWS, ERRANDS, TAILS). */
  pool?: string[]
  ru?: boolean
  hint?: boolean
  lbl?: Lbl
}
export type Target = 'parrot' | 'teller' | 'cat' | 'tail'
export interface GossipRound { to: Target; news?: News; errand?: Errand; tail?: TailCase; full: string }
export function gossipRounds(kit: Pick<Kit, 'deck' | 'shuffle'>, o: GossipOpts): GossipRound[] {
  const has = (x: { id: string }) => !o.pool || o.pool.includes(x.id)
  if (o.to === 'cat') return many(kit, ERRANDS.filter(has), o.rounds).map((e) => ({ to: 'cat', errand: e, full: e.full }))
  const news = (n: number, to: Target) => many(kit, NEWS.filter((x) => has(x) && (to === 'parrot' || !!x.t)), n).map((x): GossipRound => ({ to, news: x, full: to === 'teller' ? x.t! : x.p }))
  if (o.to === 'both') {
    // одна новость — двум слушателям подряд
    const pool = many(kit, NEWS.filter((x) => has(x) && !!x.t), Math.ceil(o.rounds / 2)), out = pool.flatMap((x) => kit.shuffle<Target>(['parrot', 'teller']).map((to): GossipRound => ({ to, news: x, full: to === 'teller' ? x.t! : x.p })))
    const cut = out.slice(0, o.rounds)
    // три хвостика вперемешку: пара раундов — про поручения и «я же говорил»
    if (o.tails === 3) many(kit, TAILS.filter((t) => t.tail !== 'o'), Math.floor(o.rounds / 3)).forEach((t, n) => { cut[cut.length - 1 - n * 2] = { to: 'tail', tail: t, full: t.full } })
    return cut
  }
  if (o.tails === 3) {
    // каждый хвостик встречается, одинаковых подряд нет
    const by = (['o', 'tko', 'metki'] as Tail[]).map((t) => kit.deck(TAILS.filter((x) => x.tail === t && has(x)))), order: number[] = []
    while (order.length < o.rounds) { const b = kit.shuffle([0, 1, 2]); if (order.length && b[0] === order[order.length - 1]) b.push(b.shift()!); order.push(...b) }
    return order.slice(0, o.rounds).map((n) => { const t = by[n](); return { to: 'tail', tail: t, full: t.full } })
  }
  return news(o.rounds, o.to)
}
/** Что собрал ученик. face: 0 — я, 1 — ты, 2 — он. */
export interface Draft { quote: string | null; face: number; rom: boolean; tail: Tail | null; dest?: 'nino' | 'granny' }
/** Чем кончится: ok или то, что покажет двор. */
export function judge(r: GossipRound, d: Draft): 'ok' | Oops | 'shoutno' {
  if (r.to === 'tail') return d.tail === r.tail!.tail ? 'ok' : 'whose'
  if (!d.quote) return 'empty'
  if (r.to === 'cat') return d.quote !== r.errand!.quote ? 'wrong' : d.dest !== r.errand!.to ? 'wrong' : d.tail === 'tko' ? 'ok' : 'whose'
  if (d.quote !== r.news!.dir) return 'wrong'
  if (d.rom && d.tail) return 'knot'
  if (r.to === 'parrot' && d.tail && d.tail !== 'o') return 'whose'
  if (r.to === 'parrot') return d.rom ? 'cough' : d.face !== 0 ? 'offended' : d.tail ? 'ok' : 'bare'
  if (d.tail) return 'offended' // рассказчик не повторяет за попугаем
  // без რომ всё решает лицо: «я» — соседи поймут про тебя, «ты» — рассказчик про себя, «он» — верно, не хватает только «что»
  if (!d.rom) return d.face === 2 ? 'norom' : d.face === 1 ? 'you' : 'bare'
  return d.face === 2 ? 'ok' : d.face === 1 ? 'you' : 'glasses'
}

/** Подсказка ровно про ту ошибку, которую сделал ученик (та же развилка, что в judge). */
export function explain(r: GossipRound, d: Draft): string {
  const res = judge(r, d), n = r.news, o = kaB('-ო'), rom = kaB('რომ')
  if (res === 'empty') return 'Корзинка приехала пустой! Положи слова'
  if (r.to === 'tail') {
    const f = kaB(r.tail!.frame.replace(',', ''))
    if (!d.tail) return 'Без хвостика не понять, чьи это слова'
    return r.tail!.tail === 'o' ? `${f}: это чужие слова. Чужим — ${o}` : r.tail!.tail === 'tko' ? `${f} — «скажи ей»: мои слова понесёт другой. Это ${kaB('-თქო')}` : `${f}: свои слова повторяю я сам. Это ${kaB('-მეთქი')}`
  }
  if (r.to === 'cat') {
    if (d.quote !== r.errand!.quote) return 'Кот передал не то. Посмотри на картинку'
    if (res === 'wrong') return `Кот приехал не к той! ${kaB('ნინოს')} — Нино, ${kaB('ბებიას')} — бабушке`
    return d.tail ? `С ${o} это чужие слова. Свои отправляй с ${kaB('-თქო')}` : `Без хвостика решили, что это слова кота. Прищепка — ${kaB('-თქო')}`
  }
  const me = kaB(n!.faces ? (n!.fix ? `${n!.fix} ` : '') + n!.faces[d.face] : bare(kaOf(n!.dir))), asks = n!.who.includes('მკითხა')
  switch (res) {
    case 'wrong': return `«Я этого не ${n!.src === 'cat' ? 'говорил' : 'говорила'}!» Послушай ещё раз`
    case 'knot': return `Верёвка завязалась узлом: ${rom} и ${kaB(TAIL[d.tail!].ka)} вместе не бывают`
    case 'cough': return `Попугай подавился ${rom}. Ему — слово в слово и ${o}`
    case 'offended': return r.to === 'teller' ? `Рассказчик не попугай: ему ${rom}, без прищепки` : `Попугай обиделся: слова не трогай! Было ${kaB(bare(kaOf(n!.dir)))}`
    case 'whose': return `${kaB(TAIL[d.tail!].ka)} — это про мои слова. Чужим — ${o}`
    case 'you': return `${me} — это «ты». Рассказчик решил, что речь о нём`
    case 'glasses': return `${me} — это «я». Рассказчик глядит на тебя! После ${rom} — «он»`
    case 'norom': return `${me} — верно, уже «он»! Но рассказчику нужен ${rom} — «что»`
    default: return r.to === 'teller' ? `${me} без ${rom} — это «я». Решили, что это про тебя!`
      : n!.ask ? `Соседи решили, что ${asks ? 'спрашиваешь' : 'просишь'} ты. Нужна прищепка ${o}` : `Крикнул просто так — и решили, что это про тебя! Нужна прищепка ${o}`
  }
}
/** Телефон: прищепку повесили на честного соседа. back — вернулось ли прослушивание. */
export function honestTip(r: PhoneRound, n: number, caught: ReadonlySet<number>, back: boolean): string {
  const w = r.chain[n], she = FEM.includes(w), more = back ? ' Прослушивание вернулось' : ''
  if (r.liars.some((l) => l < n && !caught.has(l))) return `${she ? 'Что услышала, то и передала' : 'Что услышал, то и передал'}! Испортили раньше`
  if (r.liars.some((l) => l < n)) return `${she ? 'Она только повторила' : 'Он только повторил'} за первым шутником. Второй — дальше`
  if (r.outs[n].k === r.c.truth.t) return `${she ? 'Она пересказала' : 'Он пересказал'} через ${kaB('რომ')}, а смысл тот же.${more}`
  return `Не ${she ? 'она' : 'он'}: тут новость ещё целая.${more}`
}

const gossipLevel = (kit: Kit) => (stage: HTMLElement, o: GossipOpts, done: () => void) => {
  const { $, later, untip, ghost, unghost } = kit
  const { tip, fade } = tips(kit)
  let alive = true, sc: GossipScene | null = null
  kit.onReset(() => { alive = false; sc?.destroy() })
  const list = gossipRounds(kit, o), tails: Tail[] = (['o', 'tko', 'metki'] as Tail[]).slice(0, o.tails ?? (o.to === 'cat' ? 2 : 1))
  kit.fill(stage); stage.classList.add('sd-stage')
  const head = $(`<div class="round sd-head"></div>`)
  const arena = $(`<div class="sd-arena sd-gossip"><button type="button" class="sd-news"></button>${o.speed ? '<div class="sd-fuse" aria-hidden="true"><i></i></div>' : ''}</div>`)
  const strip = $(`<div class="sd-line" aria-live="polite"></div>`)
  const quotes = $(`<div class="sd-tiles sd-quotes"></div>`)
  const tools = $(`<div class="sd-tools"></div>`)
  stage.replaceChildren(head, arena, strip, quotes, tools)
  const bub = arena.querySelector<HTMLElement>('.sd-news')!, fuse = arena.querySelector<HTMLElement>('.sd-fuse i')
  let i = 0, score = 0, streak = 0, busy = true, clean = true, cur = list[0], d: Draft = { quote: null, face: 0, rom: false, tail: null }, hand = !!o.hint, helped = 0, prog = 0, slow = 1, open = false
  const count = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Доставлено: <b>${score}</b> из ${list.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  count()
  const showRu = () => !!o.ru && helped < 2
  // რომ и переворот появляются вместе с рассказчиком; дальше они на столе всегда — выбирает ученик
  const hasRom = o.to === 'teller' || o.to === 'both'
  const need = (r = cur): Draft => (r.to === 'tail' ? { quote: r.tail!.quote, face: 0, rom: false, tail: r.tail!.tail } : r.to === 'cat' ? { quote: r.errand!.quote, face: 0, rom: false, tail: 'tko', dest: r.errand!.to } : { quote: r.news!.dir, face: r.to === 'teller' ? 2 : 0, rom: r.to === 'teller', tail: r.to === 'teller' ? null : 'o' })
  const dirOf = (r = cur) => (r.news ? r.news.dir : '')
  const used = holdRu(kit, bub, () => (cur.news && (!o.hear || open) ? ruOf(cur.news.dir) : ''))
  bub.onclick = () => { if (used()) return; if (cur.news) kit.say(cur.news.dir); else if (cur.errand) kit.fx.pick() }

  function bubble() {
    const n = cur.news
    if (n) bub.innerHTML = o.hear && !open ? `<span class="sd-ear">${kit.EAR}</span><span class="tx"><small>${NAME[n.src]}. Нажми — ещё раз</small></span>` : `<span class="pic">${kit.IC(n.pic)}</span><span class="tx"><b lang="ka">${kaOf(n.dir)}</b>${showRu() ? `<small>${ruOf(n.dir)}</small>` : ''}</span>`
    else if (cur.errand) bub.innerHTML = `<span class="pic">${kit.IC(cur.errand.pic)}</span><span class="tx"><small>${cur.errand.ru}</small></span>`
    else bub.innerHTML = `<span class="pic">${kit.IC(cur.tail!.pic)}</span><span class="tx"><small>Чей хвостик здесь нужен?</small></span>`
    bub.classList.remove('in'); void bub.offsetWidth; bub.classList.add('in')
  }
  function round() {
    if (!alive || !sc) return
    untip(); unghost(); cur = list[i]; clean = true; prog = 0; slow = 1; open = false
    const flip = !!cur.news?.faces && hasRom
    d = { quote: cur.to === 'tail' ? cur.tail!.quote : null, face: flip ? Math.floor(Math.random() * 3) : 0, rom: false, tail: null, dest: cur.errand ? (Math.random() < 0.5 ? 'nino' : 'granny') : undefined }
    const cat = cur.to === 'cat', tl = cur.to === 'tail'
    sc.round({ src: cur.news ? WHO[cur.news.src] : cat || tl ? (o.to === 'both' ? 'boy' : 'dog') : 'cat', right: cat ? ['nino', 'gran'] : tl ? ['par', 'nino'] : hasRom ? ['par', 'tell'] : ['par'], to: cur.to === 'teller' ? 1 : tl ? (cur.tail!.tail === 'o' ? 0 : 1) : d.dest === 'granny' ? 1 : 0, cat, cake: tl })
    if (tl) sc.load({ quote: true })
    bubble(); if (cur.news) kit.say(cur.news.dir)
    const n = cur.news, qs = n ? kit.shuffle([n.dir, ...kit.shuffle(n.off).slice(0, o.hint && i === 0 ? 1 : 2)]) : cur.errand ? kit.shuffle([cur.errand.quote, ...cur.errand.off]) : []
    quotes.hidden = !qs.length
    quotes.innerHTML = qs.map((q, j) => `<button type="button" class="sd-tile" lang="ka" data-q="${j}">${n ? bare(kaOf(q)) : q}</button>`).join('')
    quotes.querySelectorAll<HTMLElement>('.sd-tile').forEach((b, j) => kit.draggable(b, { targets: () => [strip], drop: () => take(qs[j]), tap: () => take(qs[j]) }))
    // рассказчик и три хвостика сразу: кнопкам тесно, прищепка превращается в цветную полоску
    tools.classList.toggle('many', hasRom && tails.length > 2)
    qsNow = qs
    tools.innerHTML = `${hasRom ? `<button type="button" class="sd-tool rom" data-t="rom" lang="ka">რომ</button>` : ''}${tails.map((t) => `<button type="button" class="sd-tool pin" data-t="${t}" style="--pin:${TAIL[t].fill}">${pinSvg(TAIL[t].fill)}<b lang="ka">${TAIL[t].ka}</b></button>`).join('')}<button type="button" class="sd-push" data-t="push">Отправить</button>`
    tools.querySelectorAll<HTMLElement>('.sd-tool').forEach((b) => kit.draggable(b, { targets: () => [strip], drop: () => tool(b.dataset.t!), tap: () => tool(b.dataset.t!) }))
    tools.querySelector<HTMLElement>('.sd-push')!.onclick = () => void push()
    busy = false; draw()
    if (hand) later(() => { const g = stage.querySelector<HTMLElement>('[data-go]'); if (alive && g && !d.quote) { ghost(g, strip); tip(quotes, o.to === 'cat' ? 'Что передать? Выбери слова' : 'Что ты услышал? Клади слова в корзинку', 'above') } }, 900)
  }
  let qsNow: string[] = []
  const faceWord = () => { const n = cur.news!, [a, b, c] = n.faces!; return [a, b, c][d.face] }
  function draw() {
    const n = cur.news, tl = cur.tail, e = cur.errand
    const ends = (k: string) => (d.tail === 'o' ? `${k}<em class="o">ო</em>` : d.tail ? `${k}<em class="${d.tail}">${TAIL[d.tail].ka}</em>` : k)
    let html = ''
    if (n) {
      const q = d.quote, own = q === n.dir
      const body = !q ? '<i class="sd-slot"></i>' : own && n.faces && hasRom ? `${n.fix ? `<span>${n.fix}</span> ` : ''}<button type="button" class="sd-flip" data-t="flip">${ends(faceWord())}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 9a6 6 0 0 1 11-2M16 11a6 6 0 0 1-11 2M15 3v4h-4M5 17v-4h4" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : `<span>${ends(bare(kaOf(q)))}</span>`
      html = `<span>${n.who}</span>${d.rom ? '<span class="rom">რომ</span>' : ''}${body}`
    } else if (e) html = `<button type="button" class="sd-flip" data-t="dest">${d.dest === 'nino' ? 'ნინოს' : 'ბებიას'}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 9a6 6 0 0 1 11-2M16 11a6 6 0 0 1-11 2M15 3v4h-4M5 17v-4h4" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span>უთხარი,</span>${d.quote ? `<span>${ends(d.quote)}</span>` : '<i class="sd-slot"></i>'}`
    else html = `<span class="who">${tl!.frame}</span><span>${ends(tl!.quote)}</span>${d.tail ? '' : '<i class="sd-slot s"></i>'}`
    strip.innerHTML = `<div lang="ka">${html}</div>`
    strip.querySelectorAll<HTMLElement>('.sd-flip').forEach((b) => { b.onclick = () => tool(b.dataset.t!) })
    quotes.querySelectorAll<HTMLElement>('.sd-tile').forEach((b, j) => b.classList.toggle('sel', qsNow[j] === d.quote))
    tools.querySelectorAll<HTMLElement>('.sd-tool').forEach((b) => b.classList.toggle('sel', b.dataset.t === 'rom' ? d.rom : b.dataset.t === d.tail))
    const p = tools.querySelector<HTMLButtonElement>('.sd-push'); if (p) p.classList.toggle('ready', !!d.quote)
    sc?.load({ quote: !!d.quote, tail: d.tail, rom: d.rom }); marks()
  }
  // автоигрок ведёт к верному набору по одному шагу; у остальных плиток — data-w
  function marks() {
    stage.querySelectorAll('[data-go],[data-w]').forEach((x) => { x.removeAttribute('data-go'); x.removeAttribute('data-w') })
    if (busy) return
    const w = need(), q = (s: string) => stage.querySelector<HTMLElement>(s)
    quotes.querySelectorAll<HTMLElement>('.sd-tile').forEach((b, j) => { if (qsNow[j] !== w.quote) b.dataset.w = '1' })
    const g = d.quote !== w.quote ? quotes.querySelector<HTMLElement>(`[data-q="${qsNow.indexOf(w.quote!)}"]`) : w.dest && d.dest !== w.dest ? q('[data-t="dest"]') : d.rom !== w.rom ? q('[data-t="rom"]') : d.face !== w.face && cur.news?.faces && hasRom ? q('[data-t="flip"]') : d.tail !== w.tail ? q(`[data-t="${w.tail ?? d.tail}"]`) : q('[data-t="push"]')
    if (g) g.dataset.go = '1'
  }
  function take(q: string) { if (busy) return; unghost(); untip(); d.quote = d.quote === q ? null : q; kit.fx.drop(); kit.haptic('snap'); draw(); coach() }
  function tool(t: string) {
    if (busy) return
    unghost(); untip(); kit.haptic('snap'); kit.fx.pick()
    if (t === 'rom') d.rom = !d.rom
    else if (t === 'flip') d.face = (d.face + 1) % 3
    else if (t === 'dest') { d.dest = d.dest === 'nino' ? 'granny' : 'nino'; sc?.aim(d.dest === 'nino' ? 0 : 1) } else d.tail = d.tail === t ? null : (t as Tail)
    draw(); if (t === 'flip') { const f = strip.querySelector('.sd-flip'); f?.classList.add('turn') }
    coach()
  }
  // первый ход показан рукой: слова → прищепка (или რომ и переворот) → отправить
  function coach() {
    if (!hand) return
    later(() => {
      if (!alive || !hand || busy) return
      const g = stage.querySelector<HTMLElement>('[data-go]'); if (!g) return
      const t = g.dataset.t
      if (t === 'o') tip(g, `Прищепка ${kaB('-ო')}: это не я, это он сказал`, 'above'); else if (t === 'tko') tip(g, `${kaB('-თქო')}: мои слова понесёт кот`, 'above'); else if (t === 'metki') tip(g, `${kaB('-მეთქი')}: мои слова, я их уже говорил`, 'above')
      else if (t === 'rom') tip(g, `Рассказчику нужно ${kaB('რომ')} — «что»`, 'above'); else if (t === 'flip') tip(g, cur.to === 'parrot' ? 'Попугаю — слова как были, «я». Нажимай — слово переворачивается' : 'Своими словами: «я» становится «он». Нажимай — слово переворачивается', 'above'); else if (t === 'dest') tip(g, 'Кому? Нажми — имя сменится', 'above'); else if (t === 'push') tip(g, 'Готово — отправляй!', 'above')
      ghost(g)
    }, 260)
  }
  if (o.speed) kit.every(() => {
    if (!alive || busy || !sc) return
    prog = Math.min(1, prog + 0.1 / (o.speed! * slow)); sc.creep(prog * 0.92); if (fuse) fuse.style.transform = `scaleX(${1 - prog})`
    if (prog >= 1) void push()
  }, 100)

  async function push() {
    if (busy || !alive || !sc) return
    if (!d.quote && !o.speed) { tip(quotes, 'Корзинка пустая. Что передать?', 'above'); fade(1800); return }
    busy = true; untip(); unghost(); marks(); quotes.classList.add('off'); tools.classList.add('off')
    const res = judge(cur, d), gift = cur.news?.gift ?? 'khinkali', metki = cur.to === 'tail' && d.tail === 'metki'
    if (metki) { if (res === 'ok') kit.say(cur.full); await sc.shout(res === 'ok') } else { sc.load({ quote: true }); await sc.ride() }
    if (!alive) return
    if (res === 'ok') {
      kit.fx.ok(); kit.haptic('good'); open = true; if (o.hear) bubble()
      strip.innerHTML = `<div class="done"><b lang="ka">${kaOf(cur.full)}</b>${o.ru || o.to === 'cat' || o.tails === 3 ? `<small>${ruOf(cur.full)}</small>` : ''}</div>`
      if (!metki) kit.say(cur.full)
      score++; helped++; hand = false; if (clean) streak++; else streak = 0; count()
      if (!metki) await sc.ok(gift, cur.to === 'cat' ? 'cake' : ['khinkali', 'khach', 'tea', 'cake'][i % 4]); if (!alive) return
      if (streak && streak % 3 === 0) { melody(kit); sc.fly(); tip(arena, 'Три подряд! Над двором летит бельё', 'below'); fade(1600) }
      later(next, streak && streak % 3 === 0 ? 1700 : 900); return
    }
    clean = false; streak = 0; count(); kit.fx.bad(); kit.haptic('bad')
    const why = explain(cur, d)
    if (res === 'wrong' && cur.news) kit.say(cur.news.src === 'cat' ? 'notme' : cur.news.src === 'granny' ? 'notme_g' : 'notme_n')
    else if (res === 'bare' && cur.news) kit.say(cur.news.dir)
    tip(strip, why, 'above')
    if (!metki) await sc.oops(res as Oops, gift); if (!alive) return
    // отнимать нечего: набор остаётся, поправь одно
    if (res === 'empty') d.quote = null
    if (res === 'wrong' && cur.news) { kit.say(cur.news.dir); d.quote = null }
    if (res === 'knot') { d.rom = false; d.tail = null }
    if (res === 'cough') d.rom = false
    prog = 0; slow = 1.6; busy = false; quotes.classList.remove('off'); tools.classList.remove('off'); draw(); fade(1800)
  }
  function next() {
    if (!alive) return
    untip(); quotes.classList.remove('off'); tools.classList.remove('off'); i++
    if (i < list.length) return round()
    busy = true; marks(); quotes.hidden = true; tools.innerHTML = ''; bub.hidden = true; head.classList.add('fin'); arena.querySelector('.sd-fuse')?.remove()
    strip.innerHTML = `<div class="done"><b>Доставлено ${score} ${plural(score, 'новость', 'новости', 'новостей')}. Корзинка полная</b></div>`
    sc!.fly(); kit.fx.level(); if (!o.lbl) kit.confetti(); later(() => alive && done(), 1300)
  }
  try { (window as any).__gossip = { state: () => ({ i, busy, to: cur.to, need: need(), draft: { ...d }, sent: score, dir: dirOf() }), judge: () => judge(cur, d) } } catch { /* тест без окна */ }
  import('./scene').then(({ makeGossipScene }) => {
    if (!alive) return
    sc = makeGossipScene(arena, { lesson: kit.lessonNo() + 1, reduced: kit.reduced(), tone: (f, dur, t, g, s) => kit.tone(f, dur, t as OscillatorType, g, s) })
    round()
  })
}

// Имена — для экзамена и соседей (recall.use('say-told.<имя>')): не переименовывать.
export const MECHANICS: ModuleMechanics = { phoneLevel, gossipLevel }

/** Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики. */
export const RECALL: Record<string, (kit: Kit) => Part> = {
  phone: (kit) => Object.assign((s: HTMLElement, lbl: Lbl, d: () => void) => phoneLevel(kit)(s, { rounds: 1, chain: 3, listens: 3, lbl }, d), { mech: 'phoneLevel' }),
  gossip: (kit) => Object.assign((s: HTMLElement, lbl: Lbl, d: () => void) => gossipLevel(kit)(s, { rounds: 1, to: 'both', lbl }, d), { mech: 'gossipLevel' }),
}
