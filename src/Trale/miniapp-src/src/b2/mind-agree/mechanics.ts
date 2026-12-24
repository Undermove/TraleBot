// Новые механики модуля «Согласен, но…» (план B2, step-3, разделы 1.2 и 1.3):
//   ropeLevel «Канат» — согласись с котом (канат провис, кот кланяется) и тут же дёрни словом «но»: кот летит в лужу.
//   coolLevel «Остуди чайник» — крути ручку, фраза Бомборы меняется на ходу; резко — крышка в небо, приторно — стол гнётся.
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно, она берёт из kit, поэтому её
// запускают и другие модули (recall.use('mind-agree.<имя>', opts)). Файл не импортирует engine.ts. Холст — scene.ts, лениво.
// Понять, что сказано, нельзя обойти: плитки перемешаны, на делениях ручки нет ни цвета, ни подсказки, верным бывает
// и мягкое, и похвала — решает картинка у гостя.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'
import { ASKS, DATA, FLIP, SOFTEN, TOPICS, TWISTS } from './data'
import type { CoolAsk, RopeTopic } from './data'
import type { KettleScene, RopeScene, WrongKind } from './scene'
import './mind-agree.css'

const phrase = (k: string) => DATA.WORDS[k] ?? DATA.PHRASES[k]
const kaOf = (k: string) => phrase(k).ka
const ruOf = (k: string) => String(phrase(k).ru).replace(/ \(.*\)$/, '')
const kaB = (s: string) => `<b lang="ka">${s}</b>`
const ARROW = (dir: 'l' | 'r') => `<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="${dir === 'l' ? 'M20 12H5M11 5l-7 7 7 7' : 'M4 12h15M13 5l7 7-7 7'}" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const melody = (kit: Kit) => [523, 659, 784, 1047].forEach((f, i) => kit.later(() => kit.tone(f, 0.14, 'triangle', 0.05), i * 110))
/** Долгое нажатие на фразу — перевод. Возвращает true, если перевод показан (тогда нажатие ходом не считается). */
function holdRu(kit: Kit, el: HTMLElement, ru: () => string) {
  let on = false, held = false
  const start = () => { on = true; held = false; kit.later(() => { if (on && el.isConnected) { held = true; kit.haptic('tap'); kit.tip(el, ru(), 'above'); kit.later(() => kit.untip(), 1800) } }, 480) }
  el.addEventListener('pointerdown', start)
  for (const e of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(e, () => { on = false })
  return { moved: () => { on = false }, used: () => { const h = held; held = false; return h } }
}
/** Номера из колоды без повторов подряд. */
function many<T>(kit: Kit, pool: T[], n: number): T[] {
  const d = kit.deck(pool), out: T[] = []
  for (let i = 0; i < n; i++) { let x = d(); if (out.length && x === out[out.length - 1] && pool.length > 1) x = d(); out.push(x) }
  return out
}

/* ═════════ «Канат» ═════════ */
export interface RopeOpts {
  rounds: number
  /** one — первые шаги: уступка и «но», которое рвётся вперёд; pair — по три плитки; ear — мнение кота только на слух,
   *  кот потихоньку тянет сам; double — у кота помощник, нужны два «но» подряд. */
  mode: 'one' | 'pair' | 'ear' | 'double'
  /** Темы (id из TOPICS; 'flip' — «наоборот»). */
  pool?: string[]
  /** Один раунд — поворот: кот говорит то, с чем не поспоришь; согласись — и оба бросят канат. */
  twist?: boolean
  /** Конец ничьей: оба подвигают стол. */
  draw?: boolean
  hint?: boolean
  lbl?: Lbl
}
export interface RopeRound { t: RopeTopic; twist?: (typeof TWISTS)[number]; mode: RopeOpts['mode'] }
export function ropeRounds(kit: Pick<Kit, 'deck' | 'shuffle'>, o: RopeOpts): RopeRound[] {
  let pool = o.pool ? [...TOPICS, FLIP].filter((t) => o.pool!.includes(t.id)) : TOPICS
  if (o.mode === 'double') { const two = pool.filter((t) => t.buts.length > 1); pool = two.length > 1 ? two : TOPICS.filter((t) => t.buts.length > 1) }
  const list: RopeRound[] = many(kit as Kit, pool, o.rounds).map((t) => ({ t, mode: o.mode }))
  if (o.twist && list.length > 1) { const at = 1 + Math.floor(Math.random() * (list.length - 1)); list[at] = { ...list[at], twist: kit.shuffle(TWISTS)[0] } }
  return list
}
export type RopeKind = 'ok' | WrongKind
export interface RopeTile { k: string; kind: RopeKind; side: 'give' | 'pull' }
/** Плитки первого хода (уступить) и второго (дёрнуть). */
export function giveTiles(r: RopeRound, o: Pick<RopeOpts, 'mode' | 'twist' | 'hint'>, pick: <T>(a: T[]) => T): RopeTile[] {
  if (r.twist) return [{ k: r.twist.yes, kind: 'ok', side: 'give' }, ...r.twist.off.slice(0, o.mode === 'one' ? 1 : 2).map((k) => ({ k, kind: 'off' as const, side: 'give' as const }))]
  const out: RopeTile[] = [{ k: pick(r.t.gives), kind: 'ok', side: 'give' }]
  if (o.twist) out.push({ k: 'srul_getankhmebi', kind: 'hug', side: 'give' })
  // «поспешил с „но“» видно по стрелке, поэтому в простом режиме оно только при знакомстве; дальше выбирать надо по смыслу
  else if (o.mode !== 'one' || o.hint) out.push({ k: r.t.buts[0], kind: 'early', side: 'pull' })
  if (o.mode !== 'one' || (!o.twist && !o.hint)) out.push({ k: pick(r.t.offGives), kind: 'off', side: 'give' })
  return out
}
export function pullTiles(r: RopeRound, pick: <T>(a: T[]) => T): RopeTile[] {
  const n = r.mode === 'double' ? 2 : 1
  const rights = r.t.buts.length > n ? [pick(r.t.buts)] : r.t.buts.slice(0, n)
  const out: RopeTile[] = rights.map((k) => ({ k, kind: 'ok', side: 'pull' }))
  if (r.mode !== 'one' && r.t.hug) out.push({ k: r.t.hug, kind: 'hug', side: 'pull' })
  const off = [...r.t.offButs]
  while (out.length < (r.mode === 'one' ? 2 : 3) && off.length) { const k = pick(off); off.splice(off.indexOf(k), 1); out.push({ k, kind: 'off', side: 'pull' }) }
  return out
}

/** Подсказка гаснет сама — но только своя: таймер от прошлой ошибки не гасит объяснение новой. */
function tips(kit: Kit) {
  let n = 0
  const tip: Kit['tip'] = (...a) => { n++; return kit.tip(...a) }
  return { tip, fade: (ms: number) => { const my = n; kit.later(() => { if (my === n) kit.untip() }, ms) } }
}

const ropeLevel = (kit: Kit) => (stage: HTMLElement, o: RopeOpts, done: () => void) => {
  const { $, later, untip, ghost, unghost } = kit
  const { tip, fade } = tips(kit)
  let alive = true, sc: RopeScene | null = null
  kit.onReset(() => { alive = false; sc?.destroy() })
  const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]
  const list = ropeRounds(kit, o)
  kit.fill(stage); stage.classList.add('ma-rope-stage')
  const head = $(`<div class="round ma-head"></div>`)
  const arena = $(`<div class="ma-arena"><button class="ma-bub l" type="button"></button><i class="ma-spot cat"></i><i class="ma-spot bom"></i><div class="ma-far" hidden></div></div>`)
  const strip = $(`<div class="ma-line" aria-live="polite"></div>`)
  const tray = $(`<div class="ma-tray"></div>`)
  stage.replaceChildren(head, arena, strip, tray)
  const bub = arena.querySelector<HTMLElement>('.ma-bub')!, far = arena.querySelector<HTMLElement>('.ma-far')!
  const spot = (n: string) => arena.querySelector<HTMLElement>(`.ma-spot.${n}`)!
  let i = 0, score = 0, streak = 0, best = 0, busy = true, clean = true, hand = !!o.hint, creeping = 0, slackAt = 0, helped = 0
  let phase: 'give' | 'pull' = 'give', left: RopeTile[] = [], cur = list[0], nBut = 0
  const showRu = () => !!o.hint && helped < 2
  const hearing = () => cur.mode === 'ear'
  const count = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Бултых: <b>${score}</b> из ${list.length}${best ? ` · рекорд ${best} м` : ''}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  count()

  const claim = () => cur.twist?.claim ?? cur.t.claim
  function bubble(open: boolean) {
    const k = claim()
    bub.classList.toggle('hear', !open)
    bub.innerHTML = open ? `<span class="pic">${kit.IC(cur.twist?.pic ?? cur.t.pic)}</span><span class="tx"><b lang="ka">${kaOf(k)}</b>${showRu() || (hearing() && open) ? `<small>${ruOf(k)}</small>` : ''}</span>` : `<span class="ma-ear">${kit.EAR}</span><span class="tx"><small>Послушай кота. Нажми — повторит</small></span>`
    bub.classList.remove('in'); void bub.offsetWidth; bub.classList.add('in')
  }
  const hb = holdRu(kit, bub, () => (hearing() && phase === 'give' && !busy ? 'Сначала послушай' : ruOf(claim())))
  bub.onclick = () => { if (!hb.used()) kit.say(claim()) }

  function round() {
    if (!alive) return
    untip(); unghost(); cur = list[i]; phase = 'give'; clean = true; nBut = 0; creeping = 0; far.hidden = true
    sc!.round({ helper: cur.mode === 'double' ? 1 + (i % 2) : 0, ear: hearing() }); sc!.gear(streak >= 3)
    strip.innerHTML = `<span class="ma-half give"></span><span class="ma-half but"></span>`
    bubble(!hearing())
    kit.say(claim())
    deal(kit.shuffle(giveTiles(cur, { mode: cur.mode, twist: o.twist, hint: o.hint }, pick)))
    busy = false
    if (hand) later(() => { const b = tray.querySelector<HTMLElement>('[data-go]'); if (alive && b && phase === 'give') { ghost(b, spot('cat')); tip(tray, 'Сначала согласись: тяни плитку к коту', 'above') } }, 700)
  }
  // пока слушаешь, кот потихоньку тянет сам (отнять ничего не может — только пугает)
  kit.every(() => { if (!alive || !sc || busy || !hearing() || phase !== 'give') return; creeping = Math.min(1, creeping + 0.02); sc.creep(creeping) }, 220)

  function deal(tiles: RopeTile[]) {
    left = tiles; stage.dataset.phase = phase
    tray.innerHTML = tiles.map((t, j) => `<button type="button" class="ma-tile ${t.side}" data-i="${j}" data-kind="${t.kind}" ${t.kind === 'ok' ? 'data-go="1"' : 'data-w="1"'}>${t.side === 'give' ? ARROW('l') : ''}<span><b lang="ka">${kaOf(t.k)}${t.side === 'give' && !cur.twist && t.kind !== 'hug' ? ',' : ''}</b>${showRu() ? `<small>${ruOf(t.k)}</small>` : ''}</span>${t.side === 'pull' ? ARROW('r') : ''}</button>`).join('')
    tray.querySelectorAll<HTMLElement>('.ma-tile').forEach((b, j) => grab(b, tiles[j]))
  }
  // Плитку тянут: уступку — к коту (влево или вверх), «но» — на себя (вправо или вниз), канат натягивается за пальцем.
  // Просто нажать тоже можно.
  function grab(b: HTMLElement, t: RopeTile) {
    let id = -1, x0 = 0, y0 = 0, dragged = false
    const h = holdRu(kit, b, () => ruOf(t.k))
    const pow = (e: PointerEvent) => (t.side === 'pull' ? Math.max(e.clientX - x0, e.clientY - y0) : Math.max(x0 - e.clientX, y0 - e.clientY))
    b.addEventListener('pointerdown', (e) => { if (busy) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; dragged = false; try { b.setPointerCapture(id) } catch { /* синтетическое касание */ } b.classList.add('lift'); unghost() })
    b.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return
      const dx = e.clientX - x0, dy = e.clientY - y0
      if (Math.hypot(dx, dy) > 8) { if (!dragged) kit.fx.pick(); dragged = true; h.moved() }
      if (!dragged) return
      b.style.transform = `translate(${dx}px, ${dy}px) scale(1.04)`
      if (t.side === 'pull') { const k = Math.max(0, Math.min(1, pow(e) / 130)); sc?.tug(k); if (k > 0.2) kit.selection() }
    })
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1; b.classList.remove('lift')
      if (!dragged) return
      const p = pow(e); b.style.transform = ''
      if (e.type === 'pointerup' && p > 38 && !busy) act(t, b); else sc?.tug(0)
    }
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end)
    b.addEventListener('click', () => { if (dragged) { dragged = false; return } if (h.used() || busy) return; act(t, b) })
  }
  const half = (which: 'give' | 'but', k: string) => { const el = strip.querySelector<HTMLElement>(`.ma-half.${which}`)!; el.insertAdjacentHTML('beforeend', `<b lang="ka">${kaOf(k)}${which === 'give' && !cur.twist ? ',' : ''}</b> `); el.classList.add('on') }

  async function act(t: RopeTile, b: HTMLElement) {
    if (busy || !alive || !sc) return
    busy = true; untip(); unghost()
    if (t.kind !== 'ok') return miss(t, b)
    b.classList.add('used'); b.removeAttribute('data-go'); kit.haptic('snap'); kit.say(t.k)
    if (cur.twist) return peace(t)
    if (phase === 'give') {
      half('give', t.k); if (hearing()) bubble(true)
      if (cur.t.id === 'flip') await sc.spin()
      await sc.slack(); if (!alive) return
      phase = 'pull'; slackAt = performance.now(); deal(kit.shuffle(pullTiles(cur, pick))); busy = false
      if (hand) later(() => { const g = tray.querySelector<HTMLElement>('[data-go]'); if (alive && g && phase === 'pull') { ghost(g, spot('bom')); tip(tray, `Кот кланяется — дёргай словом ${kaB('მაგრამ')}!`, 'above') } }, 350)
      return
    }
    half('but', t.k); nBut++
    const last = !left.some((x) => x.kind === 'ok' && x !== t && !tray.querySelector(`[data-i="${left.indexOf(x)}"]`)?.classList.contains('used'))
    if (!last) { await sc.yank(0.4, false); if (!alive) return; kit.fx.ok(); tip(arena, 'Помощник держит! Ещё одно «но»', 'below'); fade(1500); busy = false; return }
    const fast = Math.max(0, 1 - (performance.now() - slackAt) / 7000), power = clean ? 0.25 + fast * 0.75 : 0.15
    tray.classList.add('off')
    await sc.yank(power, true); if (!alive) return
    const m = 2 + Math.round(power * 7); score++; helped++; hand = false
    if (clean) streak++; else streak = 0
    far.textContent = `Полёт ${m} м${m > best && best ? ' — рекорд!' : ''}`; far.hidden = false; best = Math.max(best, m); count(); kit.fx.ok(); kit.haptic('good')
    if (streak && streak % 3 === 0) { melody(kit); sc.gear(true); tip(arena, 'Три подряд! Кот надел ласты и маску', 'below') }
    next(1300)
  }
  async function peace(t: RopeTile) {
    if (hearing()) bubble(true)
    strip.innerHTML = `<span class="ma-half give on"><b lang="ka">${kaOf(t.k)}</b></span>`; tray.classList.add('off')
    await sc!.peace(); if (!alive) return
    score++; helped++; streak++; count(); kit.fx.ok(); tip(arena, 'Спорить не о чем! Кот сел в лужу сам', 'below'); next(1500)
  }
  async function miss(t: RopeTile, b: HTMLElement) {
    clean = false; streak = 0; count(); kit.fx.bad(); kit.haptic('bad'); kit.say(t.k); b.classList.add('no')
    await sc!.wrong(t.kind as WrongKind); if (!alive) return
    b.classList.remove('no')
    const ru = `«${ruOf(t.k)}»`
    const why = cur.twist ? `${ru} — а кот сказал: «${ruOf(claim())}». С этим ты согласен?` : cur.t.why?.[t.k]
      ?? (t.kind === 'early' ? 'Кот упёрся! Сначала уступи, потом дёргай' : t.kind === 'hug' ? (t.side === 'give' ? 'Согласился совсем — и канат у кота. Уступи, но не до конца' : `${ru} — ты за кота! Он и рад`) : `${ru} — это о другом. ${hearing() && phase === 'give' ? 'Послушай ещё раз' : `Кот говорит: «${ruOf(claim())}»`}`)
    tip(tray, why, 'above'); fade(3200)
    if (phase === 'pull') { void sc!.slack(); slackAt = performance.now() } else creeping = 0
    busy = false
  }
  function next(ms: number) {
    later(async () => {
      if (!alive) return
      untip(); tray.classList.remove('off'); i++
      if (i < list.length) return round()
      tray.innerHTML = ''; strip.innerHTML = ''; bub.hidden = true; far.hidden = true; head.classList.add('fin'); delete stage.dataset.phase
      if (o.draw) { strip.innerHTML = `<div class="ma-fin">Ничья! Тянем вместе — стол</div>`; kit.say('shevtankhmdit'); await sc!.table() }
      else strip.innerHTML = `<div class="ma-fin">Кот в луже ${score} ${score % 10 === 1 && score !== 11 ? 'раз' : score > 1 && score < 5 ? 'раза' : 'раз'}. Лучший полёт — ${best} м</div>`
      if (!alive) return
      sc!.bulb(); kit.fx.level(); if (!o.lbl) kit.confetti(); later(() => alive && done(), 1200)
    }, ms)
  }
  try { (window as any).__rope = { give: (n: number) => tray.querySelectorAll<HTMLElement>('.ma-tile')[n]?.click(), pull: (n: number) => tray.querySelectorAll<HTMLElement>('.ma-tile')[n]?.click(), state: () => ({ i, phase, score, streak, best, topic: cur.t.id, twist: !!cur.twist }) } } catch { /* тест без окна */ }
  import('./scene').then(({ makeRopeScene }) => {
    if (!alive) return
    sc = makeRopeScene(arena, { lesson: kit.lessonNo() + 1, reduced: kit.reduced(), tone: (f, d, t, g, s) => kit.tone(f, d, t as OscillatorType, g, s), wait: (ms) => kit.wait(ms) })
    round()
  })
}

/* ═════════ «Остуди чайник» ═════════ */
export interface CoolOpts {
  rounds: number
  /** two — два деления; three — три; join — начало крутишь, конец выбираешь; party — гости подряд, пар поднимается. */
  mode: 'two' | 'three' | 'join' | 'party'
  /** Случаи (id из ASKS). */
  pool?: string[]
  /** Поворот «смягчи чужое»: резкое говорит гость, а ты переводишь соседу мягко. */
  soften?: boolean
  hint?: boolean
  lbl?: Lbl
}
type Outcome = 'ok' | 'hot' | 'sweet' | 'soft' | 'other'
export interface CoolStop { k: string; out: Outcome }
export interface CoolRound { who: string; line: string; pic?: string; ask?: CoolAsk; stops: CoolStop[] }
export function coolRounds(kit: Pick<Kit, 'deck' | 'shuffle'>, o: CoolOpts): CoolRound[] {
  if (o.soften) return many(kit as Kit, SOFTEN, o.rounds).map((s) => ({ who: s.who, line: s.hot, stops: kit.shuffle<CoolStop>([{ k: s.soft, out: 'ok' }, ...s.off.map((k) => ({ k, out: 'other' as const }))]) }))
  const pool = ASKS.filter((a) => (!o.pool || o.pool.includes(a.id)) && (o.mode !== 'join' || a.join))
  // в наборе из трёх и больше хотя бы раз к месту похвала — «всегда бери середину» не выигрывает
  const sweet = pool.filter((a) => a.right === 'sweet'), soft = pool.filter((a) => a.right === 'soft')
  const nS = o.mode === 'join' || !sweet.length ? 0 : !soft.length ? o.rounds : Math.max(1, Math.round(o.rounds / 3))
  let asks = kit.shuffle([...many(kit as Kit, sweet, nS), ...many(kit as Kit, soft, o.rounds - nS)])
  for (let g = 0; g < 6 && asks.some((a, j) => j && a === asks[j - 1]); g++) asks = kit.shuffle(asks)
  return asks.map((a) => {
    const right: CoolStop = { k: a.join && o.mode === 'join' ? a.join.begin : a[a.right], out: 'ok' }
    const other: CoolStop = a.right === 'soft' ? { k: a.sweet, out: 'sweet' } : { k: a.soft, out: 'soft' }
    const hot: CoolStop = { k: a.hot, out: 'hot' }
    // два деления: резкое и к месту — или, через раз, неуместно-вежливое и к месту
    return { who: a.who, line: a.line, pic: a.pic, ask: a, stops: kit.shuffle(o.mode === 'two' ? [right, Math.random() < 0.6 ? hot : other] : [right, hot, other]) }
  })
}
const HOT_WHY = ['Крышка улетела в небо! Правда та же, но скажи мягче', 'Гости под столом. Помягче!', 'Чайник вскипел. Скажи то же самое спокойно']

const coolLevel = (kit: Kit) => (stage: HTMLElement, o: CoolOpts, done: () => void) => {
  const { $, later, untip, ghost, unghost } = kit
  const { tip, fade } = tips(kit)
  let alive = true, sc: KettleScene | null = null
  kit.onReset(() => { alive = false; sc?.destroy() })
  const list = coolRounds(kit, o), party = o.mode === 'party'
  kit.fill(stage); stage.classList.add('ma-cool-stage')
  const head = $(`<div class="round ma-head"></div>`)
  const arena = $(`<div class="ma-arena"><button class="ma-bub l" type="button"></button>${party ? '<div class="ma-steam" aria-hidden="true"><i></i></div>' : ''}</div>`)
  const say = $(`<button type="button" class="ma-say"><span class="tx"></span></button>`)
  const field = $(`<div class="ma-field"></div>`)
  stage.replaceChildren(head, arena, say, field)
  const bub = arena.querySelector<HTMLElement>('.ma-bub')!, steamBar = arena.querySelector<HTMLElement>('.ma-steam i')
  let i = 0, score = 0, streak = 0, busy = true, clean = true, at = -1, cur = list[0], helped = 0, hand = !!o.hint, hotN = 0, left = 1, begun = false
  const showRu = () => !!o.hint && helped < 2
  const count = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}${o.soften ? 'Смягчил' : 'Гости довольны'}: <b>${score}</b> из ${list.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  count()
  const hb = holdRu(kit, bub, () => ruOf(cur.line)), hs = holdRu(kit, say, () => (at < 0 ? 'Поверни ручку' : ruOf(cur.stops[at].k)))
  bub.onclick = () => { if (!hb.used()) kit.say(cur.line) }
  say.onclick = () => { if (!hs.used() && at >= 0 && !busy) kit.say(cur.stops[at].k) }

  const setSay = (html: string, cls = '') => { say.className = 'ma-say ' + cls; say.querySelector('.tx')!.innerHTML = html }
  function round() {
    if (!alive) return
    untip(); unghost(); cur = list[i]; at = -1; clean = true; begun = false; left = 1
    sc!.guest(cur.who, { rude: !!o.soften })
    bub.classList.toggle('rude', !!o.soften)
    bub.innerHTML = `${cur.pic ? `<span class="pic">${kit.IC(cur.pic)}</span>` : ''}<span class="tx"><b lang="ka">${kaOf(cur.line)}</b>${showRu() ? `<small>${ruOf(cur.line)}</small>` : o.soften ? '<small>Скажи это же, но мягко</small>' : ''}</span>`
    bub.classList.remove('in'); void bub.offsetWidth; bub.classList.add('in')
    kit.say(cur.line); setSay('<i>…</i>', 'empty'); knob(); busy = false
    if (hand) later(() => { const s = field.querySelectorAll<HTMLElement>('.ma-stop'); if (alive && at < 0 && s.length) { ghost(s[0], s[s.length - 1]); tip(field, 'Крути ручку — слова Бомборы меняются', 'above') } }, 800)
  }
  /* ── ручка плиты ── */
  function knob() {
    const n = cur.stops.length, angs = n === 2 ? [-48, 48] : [-68, 0, 68]
    field.innerHTML = `<div class="ma-knob" data-n="${n}"><svg class="ma-ring" viewBox="0 0 220 132" aria-hidden="true"><path d="M30 118 A84 84 0 1 1 190 118" fill="none" stroke="#2A1F18" stroke-width="27" stroke-linecap="round"/><path d="M30 118 A84 84 0 1 1 190 118" fill="none" stroke="#F3E2BE" stroke-width="22" stroke-linecap="round"/></svg>
      ${angs.map((a, j) => { const r = (a * Math.PI) / 180; return `<button type="button" class="ma-stop" data-stop="${j}" aria-label="Деление ${j + 1}" ${cur.stops[j].out === 'ok' ? 'data-go="1"' : 'data-w="1"'} style="left:${110 + Math.sin(r) * 82}px;top:${96 - Math.cos(r) * 80}px"></button>` }).join('')}
      <i class="ma-ptr" hidden></i><button type="button" class="ma-go" disabled><span>Сказать</span></button></div>`
    const el = field.querySelector<HTMLElement>('.ma-knob')!
    const turn = (j: number) => {
      if (busy || j === at || !cur.stops[j]) return
      at = j; untip(); unghost(); kit.fx.tick(); kit.selection(); sc?.tick()
      const p = el.querySelector<HTMLElement>('.ma-ptr')!; p.hidden = false; p.style.transform = `rotate(${angs[j]}deg)`
      el.querySelectorAll('.ma-stop').forEach((s, q) => s.classList.toggle('on', q === j))
      const k = cur.stops[j].k, open = o.mode === 'join' && cur.stops[j].out === 'ok'
      setSay(`<b lang="ka">${kaOf(k)}${open ? ', …' : ''}</b>${showRu() ? `<small>${ruOf(k)}</small>` : ''}`, 'pop')
      const go = el.querySelector<HTMLButtonElement>('.ma-go')!; go.disabled = false
      const good = cur.stops[j].out === 'ok'
      el.querySelectorAll('[data-go]').forEach((e) => e.removeAttribute('data-go'))
      if (good) go.dataset.go = '1'; else el.querySelector<HTMLElement>(`[data-stop="${cur.stops.findIndex((s) => s.out === 'ok')}"]`)!.dataset.go = '1'
      if (hand) tip(say, 'Прочитай и реши: так сказать? Тогда жми «Сказать»', 'below')
    }
    // палец ведёт по дуге: ручка прилипает к ближайшему делению
    const near = (e: PointerEvent) => { const r = el.getBoundingClientRect(), k = r.width / 220, dx = (e.clientX - r.left) / k - 110, dy = 96 - (e.clientY - r.top) / k; if (Math.hypot(dx, dy) < 40) return -1; const a = (Math.atan2(dx, dy) * 180) / Math.PI; return angs.reduce((b, v, j) => (Math.abs(v - a) < Math.abs(angs[b] - a) ? j : b), 0) }
    let id = -1
    el.addEventListener('pointerdown', (e) => { if ((e.target as Element).closest('.ma-go')) return; id = e.pointerId; const j = near(e); if (j >= 0) turn(j) })
    el.addEventListener('pointermove', (e) => { if (e.pointerId === id) { const j = near(e); if (j >= 0) turn(j) } })
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, () => { id = -1 })
    el.querySelectorAll<HTMLElement>('.ma-stop').forEach((s, j) => { s.onclick = () => turn(j) })
    el.querySelector<HTMLElement>('.ma-go')!.onclick = () => { if (at >= 0) speak() }
  }
  /** Ручка сама возвращается в середину: ход можно повторить. */
  const rewind = () => { at = -1; setSay('<i>…</i>', 'empty'); knob(); busy = false; left = 1 }

  async function speak() {
    if (busy || !sc) return
    const s = cur.stops[at], a = cur.ask; busy = true; untip(); kit.say(s.k)
    if (s.out === 'ok') { if (o.mode === 'join' && a?.join) { begun = true; ends(a); return } return good(s.k) }
    fail()
    if (s.out === 'hot') { await sc.boil(); if (alive) why(`«${ruOf(s.k)}»: ${HOT_WHY[hotN++ % HOT_WHY.length].toLowerCase().replace(/([.!?] )(.)/g, (_, a, b) => a + b.toUpperCase())}`) }
    else if (s.out === 'sweet') { await sc.flood(kit.IC(a!.flood)); if (alive) why(a!.sweetWhy) }
    else if (s.out === 'soft') { await sc.chill(); if (alive) why(a!.softWhy!) }
    else { await sc.huh(); if (alive) why(`«${ruOf(s.k)}» — вежливо, но о другом. Гость сказал: «${ruOf(cur.line)}»`) }
    if (alive) rewind()
  }
  const fail = () => { clean = false; streak = 0; count(); kit.fx.bad(); kit.haptic('bad') }
  const why = (t: string) => { tip(field, t, 'above'); fade(3400) }

  /* ── фраза из двух частей: начало сказано, выбери конец ── */
  function ends(a: CoolAsk) {
    const j = a.join!, begin = kaOf(j.begin)
    setSay(`<b lang="ka">${begin}, <u>…</u></b>`, 'pop')
    field.innerHTML = `<div class="ma-ends">${kit.shuffle([j.end, ...j.ends]).map((k) => `<button type="button" class="ma-tile end" data-k="${k}" ${k === j.end ? 'data-go="1"' : 'data-w="1"'}><span><b lang="ka">${kaOf(k)}</b></span></button>`).join('')}</div>`
    busy = false
    field.querySelectorAll<HTMLElement>('.ma-tile').forEach((b) => {
      const k = b.dataset.k!, h = holdRu(kit, b, () => ruOf(k))
      b.onclick = async () => {
        if (h.used() || busy) return
        busy = true; untip(); kit.haptic('snap')
        if (k === j.end) { setSay(`<b lang="ka">${begin}, ${kaOf(k)}</b>`, 'pop'); return good(a.soft) }
        fail(); setSay(`<b lang="ka">${begin}, ${kaOf(k)}</b>`, 'odd'); kit.say(k); b.classList.add('no')
        await sc!.huh(); if (!alive) return
        b.classList.remove('no'); setSay(`<b lang="ka">${begin}, <u>…</u></b>`, 'pop'); why(`«${ruOf(j.begin)}, ${ruOf(k)}» — гость не понял. Посмотри на картинку`); busy = false; left = 1
      }
    })
  }
  async function good(k: string) {
    kit.say(k); field.querySelector('.ma-knob, .ma-ends')?.classList.add('off'); say.classList.add('good'); kit.haptic('good')
    await sc!.purr(clean); if (!alive) return
    score++; helped++; if (helped > 0) hand = false; if (clean) streak++; else streak = 0; count(); kit.fx.ok()
    if (streak && streak % 3 === 0) { tip(arena, 'Три подряд! Чайный джаз', 'below'); await sc!.jazz(); if (!alive) return; untip() }
    later(() => {
      if (!alive) return
      i++
      if (i < list.length) return round()
      head.classList.add('fin'); bub.hidden = true; setSay(`<span class="ma-fin">${o.soften ? 'Все поняли друг друга' : 'Чайник мурлычет, гости довольны'}</span>`, 'end'); field.innerHTML = ''
      sc!.bulb(); kit.fx.level(); if (!o.lbl) kit.confetti(); void sc!.jazz(); later(() => alive && done(), 1500)
    }, 500)
  }
  // вечер за столом: пар поднимается к черте; дошёл — свисток, и начинаем сначала (ничего не теряется)
  if (party) kit.every(async () => {
    if (!alive || !sc || busy || begun) return
    left = Math.max(0, left - 1 / 120); sc.steam(1 - left); if (steamBar) steamBar.style.transform = `scaleY(${1 - left})`; arena.classList.toggle('late', left < 0.3)
    if (left > 0) return
    busy = true; fail(); await sc.boil(); if (!alive) return
    why('Чайник засвистел! Гость ждёт — отвечай смелее'); rewind(); kit.say(cur.line)
  }, 150)
  try { (window as any).__cool = { turn: (n: number) => field.querySelector<HTMLElement>(`[data-stop="${n}"]`)?.click(), say: () => field.querySelector<HTMLElement>('.ma-go')?.click(), state: () => ({ i, at, score, streak, line: cur.line, stops: cur.stops }) } } catch { /* тест без окна */ }
  import('./scene').then(({ makeKettleScene }) => {
    if (!alive) return
    sc = makeKettleScene(arena, { lesson: kit.lessonNo() + 1, reduced: kit.reduced(), tone: (f, d, t, g, s) => kit.tone(f, d, t as OscillatorType, g, s), wait: (ms) => kit.wait(ms) })
    round()
  })
}

export const MECHANICS: ModuleMechanics = { ropeLevel, coolLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
const part = (mech: string, run: (stage: HTMLElement, lbl: Lbl, done: () => void) => void): Part => Object.assign(run, { mech })
export const RECALL: Record<string, (kit: Kit) => Part> = {
  rope: (kit) => part('ropeLevel', (stage, lbl, done) => ropeLevel(kit)(stage, { rounds: 1, mode: 'pair', lbl }, done)),
  cool: (kit) => part('coolLevel', (stage, lbl, done) => coolLevel(kit)(stage, { rounds: 1, mode: 'three', lbl }, done)),
}
