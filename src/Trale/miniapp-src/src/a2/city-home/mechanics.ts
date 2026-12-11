// @ts-nocheck — механики рисуют DOM и водят сцену; подписи параметров — в интерфейсах FurnishOpts и AddressOpts ниже.
// Новые механики модуля «Дом и адрес» (план, раздел 12.2): furnishLevel, addressLevel.
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки),
// она берёт из kit — так её смогут запустить и другие модули (recall.use('city-home.<имя>', opts)).
// Этот файл не импортирует engine.ts; квартира на холсте (scene.ts) подгружается лениво, когда механика началась.
import type { Kit, Lbl, Mechanic, ModuleMechanics, Part } from '../../lessonkit/types'
import { DATA, FURN, ROOM_OF, addrKey, floorOf, furnishKey } from './data'
import type { AddrCall, FurnishAsk } from './data'
import './city-home.css'

export interface FurnishOpts {
  /** Что поставить и куда: вещь (ключ слова), большая или маленькая, новая или старая, комната (room, kitchen, bedroom, bath). */
  asks: FurnishAsk[]
  /** Только на слух: текст просьбы открывается после хода. */
  ear?: boolean
  /** Подписи комнат по-грузински поверх квартиры (уроки, где комнаты только что выучены). */
  signs?: boolean
  /** Сколько вещей лежит на поддоне (верная и похожие). По умолчанию 3. */
  tray?: number
  /** Полоска времени на каждую вещь. */
  fuse?: boolean
  lbl?: Lbl
}
export interface AddressOpts {
  /** Кто куда звонит: номер квартиры и (или) этаж. */
  calls: AddrCall[]
  /** apt — набрать квартиру на домофоне; floor — нажать этаж в лифте; both — сначала квартира, потом этаж. */
  mode: 'apt' | 'floor' | 'both'
  /** Только на слух. */
  ear?: boolean
  /** Чаевые за скорость: курьер Бомбора разносит посылки. */
  tips?: boolean
  lbl?: Lbl
}

const PH = DATA.PHRASES
const fastK = () => (typeof window !== 'undefined' && window.__fast ? 3 : 1)
const textOf = (kit, key) => PH[key] ?? kit.W(key)

// Квартира грузится отдельным куском: холст и спрайты не попадают в общий бандл
export function mountFlat(kit, host, opts = {}) {
  let F = null, dead = false
  const ready = import('./scene').then(m => {
    if (dead || !host.isConnected) return null
    F = m.makeFlat(host, { tone: kit.tone, lesson: kit.lessonNo(), ...opts })
    try { window.__scene = Object.assign(window.__scene ?? {}, { flat: F, pose: () => F.pose(), state: () => F.state() }) } catch {}
    return F
  })
  const kill = () => { if (dead) return; dead = true; F?.destroy(); F = null }
  kit.onReset(kill)
  return { ready, kill, dead: () => dead }
}

/* ───────── furnishLevel: обставь квартиру по фразе ─────────
   Нино говорит, что и куда: «большой стол — в кухню». На поддоне три вещи (большой и маленький стол, кровать…),
   ученик тащит нужную в нужную комнату (или нажимает вещь, потом комнату). Вещь падает с отскоком, обставленная
   комната загорается, кот перебирается на диван. Расстановка сохраняется между уроками. */
export const furnishLevel: Mechanic<FurnishOpts> = (kit: Kit) => (stage, o, done) => {
  const { asks, ear, fuse, lbl } = o
  const $ = kit.$, W = k => kit.W(k)
  stage.replaceChildren(); kit.fill(stage)
  const root = $(`<div class="hfu"></div>`)
  const head = $(`<div class="round"></div>`)
  const spk = kit.speaker(0)
  spk.el.querySelector('.ava').innerHTML = `<span class="face">${kit.IC('chemi')}</span>`
  const bar = $(`<div class="fuse"${fuse ? '' : ' hidden'}><i></i></div>`)
  const host = $(`<div class="hhost"></div>`)
  const tray = $(`<div class="htray"></div>`)
  root.append(head, spk.el, bar, host, tray); stage.append(root)
  const signs = o.signs ? Object.fromEntries(Object.entries(ROOM_OF).map(([id, r]) => [id, [W(r.w).ka, W(r.w).ru]])) : null
  const M = mountFlat(kit, host, { signs, ephemeral: !!lbl })
  const total = asks.length
  let i = 0, streak = 0, F = null, R = null, busy = true, timer = 0, first = true, picked = null, lastXY = null

  const count = () => { head.innerHTML = `${lbl ? lbl() : `Вещь ${Math.min(i + 1, total)} из ${total}`}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const stop = () => { clearInterval(timer); timer = 0; bar.classList.remove('low') }
  const startFuse = () => {
    stop(); if (!fuse) return
    let left = 1; const ms = 9000
    timer = kit.every(() => { if (busy) return; left -= 100 / ms; bar.firstElementChild.style.transform = `scaleX(${Math.max(0, left)})`; if (left < 0.3) bar.classList.add('low'); if (left <= 0) { stop(); kit.fx.bad(); kit.say(R.key); kit.tip(spk.el, 'Не успел — послушай ещё раз', 'below'); startFuse() } }, 100)
  }
  const same = (a, b) => a.thing === b.thing && (a.big !== false) === (b.big !== false) && !!a.old === !!b.old
  // поддон: верная вещь и похожие — та же вещь другого размера или возраста, другая вещь
  function trayFor(a) {
    const n = o.tray ?? 3
    if (n <= 1) return [a]
    // похожие: та же вещь другого размера или возраста (только если о нём сказано), потом другие вещи с теми же признаками
    const near = []
    if (a.big !== undefined) near.push({ ...a, big: !a.big })
    if (a.old !== undefined) near.push({ ...a, old: !a.old })
    near.push(...kit.shuffle(Object.keys(FURN).filter(k => k !== a.thing)).map(k => ({ thing: k, big: a.big, old: a.old, room: a.room })))
    const pool = []
    for (const c of near) if (!pool.some(p => same(p, c)) && !same(c, a)) pool.push(c)
    return kit.shuffle([a, ...pool.slice(0, n - 1)])
  }
  const icOf = a => kit.IC(`f_${FURN[a.thing]}${a.big === false ? '_s' : ''}${a.old ? '_o' : ''}`)
  const markGo = () => {
    root.querySelectorAll('[data-go]').forEach(e => e.removeAttribute('data-go'))
    if (busy || !R) return
    if (!picked) tray.querySelector('.hcard.right')?.setAttribute('data-go', '1')
    else F.hot('room:' + R.a.room).dataset.go = '1'
  }
  function round() {
    if (M.dead()) return
    busy = true; stop(); kit.untip(); kit.unghost(); picked = null; count()
    const a = asks[i], key = furnishKey(a), t = textOf(kit, key)
    R = { a, key, t }
    const cards = trayFor(a)
    tray.replaceChildren(...cards.map(c => {
      const el = $(`<button class="hcard${same(c, a) ? ' right' : ''}" aria-label="${W(c.thing).ru}">${icOf(c)}</button>`)
      el.addEventListener('pointermove', e => { lastXY = [e.clientX, e.clientY] })
      el.addEventListener('pointerdown', e => { lastXY = [e.clientX, e.clientY] })
      kit.draggable(el, {
        targets: () => [F.el],
        tap: () => pick(el, c),
        drop: () => { if (pick(el, c) && lastXY) { const room = F.roomAt(lastXY[0], lastXY[1]); if (room) roomTap(room) } },
      })
      return el
    }))
    root.dataset.need = JSON.stringify({ thing: a.thing, big: a.big !== false, old: !!a.old, room: a.room })
    spk.set(t.ka, '', key, { hide: !!ear })
    // фраза видна — пол названной комнаты мягко светится; на слух — только после верной вещи
    F.aim(ear ? null : a.room)
    busy = false; markGo(); startFuse()
    if (first && !lbl) {
      first = false
      kit.later(() => { if (busy || picked || M.dead()) return; kit.ghost(tray.querySelector('.hcard.right'), F.hot('room:' + a.room)); kit.tip(spk.el, ear ? 'Слушай: что и в какую комнату' : 'Перетащи вещь в нужную комнату', 'below') }, 700)
    }
  }
  function pick(el, c) {
    if (busy || !R) return false
    kit.unghost(); kit.untip()
    if (!same(c, R.a)) {
      streak = 0; count(); kit.fx.bad(); kit.shake(el)
      spk.reveal(R.t.ka); spk.ru(R.t.ru)
      const w = R.a
      const why = c.thing !== w.thing ? `Это «${W(c.thing).ru}». Просят: «${R.t.ru}»`
        : (c.big !== false) !== (w.big !== false) ? `${c.big === false ? 'Маленький' : 'Большой'} — не тот. Слушай: <b lang="ka">${w.big === false ? W('patara').ka : W('didi').ka}</b>`
        : `${c.old ? 'Старый' : 'Новый'} — не тот. Слушай: <b lang="ka">${w.old ? W('dzveli').ka : W('akhali').ka}</b>`
      kit.tip(spk.el, why, 'below'); kit.say(R.key)
      return false
    }
    picked = c; F.aim(R.a.room)
    tray.querySelectorAll('.hcard').forEach(x => x.classList.toggle('sel', x === el))
    kit.fx.pick(); markGo()
    return true
  }
  function roomTap(room) {
    if (busy || !R || M.dead()) return
    if (!picked) { kit.tip(tray, 'Сначала выбери вещь', 'above'); return }
    if (room !== R.a.room) {
      streak = 0; count(); kit.fx.bad(); F.shake(room)
      spk.reveal(R.t.ka); spk.ru(R.t.ru)
      const r = ROOM_OF[R.a.room]
      kit.tip(spk.el, `Это ${W(ROOM_OF[room].w).ru}. Просят: <b lang="ka">${W(r.in ?? r.w).ka}</b> — ${W(r.in ?? r.w).ru}`, 'below'); kit.say(R.key)
      return
    }
    success()
  }
  async function success() {
    busy = true; stop(); kit.untip(); kit.unghost(); markGo()
    streak++; i++; kit.fx.ok(); count()
    spk.reveal(R.t.ka); spk.ru(R.t.ru)
    tray.querySelector('.hcard.sel')?.classList.add('gone'); F.aim(null)
    await F.place({ k: FURN[R.a.thing], big: R.a.big !== false, old: !!R.a.old, room: R.a.room })
    if (M.dead()) return
    F.hop(); if (streak >= 3) F.sparkle(R.a.room, 16)
    await kit.wait(450)
    if (M.dead()) return
    R = null
    if (i < total) return round()
    if (!lbl) {
      const el = $(`<div class="hreward"><span class="ic">${kit.IC('otakhi')}</span><b>Комната ожила</b><small>Вещей на месте: ${total}</small></div>`)
      host.append(el); kit.fx.win(); kit.burst(el.querySelector('.ic'), 18)
      await kit.wait(1600)
    } else await kit.wait(250)
    M.kill(); kit.unfill(stage); done()
  }
  M.ready.then(f => {
    if (!f) return
    F = f
    for (const id of Object.keys(ROOM_OF)) F.hot('room:' + id).onclick = () => roomTap(id)
    try { window.__scene.do = () => { if (busy || !R) return false; if (!picked) tray.querySelector('.hcard.right')?.click(); else roomTap(R.a.room); return true } } catch {}
    round()
  })
}

/* ───────── addressLevel «Домофон» ─────────
   Курьер (или Нино) называет квартиру и этаж — ученик набирает номер квартиры на объёмной панели домофона и жмёт
   звонок; дверь пищит и открывается, дальше лифт: нажать этаж. Серия, за скорость — чаевые. */
export const addressLevel: Mechanic<AddressOpts> = (kit: Kit) => (stage, o, done) => {
  const { calls, mode, ear, tips, lbl } = o
  const $ = kit.$
  stage.replaceChildren(); kit.fill(stage)
  const root = $(`<div class="had"></div>`)
  const head = $(`<div class="round"></div>`)
  const spk = kit.speaker(tips ? 2 : 0)
  spk.el.querySelector('.ava').innerHTML = `<span class="face">${kit.IC(tips ? 'kurieri' : 'chemi')}</span>`
  const box = $(`<div class="hbox">
      <div class="hpanel"><div class="hscreen"><i class="hled"></i><b></b></div>
        <div class="hkeys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, 'ok'].map(k => `<button class="hkey${k === 'ok' ? ' bell' : k === 'x' ? ' del' : ''}" data-k="${k}" aria-label="${k === 'ok' ? 'Позвонить' : k === 'x' ? 'Стереть' : k}">${k === 'ok' ? '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zm-2 15a2 2 0 0 0 4 0" fill="currentColor"/></svg>' : k === 'x' ? '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M9 6h11v12H9l-6-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 9l5 6M17 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' : k}</button>`).join('')}</div></div>
      <div class="hlift" hidden><div class="hcab"><span class="hfl"></span></div><div class="hbtns">${[5, 4, 3, 2, 1].map(f => `<button class="hfloor" data-f="${f}" aria-label="этаж ${f}">${f}</button>`).join('')}</div></div>
      <div class="htower">${[5, 4, 3, 2, 1].map(f => `<i data-f="${f}"></i>`).join('')}<span class="hpar"></span></div>
    </div>`)
  const purse = $(`<div class="hpurse"${tips ? '' : ' hidden'}><span class="coin"></span><b>0</b><small>чаевые, ₾</small></div>`)
  root.append(head, spk.el, box, purse); stage.append(root)
  const screen = box.querySelector('.hscreen b'), led = box.querySelector('.hled'), panel = box.querySelector('.hpanel'), lift = box.querySelector('.hlift')
  const keys = [...box.querySelectorAll('.hkey')], floors = [...box.querySelectorAll('.hfloor')], tower = [...box.querySelectorAll('.htower i')]
  let i = 0, streak = 0, typed = '', phase = 'apt', busy = true, t0 = 0, coins = 0, C = null, first = true, key = '', T = null
  const total = calls.length
  const count = () => { head.innerHTML = `${lbl ? lbl() : `${tips ? 'Посылка' : 'Звонок'} ${Math.min(i + 1, total)} из ${total}`}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const markGo = () => {
    root.querySelectorAll('[data-go]').forEach(e => e.removeAttribute('data-go'))
    if (busy || !C) return
    if (phase === 'apt') {
      const want = String(C.apt)
      if (typed === want) box.querySelector('.hkey.bell').dataset.go = '1'
      else if (want.startsWith(typed)) box.querySelector(`.hkey[data-k="${want[typed.length]}"]`).dataset.go = '1'
      else box.querySelector('.hkey.del').dataset.go = '1'
    } else box.querySelector(`.hfloor[data-f="${C.floor}"]`).dataset.go = '1'
  }
  const show = () => { screen.textContent = typed || (phase === 'apt' ? '—' : ''); markGo() }
  function round() {
    busy = true; kit.untip(); kit.unghost(); count()
    C = calls[i]; typed = ''; phase = mode === 'floor' ? 'floor' : 'apt'
    key = addrKey(C, mode); T = textOf(kit, key)
    panel.hidden = phase !== 'apt'; lift.hidden = phase !== 'floor'
    led.className = 'hled'; tower.forEach(x => x.classList.remove('on', 'here')); box.querySelector('.hcab').classList.remove('go')
    root.dataset.need = JSON.stringify({ apt: C.apt ?? null, floor: C.floor ?? null, mode })
    spk.set(T.ka, '', key, { hide: !!ear })
    busy = false; t0 = performance.now(); show()
    if (first && !lbl) {
      first = false
      kit.later(() => { if (busy || typed) return; kit.ghost(root.querySelector('[data-go]')); kit.tip(spk.el, phase === 'apt' ? 'Набери номер квартиры и нажми звонок' : 'Нажми этаж в лифте', 'below') }, 700)
    }
  }
  function bad(why) {
    streak = 0; count(); kit.fx.bad(); kit.shake(phase === 'apt' ? panel : lift)
    spk.reveal(T.ka); spk.ru(T.ru); kit.tip(spk.el, why, 'below'); kit.say(key)
  }
  keys.forEach(b => b.onclick = () => {
    if (busy || phase !== 'apt') return
    kit.unghost(); kit.untip()
    const k = b.dataset.k
    if (k === 'x') { typed = typed.slice(0, -1); kit.fx.tick(); return show() }
    if (k === 'ok') {
      if (!typed) return
      if (typed !== String(C.apt)) { led.className = 'hled no'; typed = ''; show(); return bad(`Квартира не та. Слушай номер: <b lang="ka">${T.ka}</b>`) }
      return opened()
    }
    if (typed.length >= 3) return
    typed += k; kit.tone(520 + +k * 40, 0.06, 'sine', 0.1); kit.haptic('tap'); show()
  })
  floors.forEach(b => b.onclick = () => {
    if (busy || phase !== 'floor') return
    kit.unghost(); kit.untip()
    const f = +b.dataset.f
    if (f !== C.floor) { b.classList.add('no'); kit.later(() => b.classList.remove('no'), 500); return bad(`Этаж не тот. Слушай: <b lang="ka">${T.ka}</b>`) }
    arrived(f)
  })
  async function opened() {
    busy = true; markGo(); led.className = 'hled ok'
    kit.tone(880, 0.09, 'square', 0.05); kit.later(() => kit.tone(1175, 0.12, 'square', 0.05), 120); kit.fx.ok()
    await kit.wait(600)
    if (mode === 'both' && C.floor) { phase = 'floor'; panel.hidden = true; lift.hidden = false; busy = false; show(); return }
    finish()
  }
  async function arrived(f) {
    busy = true; markGo()
    const cab = box.querySelector('.hcab')
    cab.style.setProperty('--f', String(f)); cab.classList.add('go'); kit.tone(330, 0.3, 'sine', 0.06, 520)
    await kit.wait(700)
    kit.tone(988, 0.1, 'triangle', 0.08); kit.fx.ok()
    finish()
  }
  async function finish() {
    streak++; i++; count()
    spk.reveal(T.ka); spk.ru(T.ru)
    const fl = C.floor ?? floorOf(C.apt ?? 1)
    tower.forEach(x => { x.classList.toggle('on', +x.dataset.f === fl) })
    box.querySelector('.hpar').style.setProperty('--f', String(fl)); box.querySelector('.hpar').classList.add('fly')
    if (tips) {
      const secs = (performance.now() - t0) / 1000 * fastK(), add = secs < 6 ? 3 : secs < 12 ? 2 : 1
      coins += add; purse.querySelector('b').textContent = String(coins); purse.classList.remove('pop'); void purse.offsetWidth; purse.classList.add('pop')
      kit.burst(purse.querySelector('.coin'), 6 + add * 3); kit.tone(1318, 0.08, 'triangle', 0.08)
    }
    if (streak >= 3) kit.burst(box.querySelector('.htower'), 14)
    await kit.wait(900)
    box.querySelector('.hpar').classList.remove('fly')
    if (i < total) return round()
    if (!lbl) {
      const el = $(`<div class="hreward"><span class="ic">${kit.IC(tips ? 'kurieri' : 'domofon')}</span><b>${tips ? 'Все посылки дома' : 'Дверь открыта'}</b><small>${tips ? `Чаевые: ${coins} ₾` : `Звонков без ошибки подряд: ${streak}`}</small></div>`)
      box.append(el); kit.fx.win(); kit.burst(el.querySelector('.ic'), 18)
      await kit.wait(1600)
    } else await kit.wait(250)
    kit.unfill(stage); done()
  }
  try { window.__scene = Object.assign(window.__scene ?? {}, { pose: () => `addr ${phase} typed=${typed}`, state: () => ({ i, phase, typed, coins }) }) } catch {}
  round()
}

export const MECHANICS: ModuleMechanics = { furnishLevel, addressLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
const pick = list => list[Math.floor(Math.random() * list.length)]
export const RECALL: Record<string, (kit: Kit) => Part> = {
  furnishOne: kit => Object.assign((stage, lbl, done) => furnishLevel(kit)(stage, { asks: [pick([{ thing: 'magida', room: 'kitchen' }, { thing: 'satsoli', room: 'bedroom' }, { thing: 'magida', big: false, room: 'room' }])], lbl }, done), { mech: 'furnishLevel' }),
  addressOne: kit => Object.assign((stage, lbl, done) => addressLevel(kit)(stage, { calls: [pick([{ apt: 12 }, { apt: 5 }, { apt: 9 }])], mode: 'apt', lbl }, done), { mech: 'addressLevel' }),
}
