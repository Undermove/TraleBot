// Новые механики модуля «И тут вдруг» (план B1, раздел 6.2): stretchLevel «Лента времени» и comicLevel «Комикс».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки),
// она берёт из kit — так её смогут запустить и другие модули (recall.use('before-suddenly.<имя>', opts)), и слова
// с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
// Сцена комикса (scene.ts) грузится отдельным куском, когда «Комикс» открывается.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'
import { catBody } from '../../lessonkit/puppets'
import { kbd } from '../../lessonkit/keyboard'
import type { Kind } from './data'
import './before-suddenly.css'

const ka = (s: string) => `<b lang="ka">${s}</b>`
const kindOf = (kit: Kit, k: string): Kind | undefined => kit.W(k).kind as Kind | undefined

/* ═════════ звуки кадров: дождь, звонок, стук, падение… (короткие, синтезом — без файлов) ═════════ */
type Sfx = 'rain' | 'ring' | 'knock' | 'fall' | 'run' | 'chime' | 'hum' | 'page' | 'steps' | 'clink' | 'jingle' | 'meow' | 'snore' | 'pop'
const SFX_OF: Record<string, Sfx> = {
  rain: 'rain', phone: 'ring', knock: 'knock', apple: 'fall', run: 'run', snow: 'chime', cold: 'chime', dark: 'hum', light: 'hum',
  read: 'page', letter: 'page', street: 'steps', came: 'steps', tea: 'clink', cafe: 'clink', keylost: 'jingle', keyfound: 'jingle',
  catcheese: 'meow', sleep: 'snore', tv: 'hum', cook: 'clink', eat: 'clink', sun: 'chime', laugh: 'pop', what: 'pop', saw: 'pop', bus: 'hum',
}
export function sfx(kit: Kit, s: Sfx) {
  const T = (f: number, d: number, ty: OscillatorType = 'sine', g = 0.05, sl?: number) => kit.tone(f, d, ty, g, sl)
  const at = (ms: number, fn: () => void) => kit.later(fn, ms)
  switch (s) {
    case 'rain': for (let i = 0; i < 16; i++) at(i * 22, () => T(2600 + Math.random() * 3400, 0.018, 'sine', 0.025)); break
    case 'ring': for (let i = 0; i < 6; i++) at(i * 70, () => T(i % 2 ? 1580 : 1320, 0.06, 'square', 0.025)); break
    case 'knock': [0, 170, 340].forEach((d) => at(d, () => T(150, 0.08, 'triangle', 0.22, 90))); break
    case 'fall': T(900, 0.22, 'sine', 0.05, 260); at(230, () => T(120, 0.09, 'triangle', 0.24, 70)); break
    case 'run': [0, 70, 140, 210, 280].forEach((d, i) => at(d, () => T(i % 2 ? 260 : 220, 0.03, 'square', 0.03))); break
    case 'chime': T(2093, 0.18, 'sine', 0.04); at(90, () => T(2637, 0.22, 'sine', 0.035)); break
    case 'hum': T(110, 0.35, 'sine', 0.06, 90); break
    case 'page': for (let i = 0; i < 6; i++) at(i * 18, () => T(1800 + i * 300, 0.02, 'triangle', 0.02)); break
    case 'steps': [0, 160, 320].forEach((d) => at(d, () => T(180, 0.05, 'triangle', 0.12, 120))); break
    case 'clink': T(2400, 0.08, 'triangle', 0.04); at(70, () => T(3100, 0.12, 'sine', 0.03)); break
    case 'jingle': [0, 60, 120, 180].forEach((d, i) => at(d, () => T(2800 + i * 260, 0.05, 'triangle', 0.025))); break
    case 'meow': T(720, 0.28, 'sine', 0.05, 480); break
    case 'snore': T(140, 0.5, 'sawtooth', 0.025, 100); break
    default: kit.fx.ok()
  }
}

/* ═════════ «Лента времени» (stretchLevel): шло подолгу — тянем полосу, случилось разом — втыкаем булавку ═════════ */
export interface StretchOpts {
  rounds: number
  /** text — фраза на карточке, ear — только звук (текст открывается после хода). */
  mode?: 'text' | 'ear'
  /** На ленте уже лежит полоса («я читал»): булавку — внутрь неё («и тут позвонила»). */
  pin?: boolean
  /** После булавки собрать фразу с როცა из плиток. */
  join?: boolean
  lbl?: Lbl
  /** Перевод под фразой. */
  ru?: boolean
  /** Рука и подсказка на первом ходе (механика новая). */
  hint?: boolean
  /** Свои карточки (ключи слов с полем kind); для pin — ключи готовых фраз «шло, როცა случилось». */
  pool?: string[]
}
interface PinSet { bg: string; ev: string; full: string; tiles: string[]; traps: string[] }
/** Полоса + булавка = фраза с როცა (все — строки таблицы 17.2, ✔п). Ловушки — с объяснением в TRAP_WHY. */
export const PINS: PinSet[] = [
  { bg: 'vkitkhulobdi', ev: 'p_nino_rang', full: 'p_read_rang', tiles: ['ვკითხულობდი,', 'როცა', 'ნინომ', 'დარეკა'], traps: ['ნინო'] },
  { bg: 'p_street', ev: 'p_rain_began', full: 'p_street_rain', tiles: ['ქუჩაში', 'მივდიოდი,', 'როცა', 'წვიმა', 'დაიწყო'], traps: ['წვიმდა'] },
  { bg: 'vchamdi', ev: 'p_nino_came', full: 'p_ate_came', tiles: ['ვჭამდი,', 'როცა', 'ნინო', 'მოვიდა'], traps: ['ნინომ'] },
  { bg: 'medzina', ev: 'dareka', full: 'p_slept_rang', tiles: ['მეძინა,', 'როცა', 'დარეკა'], traps: ['დავრეკე'] },
  { bg: 'vkitkhulobdi', ev: 'p_phone_rang', full: 'p_read_phone', tiles: ['ვკითხულობდი,', 'როცა', 'ტელეფონმა', 'დარეკა'], traps: ['წავიკითხე,'] },
]
const TRAP_WHY: Record<string, string> = {
  'ნინო': `Позвонила — «кто сделал», с ${ka('მ')}: ${ka('ნინომ დარეკა')}`,
  'ნინომ': `Пришла — без ${ka('მ')}: ${ka('ნინო მოვიდა')}`,
  'წვიმდა': `Дождь начался разом — ${ka('წვიმა დაიწყო')}`,
  'დავრეკე': `${ka('დავრეკე')} — «я позвонил». Тут позвонил он: ${ka('დარეკა')}`,
  'წავიკითხე,': `Фоном шло подолгу — ${ka('ვკითხულობდი')}, не «прочитал»`,
}
const CLOCK = `<svg class="bs-clock" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="16" fill="#FFFDF6" stroke="#2A1F18" stroke-width="2.6"/>
  <path d="M8 6l5 4M32 6l-5 4" stroke="#2A1F18" stroke-width="3" stroke-linecap="round"/>
  <g stroke="#2A1F18" stroke-width="1.6" stroke-linecap="round">${[0, 90, 180, 270].map((a) => `<path d="M20 7v3" transform="rotate(${a} 20 21)"/>`).join('')}</g>
  <path class="h1" d="M20 21V11" stroke="#2A1F18" stroke-width="2.6" stroke-linecap="round"/><path class="h2" d="M20 21h7" stroke="#E01A3C" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="20" cy="21" r="2" fill="#2A1F18"/></svg>`
const PIN_SVG = `<svg viewBox="0 0 24 40" aria-hidden="true"><path d="M12 22v16" stroke="#2A1F18" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="12" r="9" fill="#E01A3C" stroke="#2A1F18" stroke-width="2.2"/><circle cx="9" cy="9" r="2.6" fill="#fff" opacity=".7"/></svg>`

const stretchLevel = (kit: Kit) => (stage: HTMLElement, o: StretchOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic } = kit
  const W = (k: string) => kit.W(k)
  const mode = o.mode ?? 'text'
  let alive = true
  kit.onReset(() => { alive = false })

  // колода: подолгу и разом вперемешку, первая — подолгу (её показывает рука)
  const all = Object.keys(kit.WORD).filter((k) => !k.includes(':') && (kindOf(kit, k) === 'long' || kindOf(kit, k) === 'once'))
  const pool = (o.pool ?? all).filter((k) => kindOf(kit, k) === 'long' || kindOf(kit, k) === 'once')
  const pins = o.pin ? PINS.filter((p) => !o.pool || o.pool.includes(p.full)) : []
  const cards: string[] = []
  if (!o.pin) {
    const L = kit.deck(pool.filter((k) => kindOf(kit, k) === 'long')), O = kit.deck(pool.filter((k) => kindOf(kit, k) === 'once'))
    const kinds = Array.from({ length: o.rounds }, (_, i) => (i % 2 ? 'once' : 'long'))
    const order = [kinds[0], ...kit.shuffle(kinds.slice(1))]
    let prev = ''
    for (const kd of order) { const d = kd === 'long' ? L : O; let k = d(); if (k === prev) k = d(); prev = k; cards.push(k) }
  }
  const nextPin = kit.deck(pins.length ? pins : PINS)

  kit.fill(stage)
  stage.classList.add('bs-tl-stage')
  const head = $(`<div class="round bs-tl-head"></div>`)
  const card = $(`<div class="bs-tl-card"></div>`)
  const wrap = $(`<div class="bs-tl-wrap"><div class="bs-tl-clk">${CLOCK}</div>
    <div class="bs-tl" role="button" aria-label="Лента времени"><div class="bs-tl-track"></div><div class="bs-tl-now" aria-hidden="true"></div>
      <button class="bs-tl-knob" aria-label="Тянуть полосу: шло подолгу"><i></i><i></i><i></i></button><button class="bs-tl-spot" aria-label="Булавка: случилось разом"></button><div class="bs-tl-head-play" aria-hidden="true"></div></div>
    <div class="bs-tl-legend"><span class="l"><i class="bar"></i>тяни ручку — шло подолгу</span><span class="o"><i class="pin"></i>тап по ленте — случилось разом</span></div></div>`)
  const build = $(`<div class="bs-tl-build"></div>`)
  stage.replaceChildren(head, card, wrap, build)
  const tape = wrap.querySelector<HTMLElement>('.bs-tl')!, track = wrap.querySelector<HTMLElement>('.bs-tl-track')!
  const knob = wrap.querySelector<HTMLElement>('.bs-tl-knob')!, spot = wrap.querySelector<HTMLElement>('.bs-tl-spot')!
  const clock = wrap.querySelector<SVGElement>('.bs-clock')!, playhead = wrap.querySelector<HTMLElement>('.bs-tl-head-play')!
  const legend = wrap.querySelector<HTMLElement>('.bs-tl-legend')!
  if (o.pin) legend.innerHTML = `<span class="o"><i class="pin"></i>булавку — внутрь полосы: случилось, пока шло</span>`

  let n = 0, streak = 0, r = 0, first = !o.lbl && !!o.hint, busy = true, cursor = 10, off = 0, hands = 0
  const items: { el: HTMLElement; k: string }[] = []
  const st = { kind: '', at: 0, n: 0 }
  ;(window as any).__stretch = st
  const total = o.pin ? o.rounds : cards.length
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}На ленте: <b>${n}</b>${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()
  const TW = () => tape.clientWidth || 300
  const spin = (deg: number) => { hands += deg; clock.style.setProperty('--h', hands + 'deg'); clock.classList.remove('ding'); void clock.getBoundingClientRect(); clock.classList.add('ding') }
  const place = () => {
    knob.style.left = cursor - off + 'px'
    tape.dataset.at = String(Math.round(cursor - off))
  }
  const scrollIfNeeded = (need: number) => {
    if (cursor - off + need < TW() - 12) return
    off = Math.max(0, cursor - TW() * 0.3)
    track.style.transform = `translateX(${-off}px)`
  }

  // карточка фразы
  let cur = '', want: Kind = 'long', pinSet: PinSet | null = null, bgBand: { x: number; w: number } | null = null
  function showCard(k: string, kind: Kind) {
    const w = W(k)
    card.className = `bs-tl-card in k-${mode}`
    card.dataset.kind = kind
    card.innerHTML = `<span class="pic">${kit.IC(String(w.pic ?? w.ic ?? k))}</span><div class="txt">${mode === 'ear'
      ? `<button class="ear loud" aria-label="Послушать">${kit.EAR}</button><span class="hid">Слушай: шло или случилось?</span>`
      : `<b lang="ka">${w.ka}</b><span class="tr">${cyr(w.ka)}</span>`}<span class="ru"${o.ru ? '' : ' hidden'}>${w.ru}</span></div>`
    card.querySelector<HTMLElement>('.ear')?.addEventListener('click', () => kit.say(k))
    later(() => kit.say(k), 200)
  }
  function reveal(k: string) {
    if (mode !== 'ear') return
    const w = W(k); const t = card.querySelector('.txt')!
    t.innerHTML = `<b lang="ka">${w.ka}</b><span class="tr">${cyr(w.ka)}</span><span class="ru">${w.ru}</span>`
  }

  function round() {
    if (!alive) return
    untip(); unghost(); build.replaceChildren(); build.classList.remove('on')
    knob.removeAttribute('data-go'); spot.removeAttribute('data-go'); tape.removeAttribute('data-go')
    if (o.pin) {
      pinSet = nextPin()
      // фон: полоса «шло» уже лежит на ленте
      scrollIfNeeded(TW() * 0.7)
      const w = Math.round(TW() * 0.62), x = cursor
      const band = bandEl(pinSet.bg, w, true)
      band.style.left = x + 'px'; track.append(band); items.push({ el: band, k: pinSet.bg })
      bgBand = { x, w }
      cur = pinSet.ev; want = 'once'
      knob.hidden = true
      spot.style.left = x - off + 8 + 'px'; spot.style.width = w - 16 + 'px'; spot.hidden = false
      spot.setAttribute('data-go', '1')
      showCard(cur, 'once')
      st.kind = 'once'; st.at = Math.round(x - off + w / 2)
      if (first) later(() => { if (!alive) return; ghost(card, spot); tip(spot, 'Это случилось, пока шло. Воткни булавку внутрь полосы', 'below') }, 700)
    } else {
      cur = cards[r]; want = kindOf(kit, cur) as Kind
      scrollIfNeeded(want === 'long' ? TW() * 0.5 : 40)
      knob.hidden = false; spot.hidden = false
      spot.style.left = cursor - off + 26 + 'px'; spot.style.width = Math.max(40, TW() - (cursor - off) - 34) + 'px'
      ;(want === 'long' ? knob : spot).setAttribute('data-go', '1')
      showCard(cur, want)
      st.kind = want; st.at = Math.round(cursor - off)
      if (first) later(() => {
        if (!alive) return
        if (want === 'long') { ghost(knob, tape); tip(knob, 'Шло подолгу — тяни ручку вправо, полосой', 'below') }
        else { ghost(card, spot); tip(spot, 'Случилось разом — тапни по ленте, булавкой', 'below') }
      }, 700)
      else if (r === 1 && o.hint) later(() => { if (alive && want === 'once') tip(spot, 'Случилось разом — тапни по ленте', 'below') }, 600)
    }
    card.dataset.kind = want
    place()
    busy = false
  }

  function bandEl(k: string, w: number, bg = false) {
    const el = $(`<div class="bs-band${bg ? ' bg' : ''}" style="width:${w}px"><svg class="wave" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q6.25 0 12.5 6 T25 6 T37.5 6 T50 6 T62.5 6 T75 6 T87.5 6 T100 6 V34 Q93.75 40 87.5 34 T75 34 T62.5 34 T50 34 T37.5 34 T25 34 T12.5 34 T0 34Z"/></svg>
      <span class="lb"><i>${kit.IC(String(W(k).pic ?? W(k).ic ?? k))}</i><b lang="ka">${W(k).ka}</b></span></div>`)
    return el
  }
  function pinEl(k: string, x: number) {
    const el = $(`<div class="bs-pin" style="left:${x}px"><span class="burst" aria-hidden="true"></span>${PIN_SVG}<b lang="ka">${W(k).ka}</b></div>`)
    return el
  }

  // ── ход: тянуть ручку ──
  let drag: { x0: number; band: HTMLElement; w: number; lastTick: number } | null = null
  const maxW = () => Math.max(80, TW() - (cursor - off) - 22)
  knob.addEventListener('pointerdown', (e) => {
    if (busy || o.pin) return
    e.preventDefault(); e.stopPropagation()
    try { knob.setPointerCapture(e.pointerId) } catch { /* */ }
    untip(); unghost()
    const band = bandEl(cur, 0); band.classList.add('live'); band.style.left = cursor + 'px'; track.append(band)
    drag = { x0: e.clientX, band, w: 0, lastTick: 0 }
    fx.pick()
  })
  knob.addEventListener('pointermove', (e) => {
    if (!drag) return
    const w = Math.max(0, Math.min(maxW(), e.clientX - drag.x0))
    drag.w = w; drag.band.style.width = w + 'px'; knob.style.left = cursor - off + w + 'px'
    if (w - drag.lastTick > 16) { drag.lastTick = w; kit.tone(320 + w * 2.2, 0.03, 'triangle', 0.03); clock.style.setProperty('--h', hands + w * 2 + 'deg') }
  })
  const endDrag = () => {
    if (!drag) return
    const d = drag; drag = null
    d.band.remove()
    if (d.w < 14) act('long', null) // тап по ручке — тоже «растянуть»
    else act('long', d.w)
  }
  knob.addEventListener('pointerup', endDrag); knob.addEventListener('pointercancel', endDrag)
  // клик без указателя (клавиатура, тесты)
  knob.addEventListener('click', (e) => { if ((e as PointerEvent).detail === 0 && !busy && !o.pin) act('long', null) })

  // ── ход: тап по ленте ──
  tape.addEventListener('pointerup', (e) => {
    if (busy || drag || (e.target as HTMLElement).closest('.bs-tl-knob')) return
    const box = tape.getBoundingClientRect()
    act('once', null, e.clientX - box.left + off)
  })
  spot.addEventListener('click', (e) => { if ((e as PointerEvent).detail === 0 && !busy) { const b = spot.getBoundingClientRect(), t = tape.getBoundingClientRect(); act('once', null, b.left + b.width / 2 - t.left + off) } })

  async function act(kind: Kind, w: number | null, x?: number) {
    if (busy || !alive) return
    busy = true; untip(); unghost()
    const k = cur
    if (o.pin) {
      // булавка должна встать внутрь полосы
      const px = x ?? bgBand!.x + bgBand!.w / 2
      const inside = px > bgBand!.x + 6 && px < bgBand!.x + bgBand!.w - 6
      if (!inside) {
        fx.bad(); haptic('bad'); streak = 0; score()
        const p = pinEl(k, px); p.classList.add('smear'); track.append(p); later(() => p.remove(), 800)
        tip(spot, 'Внутрь полосы: это случилось, пока шло', 'below'); busy = false; return
      }
      const p = pinEl(k, px); p.classList.add('in'); track.append(p); items.push({ el: p, k })
      reveal(k); kit.say(k); spin(30); fx.ok(); haptic('good'); burst(p, 10); sfx(kit, 'pop')
      spot.removeAttribute('data-go'); spot.hidden = true
      n++; streak++; score(); st.n = n
      cursor = bgBand!.x + bgBand!.w + 30
      if (o.join) await joinTiles(pinSet!)
      r++
      if (r < total) later(round, 700); else finale()
      return
    }
    if (kind !== want) {
      fx.bad(); haptic('bad'); streak = 0; score()
      card.classList.remove('no'); void card.offsetWidth; card.classList.add('no'); shake(card); reveal(k)
      card.querySelector('.ru')?.removeAttribute('hidden')
      if (kind === 'long') {
        // полоса стягивается в точку
        const b = bandEl(k, w ?? Math.round(TW() * 0.4)); b.style.left = cursor + 'px'; b.classList.add('shrink'); track.append(b); later(() => b.remove(), 900)
        tip(spot, `${ka(W(k).ka)} — случилось разом. Не полоса: тапни по ленте`, 'below')
      } else {
        // булавка расплывается в полосу
        const p = pinEl(k, Math.max(cursor + 14, x ?? cursor + 30)); p.classList.add('smear'); track.append(p); later(() => p.remove(), 900)
        tip(knob, `${ka(W(k).ka)} — шло подолгу. Тянем полосой за ручку`, 'below')
      }
      busy = false; return
    }
    reveal(k); kit.say(k)
    if (kind === 'long') {
      const bw = Math.max(70, Math.min(maxW(), w ?? Math.round(TW() * 0.42)))
      const b = bandEl(k, bw); b.style.left = cursor + 'px'; track.append(b); items.push({ el: b, k })
      if (w == null) { b.style.width = '0px'; requestAnimationFrame(() => { b.classList.add('grow'); b.style.width = bw + 'px' }) }
      b.classList.add('ok'); spin(bw * 1.5); fx.drop(); haptic('pop'); later(() => fx.ok(), 160)
      cursor += bw + 14
    } else {
      const px = Math.max(cursor + 14, x ?? cursor + 26)
      const p = pinEl(k, px); p.classList.add('in'); track.append(p); items.push({ el: p, k })
      spin(30); fx.ok(); haptic('good'); burst(p, 10)
      cursor = px + 28
    }
    const s = SFX_OF[String(W(k).pic ?? '')]; if (s) later(() => sfx(kit, s), 250)
    n++; streak++; st.n = n; score()
    if (streak > 0 && streak % 3 === 0) { head.classList.remove('hot'); void head.offsetWidth; head.classList.add('hot'); kit.tone(1568, 0.1, 'triangle', 0.06); later(() => kit.tone(2093, 0.14, 'triangle', 0.06), 90) }
    r++
    place()
    if (r < total) later(round, 650); else later(finale, 500)
  }

  // ── сборка фразы с როცა ──
  function joinTiles(ps: PinSet): Promise<void> {
    return new Promise((res) => {
      build.classList.add('on')
      const line = $(`<div class="bs-tl-line">${ps.tiles.map(() => '<span class="slot"></span>').join('')}</div>`)
      const tiles = $(`<div class="bs-tl-tiles"></div>`)
      const all = kit.shuffle([...ps.tiles.map((t, i) => ({ t, i })), ...ps.traps.map((t) => ({ t, i: -1 }))])
      tiles.innerHTML = all.map((x, j) => `<button class="bs-tile" data-j="${j}" data-w="${x.t}" lang="ka">${x.t}</button>`).join('')
      const ask = $(`<div class="bs-tl-ask">Собери: ${W(ps.full).ru}</div>`)
      build.replaceChildren(ask, line, tiles)
      const slots = [...line.querySelectorAll<HTMLElement>('.slot')]
      let at = 0
      const mark = () => {
        tiles.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go'))
        const want = ps.tiles[at]; const b = [...tiles.querySelectorAll<HTMLElement>('.bs-tile:not(.used)')].find((x) => x.dataset.w === want)
        b?.setAttribute('data-go', '1')
        return b
      }
      const firstB = mark()
      if (first && firstB) later(() => { if (alive) { ghost(firstB, slots[0]); tip(tiles, `Склей: что шло, ${ka('როცა')}, что случилось`, 'above') } }, 400)
      tiles.querySelectorAll<HTMLElement>('.bs-tile').forEach((b) => b.onclick = () => {
        if (!alive || b.classList.contains('used')) return
        untip(); unghost()
        if (b.dataset.w !== ps.tiles[at]) {
          fx.bad(); shake(b); haptic('bad')
          const why = TRAP_WHY[b.dataset.w!]
          tip(b, why ?? (at === 0 ? 'Сначала то, что шло подолгу' : ps.tiles[at] === 'როცა' ? `Потом склейка ${ka('როცა')} — «когда»` : 'Не по порядку'), 'above')
          return
        }
        fx.tick(); b.classList.add('used'); b.removeAttribute('data-go')
        slots[at].textContent = b.dataset.w!; slots[at].classList.add('got'); if (b.dataset.w === 'როცა') slots[at].classList.add('glue')
        at++
        if (at < ps.tiles.length) { mark(); return }
        line.classList.add('done'); kit.say(ps.full); fx.ok(); burst(line, 12)
        later(() => res(), 1300)
      })
    })
  }

  // ── награда: лента сжимается целиком, бегунок проигрывает историю ──
  async function finale() {
    if (!alive) return
    untip(); unghost(); knob.hidden = true; spot.hidden = true; build.classList.remove('on')
    head.classList.add('fin')
    const full = Math.max(cursor, 1), s = Math.min(1, (TW() - 16) / full)
    track.classList.add('zoom'); track.style.transform = `translateX(8px) scale(${s})`
    off = 0
    await kit.wait(kit.reduced() ? 0 : 520); if (!alive) return
    playhead.classList.add('on')
    for (const it of items) {
      if (!alive) return
      const b = it.el.getBoundingClientRect(), t = tape.getBoundingClientRect()
      playhead.style.left = b.left - t.left + Math.min(b.width, 30) / 2 + 'px'
      it.el.classList.add('lit'); kit.say(it.k); fx.tick()
      await kit.wait(o.pin ? 900 : 620)
    }
    playhead.classList.remove('on')
    fx.level(); kit.confetti?.()
    later(done, 700)
  }
  round()
}

/* ═════════ «Комикс» (comicLevel): подписать кадры — волнистая рамка (шло) или вспышка (случилось) ═════════ */
export interface ComicOpts {
  frames: 3 | 4 | 5
  /** pick — выбрать подпись из трёх, build — собрать из плиток, type — набрать слово на грузинской клавиатуре. */
  mode: 'pick' | 'build' | 'type'
  /** На слух: подписи-варианты — только звук. */
  ear?: boolean
  /** Рамки скрыты: ученик сам решает, волнистая или вспышка. */
  hide?: boolean
  /** Какой комикс (id из STRIPS), иначе — любой подходящий. */
  strip?: string | string[]
  lbl?: Lbl
  hint?: boolean
}
interface Panel { k: string; opts?: string[]; traps?: string[]; type?: string }
/** Комиксы Бомборы: кадры по порядку истории. Подписи — слова и фразы модуля (data.ts), ловушки — из материала. */
export const STRIPS: Record<string, Panel[]> = {
  // часть I: погода и вечер дома
  weather: [{ k: 'bneloda', opts: ['tovda', 'tsioda'] }, { k: 'tovda', opts: ['tsvimda', 'bneloda'] }, { k: 'tsavikitkhe', opts: ['vkitkhulobdi', 'vkitkhulob'] }, { k: 'medzina', opts: ['vtserdi', 'p_tv'] }],
  cozy: [{ k: 'tsvimda', opts: ['tovda', 'bneloda'] }, { k: 'p_dinner', opts: ['p_tv', 'p_letter'] }, { k: 'p_tv', opts: ['p_dinner', 'vkitkhulobdi'] }, { k: 'tsavikitkhe', opts: ['vkitkhulobdi', 'p_book_long'] }],
  night: [{ k: 'p_letter', opts: ['p_book_long', 'p_dinner'] }, { k: 'tsioda', opts: ['tovda', 'tsvimda'] }, { k: 'medzina', opts: ['vtserdi', 'vchamdi'] }, { k: 'tsavikitkhe', opts: ['vkitkhulobdi', 'vkitkhulob'] }],
  // часть II: и тут…
  call: [{ k: 'vkitkhulobdi', opts: ['tsavikitkhe', 'vkitkhulob'], traps: ['წავიკითხე'] }, { k: 'p_nino_rang', opts: ['p_phone_ringing', 'p_rain_began'], traps: ['ნინო'] }, { k: 'p_nino_came', opts: ['p_nino_rang', 'p_street'], traps: ['ნინომ'] }, { k: 'p_dinner', opts: ['p_tv', 'p_cat_ate'], traps: ['ვახშამი'] }],
  rain: [{ k: 'p_street', opts: ['p_rain_began', 'p_book_long'], traps: ['წავედი'] }, { k: 'p_rain_began', opts: ['tsvimda', 'p_nino_came'], traps: ['წვიმდა'] }, { k: 'p_phone_rang', opts: ['p_phone_ringing', 'p_street'], traps: ['ტელეფონი'] }, { k: 'p_knock', opts: ['p_tv', 'p_nino_rang'], traps: ['ნინო'] }],
  garden: [{ k: 'p_street', opts: ['p_apple', 'p_letter'], traps: ['წავედი'] }, { k: 'p_apple', opts: ['vchamdi', 'p_rain_began'], traps: ['ვჭამდი'] }, { k: 'p_boy_short', opts: ['p_street', 'p_nino_came'], traps: ['მივდიოდი'] }, { k: 'p_nino_came', opts: ['p_nino_rang', 'p_dinner'], traps: ['ნინომ'] }],
  cheese: [{ k: 'p_dinner', opts: ['p_tv', 'p_cat_ate'], traps: ['ვახშამი'] }, { k: 'p_phone_rang', opts: ['p_phone_ringing', 'p_rain_began'], traps: ['ტელეფონი'] }, { k: 'p_cat_ate', opts: ['vchamdi', 'p_nino_came'], traps: ['კატა'] }, { k: 'p_nino_came', opts: ['p_nino_rang', 'p_street'], traps: ['ნინომ'] }],
  // часть III: рассказываю историю (набор ключевого слова)
  key: [{ k: 'p_street', type: 'მივდიოდი' }, { k: 'p_key_lost', type: 'დავკარგე' }, { k: 'p_cafe', type: 'შევედი' }, { k: 'p_tea', type: 'დავლიე' }, { k: 'p_key_found', type: 'ვიპოვე' }],
  evening: [{ k: 'p_nino_rang', type: 'დარეკა' }, { k: 'p_rain_began', type: 'დაიწყო' }, { k: 'medzina', type: 'მეძინა' }, { k: 'p_nino_came', type: 'მოვიდა' }, { k: 'tovda', type: 'თოვდა' }],
}

const comicLevel = (kit: Kit) => (stage: HTMLElement, o: ComicOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, haptic } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  const offs: (() => void)[] = []
  kit.onReset(() => { alive = false; offs.forEach((f) => f()) })
  const ids = o.strip ? ([] as string[]).concat(o.strip) : Object.keys(STRIPS).filter((s) => o.mode === 'type' ? STRIPS[s][0].type : !STRIPS[s][0].type)
  const fits = ids.filter((s) => STRIPS[s] && STRIPS[s].length >= o.frames && STRIPS[s].every((p) => p.k in kit.WORD))
  const sid = kit.shuffle(fits.length ? fits : ids)[0]
  const panels = STRIPS[sid].slice(0, o.frames)

  kit.fill(stage)
  stage.classList.add('bs-cm-stage', `m-${o.mode}`)
  const head = $(`<div class="round bs-cm-head"></div>`)
  const host = $(`<div class="bs-cm"><div class="bs-cm-ov"></div><div class="bs-cm-cat" aria-hidden="true">${catBody('happy')}</div></div>`)
  const ctl = $(`<div class="bs-cm-ctl"></div>`)
  stage.replaceChildren(head, host, ctl)
  const ov = host.querySelector<HTMLElement>('.bs-cm-ov')!, cat = host.querySelector<HTMLElement>('.bs-cm-cat')!
  const cells = panels.map((p, i) => {
    const c = $(`<button class="bs-cm-cell" data-i="${i}" data-need="${W(p.k).ka}" aria-label="Кадр ${i + 1}"><span class="bs-cm-cap"><span class="q">?</span></span></button>`)
    c.onclick = () => { if (c.classList.contains('done')) kit.say(p.k) }
    ov.append(c); return c
  })
  let n = 0, streak = 0, i = 0, first = !o.lbl && !!o.hint
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Кадров готово: <b>${n}</b> из ${panels.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()
  ;(window as any).__comic = { strip: sid, i: 0 }

  let sc: import('./scene').ComicScene | null = null
  const pics = panels.map((p) => kit.IC(String(W(p.k).pic ?? W(p.k).ic ?? p.k)))
  import('./scene').then(({ makeComicScene }) => {
    if (!alive) return
    sc = makeComicScene(host, { arts: pics, pages: Math.min(15, kit.lessonNo() + 1), reduced: kit.reduced(), wait: (ms) => kit.wait(ms) })
    kit.onReset(() => sc?.destroy())
    const lay = () => {
      const R = sc!.rects()
      R.forEach((r, j) => { const c = cells[j]; c.style.left = r.x + 'px'; c.style.top = r.y + 'px'; c.style.width = r.w + 'px'; c.style.height = r.h + 'px'; c.style.setProperty('--cap', r.cap + 'px') })
    }
    const ro = new ResizeObserver(() => requestAnimationFrame(lay)); ro.observe(host); offs.push(() => ro.disconnect())
    requestAnimationFrame(() => { lay(); panels.forEach((p, j) => sc!.frame(j, o.hide ? 'none' : kOf(p))); start() })
  })

  const kOf = (p: Panel): 'long' | 'once' => (kindOf(kit, p.k) === 'once' ? 'once' : 'long')
  const whyWrong = (p: Panel, chosen?: string) => {
    const kd = kOf(p), w = W(p.k)
    if (chosen && kindOf(kit, chosen) && kindOf(kit, chosen) !== kd && kindOf(kit, chosen) !== 'now')
      return kd === 'long' ? `Рамка волнистая — шло подолгу: ${ka(w.ka)}` : `Вспышка — случилось разом: ${ka(w.ka)}`
    return `Посмотри на картинку: ${w.ru}`
  }
  const catPoint = () => { cat.classList.remove('point'); void cat.offsetWidth; cat.classList.add('point') }

  function start() {
    if (!alive) return
    if (o.hide) later(() => { if (alive) tip(host, 'Кот забыл рамки. Реши сам: волнистая — шло, вспышка — случилось', 'below') }, 300)
    panel()
  }
  function panel() {
    if (!alive) return
    untip(); unghost()
    const p = panels[i]
    sc?.active(i); (window as any).__comic.i = i
    cells.forEach((c, j) => c.classList.toggle('act', j === i))
    if (o.hide) chooseFrame(p); else caption(p)
  }
  // рамки скрыты: сначала решить, как шло дело
  function chooseFrame(p: Panel) {
    const kd = kOf(p)
    ctl.innerHTML = `<div class="bs-cm-ask">Как шло дело на кадре ${i + 1}?</div><div class="bs-cm-frames">
      <button class="bs-cm-fr long" data-k="long"${kd === 'long' ? ' data-go="1"' : ''}><i class="ic">${kit.IC('z_long')}</i><span>шло подолгу</span></button>
      <button class="bs-cm-fr once" data-k="once"${kd === 'once' ? ' data-go="1"' : ''}><i class="ic">${kit.IC('z_once')}</i><span>случилось разом</span></button></div>`
    kit.say(p.k)
    ctl.querySelectorAll<HTMLElement>('.bs-cm-fr').forEach((b) => b.onclick = () => {
      if (!alive) return
      if (b.dataset.k !== kd) {
        fx.bad(); haptic('bad'); shake(b); streak = 0; score(); sc?.blink(i, kd); catPoint()
        tip(b, kd === 'long' ? `${ka(W(p.k).ka)} — шло подолгу: волнистая рамка` : `${ka(W(p.k).ka)} — случилось разом: вспышка`, 'above'); return
      }
      untip(); sc?.frame(i, kd); fx.drop(); haptic('pop'); kit.tone(kd === 'long' ? 520 : 1400, 0.12, 'triangle', 0.06, kd === 'long' ? 700 : 900)
      later(() => caption(p), 380)
    })
    if (first) later(() => { const b = ctl.querySelector<HTMLElement>('[data-go]'); if (b && alive) ghost(b) }, 600)
  }
  function caption(p: Panel) {
    if (o.mode === 'pick') pick(p)
    else if (o.mode === 'build') buildCap(p)
    else typeCap(p)
  }
  function win(p: Panel) {
    const c = cells[i], w = W(p.k)
    c.classList.add('done'); c.querySelector('.bs-cm-cap')!.innerHTML = `<b lang="ka">${w.ka}</b>`
    sc?.color(i)
    const pic = String(w.pic ?? '')
    sc?.burst(i, pic === 'rain' ? 'rain' : pic === 'snow' || pic === 'cold' ? 'snow' : 'spark')
    kit.say(p.k); later(() => sfx(kit, SFX_OF[pic] ?? 'pop'), 420)
    fx.ok(); haptic('good'); n++; streak++; score()
    if (streak > 0 && streak % 3 === 0) void sc?.cheer()
    i++
    if (i < panels.length) later(panel, 1100); else later(finish, 1000)
  }
  function lose(p: Panel, el: HTMLElement, chosen?: string) {
    fx.bad(); haptic('bad'); shake(el); streak = 0; score(); sc?.blink(i, kOf(p)); catPoint()
    tip(el, whyWrong(p, chosen), 'above')
  }
  // выбрать подпись из трёх
  function pick(p: Panel) {
    const opts = kit.shuffle([p.k, ...(p.opts ?? []).filter((k) => k in kit.WORD).slice(0, 2)])
    ctl.innerHTML = `<div class="bs-cm-ask">${o.ear ? 'Послушай подписи и выбери к кадру' : 'Подпиши кадр'} ${i + 1}</div><div class="bs-cm-chips">${opts.map((k) => `<button class="bs-cm-chip${o.ear ? ' ear' : ''}" data-k="${k}"${k === p.k ? ' data-go="1"' : ''}>${o.ear
      ? `<span class="spk">${kit.EAR}</span><span class="ok-mark" aria-hidden="true"></span>` : `<b lang="ka">${W(k).ka}</b><small>${cyr(W(k).ka)}</small>`}</button>`).join('')}</div>`
    const chips = [...ctl.querySelectorAll<HTMLElement>('.bs-cm-chip')]
    // на слух: первое касание — послушать, второе по той же — выбрать
    let heard = ''
    chips.forEach((b) => b.onclick = () => {
      if (!alive) return
      const k = b.dataset.k!
      if (o.ear && heard !== k) { heard = k; kit.say(k); chips.forEach((x) => x.classList.toggle('heard', x === b)); return }
      if (k !== p.k) { lose(p, b, k); return }
      untip(); unghost(); ctl.innerHTML = ''; win(p)
    })
    if (first) later(() => { const b = ctl.querySelector<HTMLElement>('[data-go]'); if (b && alive) { ghost(b, cells[i]); tip(ctl, o.hide ? 'Теперь подпись' : 'Волнистая рамка — шло подолгу, вспышка — случилось разом', 'above') } first = false }, 700)
  }
  // собрать подпись из плиток
  function buildCap(p: Panel) {
    const words = W(p.k).ka.split(' ')
    const tiles = kit.shuffle([...words.map((t, j) => ({ t, j })), ...(p.traps ?? []).map((t) => ({ t, j: -1 }))])
    ctl.innerHTML = `<div class="bs-cm-line">${words.map(() => '<span class="slot"></span>').join('')}</div><div class="bs-cm-tiles">${tiles.map((x) => `<button class="bs-tile" data-w="${x.t}" lang="ka">${x.t}</button>`).join('')}</div>`
    const slots = [...ctl.querySelectorAll<HTMLElement>('.slot')]
    let at = 0
    const mark = () => {
      ctl.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go'))
      const b = [...ctl.querySelectorAll<HTMLElement>('.bs-tile:not(.used)')].find((x) => x.dataset.w === words[at]); b?.setAttribute('data-go', '1'); return b
    }
    const b0 = mark()
    if (first && b0) { later(() => { if (alive) { ghost(b0, slots[0]); tip(ctl, 'Собери подпись по порядку', 'above') } }, 600); first = false }
    ctl.querySelectorAll<HTMLElement>('.bs-tile').forEach((b) => b.onclick = () => {
      if (!alive || b.classList.contains('used')) return
      untip(); unghost()
      if (b.dataset.w !== words[at]) {
        const why = TRAP_WHY[b.dataset.w!] ?? (p.traps?.includes(b.dataset.w!) ? whyWrong(p, undefined) : 'Не по порядку')
        fx.bad(); haptic('bad'); shake(b); streak = 0; score(); sc?.blink(i, kOf(p)); tip(b, why, 'above'); return
      }
      fx.tick(); b.classList.add('used'); b.removeAttribute('data-go'); slots[at].textContent = b.dataset.w!; slots[at].classList.add('got'); at++
      if (at < words.length) { mark(); return }
      later(() => { ctl.innerHTML = ''; win(p) }, 250)
    })
  }
  // набрать ключевое слово: подсказка — транскрипция, неверная буква не встаёт
  function typeCap(p: Panel) {
    const word = p.type ?? W(p.k).ka.split(' ').pop()!
    const full = W(p.k).ka, pre = full.slice(0, Math.max(0, full.lastIndexOf(word))).trim()
    ctl.innerHTML = `<div class="bs-cm-type"><span class="pre" lang="ka">${pre}</span><span class="typed" lang="ka"></span><span class="rest">${cyr(word)}</span></div><div class="bs-cm-kb"></div>`
    const typed = ctl.querySelector<HTMLElement>('.typed')!, rest = ctl.querySelector<HTMLElement>('.rest')!
    let val = '', back = false
    const kb = kbd(ctl.querySelector<HTMLElement>('.bs-cm-kb')!, { tick: () => fx.tick(), onChange: (v) => {
      if (!alive || back) return
      if (v.length < val.length) { val = v; draw(); return }
      if (!word.startsWith(v)) {
        const key = kb.el.querySelector<HTMLElement>(`.lk-key[data-k="${v.slice(-1)}"]`)
        back = true; kb.set(val); back = false; fx.bad(); haptic('bad'); if (key) shake(key); streak = 0; score(); sc?.blink(i, kOf(p))
        tip(typed, `Следующая буква — по звуку «${cyr(word)}»`, 'above'); return
      }
      untip(); val = v; draw()
      if (val === word) { kb.disable(true); later(() => { kb.destroy(); ctl.innerHTML = ''; win(p) }, 300) }
    } })
    offs.push(() => kb.destroy())
    function draw() {
      typed.textContent = val
      rest.textContent = cyr(word).slice(Math.min(cyr(word).length, Math.round(cyr(word).length * val.length / word.length)))
      kb.el.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go'))
      if (val.length < word.length) kb.el.querySelector(`.lk-key[data-k="${word[val.length]}"]`)?.setAttribute('data-go', '1')
    }
    draw()
    kit.say(p.k)
    if (first) { later(() => { const k = kb.el.querySelector<HTMLElement>('[data-go]'); if (k && alive) { ghost(k); tip(typed, 'Набери слово: подсказка — как оно звучит', 'above') } }, 600); first = false }
  }
  async function finish() {
    if (!alive) return
    untip(); unghost(); ctl.innerHTML = `<div class="bs-cm-read">Комикс готов — читаем!</div>`
    cells.forEach((c) => c.classList.remove('act'))
    head.classList.add('fin')
    if (sc) await sc.finish(async (j) => { cells.forEach((c, x) => c.classList.toggle('lit', x === j)); kit.say(panels[j].k); await kit.wait(kit.reduced() ? 0 : 900) })
    cells.forEach((c) => c.classList.remove('lit'))
    if (!alive) return
    fx.level(); later(done, 600)
  }
}

export const MECHANICS: ModuleMechanics = { stretchLevel, comicLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
export const RECALL: Record<string, (kit: Kit) => Part> = {
  stretch: (kit) => Object.assign((stage: HTMLElement, lbl: Lbl, done: () => void) => stretchLevel(kit)(stage, { rounds: 2, lbl }, done), { mech: 'stretchLevel' }),
  comic: (kit) => Object.assign((stage: HTMLElement, lbl: Lbl, done: () => void) => comicLevel(kit)(stage, { frames: 3, mode: 'pick', lbl }, done), { mech: 'comicLevel' }),
}
