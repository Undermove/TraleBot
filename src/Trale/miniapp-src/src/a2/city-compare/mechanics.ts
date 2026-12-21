// @ts-nocheck — механики рисуют DOM и водят сцену; подписи параметров — в интерфейсах ScaleOpts и TowerOpts ниже.
// Новые механики модуля «Что лучше?» (план, раздел 2): scaleLevel «Весы на рынке», towerLevel «Выше всех».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё нужное она берёт из kit, поэтому её могут
// запустить и другие модули (recall.use('city-compare.<имя>', opts)). Холст рынка (scene.ts) грузится лениво.
import type { Kit, Lbl, Mechanic, ModuleMechanics, Part } from '../../lessonkit/types'
import { bomboraBody } from '../../lessonkit/puppets'
import { DATA, GOOD_WORD, PRICE, THAN } from './data'
import './city-compare.css'

/** Раунд весов. more: на левой чаше base, ученик кладёт на правую то, что ask (dz — дороже, ia — дешевле,
 *  big — больше, small — меньше). than: ключ фразы THAN — ученик кладёт обе вещи: что «უფრო» — влево, что «…ზე» — вправо. */
export interface ScaleRound { base?: string; ask?: 'dz' | 'ia' | 'big' | 'small'; than?: string; tray?: string[] }
export interface ScaleOpts { rounds: ScaleRound[]; ear?: boolean; fuse?: boolean; lbl?: Lbl }
/** Раунд башни: ask — ключ слова или фразы (звучит), cands — картинки кандидатов, right — верная картинка,
 *  tags — подписи под кандидатами (цена), size — масштаб картинки кандидата (города разного размера). */
export interface TowerRound { ask: string; cands: string[]; right: string; tags?: Record<string, string>; size?: Record<string, number> }
export interface TowerOpts { rounds: TowerRound[]; ear?: boolean; fuse?: boolean; lbl?: Lbl }

const PH = DATA.PHRASES
const textOf = (kit, key) => PH[key] ?? kit.W(key)
// вес арбузов: размер на весах
const WEIGHT = { melon_s: 2, melon_m: 5, melon_l: 9 }
const valOf = k => PRICE[k] ?? WEIGHT[k] ?? 0
const isMelon = k => k in WEIGHT
const ASK_KEY = { dz: 'uproDzviri', ia: 'uproIapi', big: 'uproDidi', small: 'uproPatara' }
const priceLbl = k => (PRICE[k] != null ? `${PRICE[k]} ₾` : '')
const goodRu = (kit, k) => (GOOD_WORD[k] ? kit.W(GOOD_WORD[k]).ru : isMelon(k) ? 'арбуз' : k)

/** Поддон для раунда «больше / меньше»: одна верная вещь и две с другой стороны (строго), без равных. */
export function trayFor(r: ScaleRound): string[] {
  if (r.tray) return r.tray
  const b = valOf(r.base), melons = isMelon(r.base)
  const pool = (melons ? Object.keys(WEIGHT) : Object.keys(PRICE)).filter(k => k !== r.base && valOf(k) !== b)
  const good = pool.filter(k => (r.ask === 'dz' || r.ask === 'big' ? valOf(k) > b : valOf(k) < b))
  const bad = pool.filter(k => !good.includes(k))
  return [good[0], ...bad.slice(0, 2)].filter(Boolean)
}
export const rightOf = (r: ScaleRound) => { const b = valOf(r.base); return trayFor(r).find(k => (r.ask === 'dz' || r.ask === 'big' ? valOf(k) > b : valOf(k) < b)) }

// Рынок грузится отдельным куском: холст не попадает в общий бандл
export function mountMarket(kit, host) {
  let M = null, dead = false
  const ready = import('./scene').then(m => {
    if (dead || !host.isConnected) return null
    M = m.makeMarket(host, { lesson: kit.lessonNo() + 1, reduced: kit.reduced(), tone: kit.tone })
    try { window.__scene = Object.assign(window.__scene ?? {}, { market: M, pose: () => JSON.stringify(M.state()), state: () => M.state() }) } catch {}
    return M
  })
  const kill = () => { if (dead) return; dead = true; M?.destroy(); M = null }
  kit.onReset(kill)
  return { ready, kill, dead: () => dead }
}

/* ───────── scaleLevel «Весы на рынке» ─────────
   Нино говорит «უფრო ძვირი» — на левой чаше уже лежит чай (3 ₾), ученик тащит с прилавка то, что дороже, на правую чашу.
   Вещь падает с отскоком, коромысло качается на пружине и встаёт по ценам; верно — монеты в банку, серия зажигает
   гирлянду. Ошибка — весы перекашивает «не туда», вещь улетает обратно. Режим than: целая фраза «ყავა უფრო ძვირია
   ჩაიზე», у чаш таблички «უფრო» и «ზე» — что с чем сравнивают, решает хвостик ზე. */
export const scaleLevel: Mechanic<ScaleOpts> = (kit: Kit) => (stage, o, done) => {
  const { rounds, ear, fuse, lbl } = o
  const $ = kit.$
  stage.replaceChildren(); kit.fill(stage)
  const root = $(`<div class="cc-sc"></div>`)
  const head = $(`<div class="round"></div>`)
  const spk = kit.speaker(0)
  const bar = $(`<div class="fuse"${fuse ? '' : ' hidden'}><i></i></div>`)
  const host = $(`<div class="cc-host"><button class="cc-pan" data-side="l" aria-label="Левая чаша"></button><button class="cc-pan" data-side="r" aria-label="Правая чаша"></button>
    <span class="cc-sign" data-side="l" hidden></span><span class="cc-sign" data-side="r" hidden></span></div>`)
  const tray = $(`<div class="cc-tray"></div>`)
  root.append(head, spk.el, bar, host, tray); stage.append(root)
  const panEl = { l: host.querySelector('.cc-pan[data-side="l"]'), r: host.querySelector('.cc-pan[data-side="r"]') }
  const signEl = { l: host.querySelector('.cc-sign[data-side="l"]'), r: host.querySelector('.cc-sign[data-side="r"]') }
  const MM = mountMarket(kit, host)
  const total = rounds.length
  let i = 0, streak = 0, M = null, R = null, busy = true, first = true, picked = null, timer = 0, lastXY = null, best = 0

  const count = () => { head.innerHTML = `${lbl ? lbl() : `Покупатель ${Math.min(i + 1, total)} из ${total}`}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const place = () => {
    if (!M) return
    const p = M.pans()
    for (const s of ['l', 'r']) {
      const P = p[s], el = panEl[s], sg = signEl[s]
      Object.assign(el.style, { left: `${P.x - P.r - 6}px`, top: `${P.y - P.r * 1.6}px`, width: `${P.r * 2 + 12}px`, height: `${P.r * 2.1}px` })
      Object.assign(sg.style, { left: `${P.x}px`, top: `${P.y + P.r * 0.6 + 4}px` })
    }
  }
  const stop = () => { clearInterval(timer); timer = 0; bar.classList.remove('low') }
  const startFuse = () => {
    stop(); if (!fuse) return
    let left = 1; const ms = 10000
    timer = kit.every(() => { if (busy) return; left -= 100 / ms; bar.firstElementChild.style.transform = `scaleX(${Math.max(0, left)})`; if (left < 0.3) bar.classList.add('low'); if (left <= 0) { stop(); kit.fx.bad(); kit.say(R.key); kit.tip(spk.el, 'Покупатель ждёт — послушай ещё раз', 'below'); startFuse() } }, 100)
  }
  // куда класть вещь k в этом раунде
  const sideOf = k => (R.than ? (k === R.th.a ? 'l' : k === R.th.b ? 'r' : null) : k === R.right ? 'r' : null)
  const next = () => (R.than ? (R.done.l ? (R.done.r ? null : R.th.b) : R.th.a) : R.right)
  const markGo = () => {
    root.querySelectorAll('[data-go]').forEach(e => e.removeAttribute('data-go'))
    if (busy || !R) return
    const k = next(); if (!k) return
    if (R.than && picked === k) panEl[sideOf(k)].dataset.go = '1'
    else tray.querySelector(`.cc-good[data-k="${k}"]`)?.setAttribute('data-go', '1')
  }
  function round() {
    if (MM.dead()) return
    busy = true; stop(); kit.untip(); kit.unghost(); picked = null; count()
    const r = rounds[i]
    M.take('l'); M.take('r')
    if (r.than) {
      const th = THAN[r.than]
      const extra = r.tray?.[0] ?? ['bread', 'cheese', 'milk', 'fruit'].find(k => k !== th.a && k !== th.b)
      R = { than: true, th, key: r.than, t: textOf(kit, r.than), cards: kit.shuffle([th.a, th.b, extra]), done: { l: false, r: false } }
      signEl.l.innerHTML = `<b lang="ka">უფრო</b>`; signEl.r.innerHTML = `<b lang="ka">…ზე</b>`
      signEl.l.hidden = false; signEl.r.hidden = false
    } else {
      R = { than: false, base: r.base, ask: r.ask, key: ASK_KEY[r.ask], cards: kit.shuffle(trayFor(r)), right: rightOf(r) }
      R.t = textOf(kit, R.key)
      signEl.l.hidden = true; signEl.r.hidden = true
      // старые вещи уходят с чаш, потом на пустую левую чашу ложится товар покупателя
      const base = r.base
      kit.later(() => { if (!MM.dead() && R && !R.than) M.put('l', kit.IC(base), valOf(base), priceLbl(base)) }, 280)
    }
    tray.replaceChildren(...R.cards.map(k => {
      const el = $(`<button class="cc-good" data-k="${k}" aria-label="${goodRu(kit, k)}"><span class="ic">${kit.IC(k)}</span>${priceLbl(k) ? `<small>${priceLbl(k)}</small>` : ''}</button>`)
      const xy = e => { lastXY = [e.clientX, e.clientY] }
      el.addEventListener('pointerdown', xy); el.addEventListener('pointermove', xy)
      kit.draggable(el, {
        targets: () => [panEl.l, panEl.r],
        tap: () => tapGood(el, k),
        drop: t => drop(el, k, t.dataset.side),
      })
      return el
    }))
    root.dataset.need = JSON.stringify(R.than ? { l: R.th.a, r: R.th.b } : { r: R.right })
    spk.set(R.t.ka, R.than ? '' : 'на правую чашу', R.key, { hide: !!ear })
    busy = false; markGo(); startFuse()
    if (first && !lbl) {
      first = false
      kit.later(() => {
        if (busy || picked || MM.dead()) return
        const k = next(), el = tray.querySelector(`.cc-good[data-k="${k}"]`)
        kit.ghost(el, panEl[sideOf(k)])
        kit.tip(spk.el, R.than ? 'Что «უფრო» — на левую чашу, что с ზე — на правую' : ear ? 'Слушай: дороже или дешевле? Положи на правую чашу' : 'Перетащи на правую чашу то, о чём говорят', 'below')
      }, 700)
    }
  }
  function tapGood(el, k) {
    if (busy || !R) return
    kit.unghost(); kit.untip()
    if (!R.than) return drop(el, k, 'r')
    if (sideOf(k) && R.done[sideOf(k)]) return
    picked = k
    tray.querySelectorAll('.cc-good').forEach(x => x.classList.toggle('sel', x === el))
    kit.fx.pick(); markGo()
  }
  panEl.l.onclick = () => panTap('l'); panEl.r.onclick = () => panTap('r')
  function panTap(side) {
    if (busy || !R) return
    if (!picked) { kit.tip(tray, 'Сначала выбери вещь на прилавке', 'above'); return }
    drop(tray.querySelector(`.cc-good[data-k="${picked}"]`), picked, side)
  }
  async function drop(el, k, side) {
    if (busy || !R || !el) return
    kit.unghost(); kit.untip()
    if (!R.than && side !== 'r') { kit.tip(spk.el, 'На левой чаше уже лежит товар. Клади на правую', 'below'); return }
    if (R.than && R.done[side]) return
    busy = true; markGo()
    el.classList.add('used')
    await M.put(side, kit.IC(k), valOf(k), priceLbl(k))
    if (MM.dead()) return
    if (sideOf(k) !== side) return wrong(el, k, side)
    kit.fx.ok(); M.bloom(side)
    if (R.than) {
      R.done[side] = true; picked = null
      if (!(R.done.l && R.done.r)) { busy = false; markGo(); return }
    }
    success()
  }
  async function wrong(el, k, side) {
    streak = 0; count(); kit.fx.bad(); M.wobble(); kit.shake(tray)
    spk.reveal(R.t.ka); spk.ru(R.t.ru)
    let why
    if (R.than) {
      const want = sideOf(k)
      why = !want ? `«${goodRu(kit, k)}» во фразе нет. Слушай: <b lang="ka">${R.t.ka}</b>`
        : want === 'r' ? `«${goodRu(kit, k)}» — с хвостиком <b lang="ka">ზე</b>: с ним сравнивают. Ему — правая чаша`
          : `«${goodRu(kit, k)}» — без <b lang="ka">ზე</b>: о нём и говорят «<b lang="ka">უფრო</b>». Ему — левая чаша`
    } else {
      const w = { dz: 'дороже', ia: 'дешевле', big: 'больше', small: 'меньше' }[R.ask]
      why = `Весы показали: «${goodRu(kit, k)}» не ${w}. <b lang="ka">${R.t.ka}</b> — ${R.t.ru}`
    }
    kit.tip(spk.el, why, 'below'); kit.say(R.key)
    await kit.wait(900)
    if (MM.dead()) return
    M.take(side); if (!R.than) M.settle()
    el.classList.remove('used', 'sel'); picked = null
    busy = false; markGo()
  }
  async function success() {
    stop(); streak++; best = Math.max(best, streak); i++; count()
    spk.reveal(R.t.ka); spk.ru(R.t.ru)
    if (R.than) kit.say(R.key)
    M.coins(1 + Math.min(streak, 3)); if (streak >= 3) M.lights(true)
    await kit.wait(R.than ? 1500 : 1000)
    if (MM.dead()) return
    R = null
    if (i < total) return round()
    if (!lbl) {
      const el = $(`<div class="cc-reward"><span class="ic">${kit.IC('scale')}</span><b>Весы в порядке</b><small>Покупателей: ${total} · лучшая серия ×${best}</small></div>`)
      host.append(el); kit.fx.win(); kit.burst(el.querySelector('.ic'), 18)
      await M.party()
      await kit.wait(700)
    } else await kit.wait(250)
    MM.kill(); kit.unfill(stage); done()
  }
  const ro = new ResizeObserver(() => place())
  ro.observe(host); kit.onReset(() => ro.disconnect())
  MM.ready.then(m => {
    if (!m) return
    M = m
    kit.later(() => { place(); round() }, 60)
    try { window.__scene.do = () => { if (busy || !R) return false; root.querySelector('[data-go]')?.click(); return true } } catch {}
  })
}

/* ───────── towerLevel «Выше всех» ─────────
   На улице стоят 2–4 кандидата: дома разной высоты, арбузы, товары с ценниками, хачапури со звёздами. Голос: «უფრო მაღალი»,
   «ყველაზე იაფი», «საუკეთესო». Ученик тащит флажок на того, о ком сказали (или нажимает на него). Верно — флажок
   встаёт на крышу, в башне Бомборы прибавляется этаж, Бомбора поднимается выше; в конце — флаг на вершине и конфетти. */
export const towerLevel: Mechanic<TowerOpts> = (kit: Kit) => (stage, o, done) => {
  const { rounds, ear, fuse, lbl } = o
  const $ = kit.$
  stage.replaceChildren(); kit.fill(stage)
  const root = $(`<div class="cc-tw"></div>`)
  const head = $(`<div class="round"></div>`)
  const spk = kit.speaker(1)
  const bar = $(`<div class="fuse"${fuse ? '' : ' hidden'}><i></i></div>`)
  const field = $(`<div class="cc-field"><div class="cc-street"></div><div class="cc-stack"><i class="cc-goal"></i><div class="cc-blocks"></div><div class="cc-bomb">${bomboraBody('happy')}</div><i class="cc-ground"></i></div>
    <button class="cc-flag" aria-label="Флажок"><svg viewBox="0 0 40 56" aria-hidden="true"><path d="M8 54 V4" stroke="#3A2412" stroke-width="3" stroke-linecap="round"/><path d="M9 5 L36 13 L9 22 Z" fill="#E01A3C" stroke="#3A2412" stroke-width="2" stroke-linejoin="round"/></svg></button></div>`)
  root.append(head, spk.el, bar, field); stage.append(root)
  const street = field.querySelector('.cc-street'), blocks = field.querySelector('.cc-blocks'), bomb = field.querySelector('.cc-bomb'), flag = field.querySelector('.cc-flag')
  const total = rounds.length
  let i = 0, streak = 0, R = null, busy = true, first = true, timer = 0, floors = 0, best = 0
  // высота этажа: башня из всех раундов как раз дорастает до вершины столбика
  const stackEl = field.querySelector('.cc-stack')
  const sizeTower = () => {
    const h = stackEl.clientHeight, bh = Math.max(10, Math.min(64, (h - Math.min(150, h * 0.4) - 30) / Math.max(total, 1)))
    stackEl.style.setProperty('--bh', `${bh}px`); stackEl.style.setProperty('--total', String(total))
  }
  const tro = new ResizeObserver(sizeTower); tro.observe(stackEl); kit.onReset(() => tro.disconnect())
  sizeTower()
  const count = () => { head.innerHTML = `${lbl ? lbl() : `Флажок ${Math.min(i + 1, total)} из ${total}`}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const stop = () => { clearInterval(timer); timer = 0; bar.classList.remove('low') }
  const startFuse = () => {
    stop(); if (!fuse) return
    let left = 1; const ms = 9000
    timer = kit.every(() => { if (busy) return; left -= 100 / ms; bar.firstElementChild.style.transform = `scaleX(${Math.max(0, left)})`; if (left < 0.3) bar.classList.add('low'); if (left <= 0) { stop(); kit.fx.bad(); kit.say(R.ask); kit.tip(spk.el, 'Не успел — слушай ещё раз', 'below'); startFuse() } }, 100)
  }
  const markGo = () => {
    root.querySelectorAll('[data-go]').forEach(e => e.removeAttribute('data-go'))
    if (busy || !R) return
    street.querySelector('.cc-cand.right')?.setAttribute('data-go', '1')
  }
  function round() {
    busy = true; stop(); kit.untip(); kit.unghost(); count()
    const r = rounds[i]
    R = { ...r, t: textOf(kit, r.ask) }
    street.replaceChildren(...r.cands.map(c => {
      const sz = r.size?.[c] ?? 1
      const el = $(`<button class="cc-cand${c === r.right ? ' right' : ''}" data-c="${c}" aria-label="вариант ${r.cands.indexOf(c) + 1}"><span class="ic" style="--s:${sz}">${kit.IC(c)}</span>${r.tags?.[c] ? `<small>${r.tags[c]}</small>` : ''}</button>`)
      el.onclick = () => choose(el, c)
      return el
    }))
    street.style.setProperty('--n', String(r.cands.length))
    root.dataset.need = JSON.stringify({ right: r.right })
    spk.set(R.t.ka, '', r.ask, { hide: !!ear })
    flag.classList.remove('gone')
    busy = false; markGo(); startFuse()
    if (first && !lbl) {
      first = false
      kit.later(() => { if (busy) return; kit.ghost(flag, street.querySelector('.cc-cand.right')); kit.tip(spk.el, ear ? 'Слушай и поставь флажок' : 'Поставь флажок на того, о ком говорят', 'below') }, 700)
    }
  }
  kit.draggable(flag, {
    targets: () => [...street.querySelectorAll('.cc-cand')],
    tap: () => { kit.tip(spk.el, 'Нажми на того, о ком говорят, или перетащи флажок', 'below') },
    drop: t => choose(t, t.dataset.c),
  })
  function choose(el, c) {
    if (busy || !R) return
    kit.unghost(); kit.untip()
    if (c !== R.right) {
      streak = 0; count(); kit.fx.bad(); kit.shake(el)
      spk.reveal(R.t.ka); spk.ru(R.t.ru)
      kit.tip(spk.el, `Не этот. <b lang="ka">${R.t.ka}</b> — ${R.t.ru}`, 'below'); kit.say(R.ask)
      return
    }
    success(el)
  }
  async function success(el) {
    busy = true; stop(); markGo()
    streak++; best = Math.max(best, streak); i++; count(); floors++
    spk.reveal(R.t.ka); spk.ru(R.t.ru)
    kit.fx.ok(); el.classList.add('won'); flag.classList.add('gone')
    el.insertAdjacentHTML('beforeend', `<i class="cc-pin"><svg viewBox="0 0 40 56" aria-hidden="true"><path d="M8 54 V4" stroke="#3A2412" stroke-width="3" stroke-linecap="round"/><path d="M9 5 L36 13 L9 22 Z" fill="#E01A3C" stroke="#3A2412" stroke-width="2" stroke-linejoin="round"/></svg></i>`)
    // этаж падает в башню, Бомбора запрыгивает на него; за серию от трёх — золотой этаж
    // цвета этажей: коричневый через один (рубин, коричневый, зелёный, коричневый, кремовый, коричневый…) — соседние этажи
    // никогда не складываются в полосы флага; золото — только звёздочка серии на этаже, а не цвет этажа
    const FLOOR = ['#C0213F', '#8C5A31', '#2E8B57', '#8C5A31', '#F3E3C0', '#8C5A31']
    const b = $(`<i class="cc-block${streak >= 3 ? ' gold' : ''}" style="--c:${FLOOR[(floors - 1) % FLOOR.length]}"></i>`)
    blocks.prepend(b)
    bomb.style.setProperty('--up', String(floors))
    bomb.classList.remove('hop'); void bomb.offsetWidth; bomb.classList.add('hop')
    kit.tone(330 + floors * 60, 0.14, 'triangle', 0.09)
    if (streak >= 3) { kit.burst(bomb, 14); kit.tone(990, 0.12, 'triangle', 0.07, 1320) }
    await kit.wait(1000)
    R = null
    if (i < total) return round()
    if (!lbl) {
      bomb.classList.add('top')
      const el2 = $(`<div class="cc-reward"><span class="ic">${kit.IC('flag')}</span><b>Флаг на вершине</b><small>Этажей в башне: ${floors} · лучшая серия ×${best}</small></div>`)
      field.append(el2); kit.fx.win(); kit.confetti(); kit.burst(el2.querySelector('.ic'), 18)
      await kit.wait(1800)
    } else await kit.wait(250)
    kit.unfill(stage); done()
  }
  try { window.__scene = Object.assign(window.__scene ?? {}, { pose: () => `tower ${floors}`, state: () => ({ i, floors, streak }) }) } catch {}
  round()
}

export const MECHANICS: ModuleMechanics = { scaleLevel, towerLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
const pick = list => list[Math.floor(Math.random() * list.length)]
export const RECALL: Record<string, (kit: Kit) => Part> = {
  scaleOne: kit => Object.assign((stage, lbl, done) => scaleLevel(kit)(stage, { rounds: [pick([{ base: 'tea', ask: 'dz' }, { base: 'wine', ask: 'ia' }, { than: 'kavaChaize' }])], lbl }, done), { mech: 'scaleLevel' }),
  towerOne: kit => Object.assign((stage, lbl, done) => towerLevel(kit)(stage, { rounds: [pick([{ ask: 'yvMaghali', cands: ['tw_2', 'tw_6', 'tw_4'], right: 'tw_6' }, { ask: 'uproDidi', cands: ['melon_s', 'melon_l'], right: 'melon_l' }])], lbl }, done), { mech: 'towerLevel' }),
}
