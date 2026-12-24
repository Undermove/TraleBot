// @ts-nocheck
// accordionLevel — «Гармошка» (план B2, шаг 2, раздел 1.3). Гармошка в лапах Бомборы сжата — видна короткая фраза; ученик
// растягивает её, в щели между мехами вставляет «который…» и играет: фраза оживает на сцене буквально. Неверных сцен нет,
// есть нелепые. Режимы: where — куда встанет складка; swap — три фразы и три складки, чужая складка даёт книгу, которую
// выпили через трубочку; form — какое слово «который» сыграет заказ; build — собрать складку из кусков.
// twist — раз за игру внутри застрял кот: гармошку надо прокачать, а унесённое слово поставить заново. Сцены — folds.ts.
import type { Kit, Lbl } from '../../lessonkit/types'
import { catBody, bomboraHead } from '../../lessonkit/puppets'
import { PLACES, SWAPS, FORMS, BUILDS, FORM_RU, DATA } from './data'

export interface AccordionOpts {
  rounds: number
  mode: 'where' | 'swap' | 'form' | 'build'
  /** Какие задания: where и build — id; form — 'wait' (кто кого) или 'three' (делает, на нём, сделал); swap — 'things' | 'places' | 'party'. */
  set?: string
  only?: string[]
  /** Заказ голосом, а не фотографией. */
  act?: 'text' | 'ear'
  twist?: boolean
  ru?: boolean
  hint?: boolean
  lbl?: Lbl
}
const W = (k) => DATA.PHRASES[k] ?? DATA.WORDS[k]
const mix = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1])
const PARTY = [SWAPS.find((x) => x.id === 'lady'), SWAPS.find((x) => x.id === 'opener'), SWAPS.find((x) => x.id === 'chair')]
/** Общая часть хвостов: «ძაღლს ელოდება» и «ძაღლი ელოდება» → «ძაღლ_ ელოდება». */
// Что вышло, если складка попала не к той вещи: «зонт, который я вчера купил»
export function mixRu(row, f) {
  const [thing] = row.noun.split(','), link = f.noun.split(', ')[1]
  if (row.set === 'people' || f.set === 'people') return `${thing} — ${f.does}!`
  const she = thing === 'книга', what = link === 'который' || link === 'которую' ? (!she ? 'который' : f.id === 'cake' ? 'которая' : 'которую') : link
  return `${thing}, ${what} ${f.does}!`
}
export function blankTail(tails) {
  const ws = tails.map((t) => t.split(' '))
  if (ws.some((w) => w.length !== ws[0].length) || ws.some((w) => w[w.length - 1] !== ws[0][w.length - 1])) return '…'
  return ws[0].map((w, i) => { if (ws.every((x) => x[i] === w)) return w; let k = 0; while (ws.every((x) => x[i][k] === w[k])) k++; return w.slice(0, k) + '_' }).join(' ')
}
const relOf = (fold) => fold.split(' ')[0]
const REL = { things: ['რომელიც', 'რომელსაც', 'რომელმაც'], places: ['რომელშიც', 'რომელზეც', 'სადაც'], party: ['რომელსაც', 'რომელმაც', 'რომელზეც'] }

export const accordionLevel = (kit: Kit) => (stage: HTMLElement, o: AccordionOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, haptic } = kit
  let alive = true
  kit.onReset(() => { alive = false; (window as any).__accordion = null })
  kit.fill(stage); stage.classList.add('rw-ac')
  const head = $('<div class="round rw-head"></div>')
  const show = $(`<div class="rw-show"><div class="rw-scene"></div><button class="rw-order" hidden aria-label="Заказ"></button><div class="rw-cap" hidden></div></div>`)
  const acc = $(`<div class="rw-acc shut"><div class="cap l" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="bel"></div><button class="cap r" aria-label="Растянуть гармошку"><i></i><i></i><i></i><i></i></button></div>`)
  const ctl = $('<div class="rw-ctl"></div>')
  stage.replaceChildren(head, show, acc, ctl)
  const sceneEl = show.querySelector('.rw-scene'), orderEl = show.querySelector('.rw-order'), capEl = show.querySelector('.rw-cap')
  const bel = acc.querySelector('.bel'), handle = acc.querySelector('.cap.r')
  let F = null, r = 0, played = 0, streak = 0, busy = true, first = !!o.hint, clean = true, cur = null, st = {}, twisted = false
  const setHead = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Сыграно: <b>${played}</b> из ${list.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const list = plan()

  /* ── задания ── */
  function plan() {
    const n = o.rounds
    const cyc = (a) => { const out = []; while (out.length < n) out.push(...mix(a)); return out.slice(0, n) }
    if (o.mode === 'where') {
      const a = PLACES.filter((x) => !o.only || o.only.includes(x.id)), k = Math.floor(Math.random() * 2)
      return cyc(a).map((t, i) => ({ t, want: (i + k) % 2 }))
    }
    if (o.mode === 'form') {
      const a = FORMS.filter((x) => x.set === (o.set ?? 'wait') && (!o.only || o.only.includes(x.id))), k = Math.floor(Math.random() * 3)
      return cyc(a).map((t, i) => ({ t, want: (i + k) % t.forms.length }))
    }
    if (o.mode === 'build') return cyc(BUILDS.filter((x) => !o.only || o.only.includes(x.id))).map((t) => ({ t }))
    const sets = (o.set ?? 'things').split('+')
    return Array.from({ length: n }, (_, i) => {
      const set = sets[i % sets.length]
      const all = set === 'party' ? PARTY : SWAPS.filter((x) => x.set === set)
      // по кругу: каждый раз другая тройка
      const drop = (i + kit.lessonNo()) % all.length
      return { set, rows: mix(all.length > 3 ? all.filter((_, j) => j !== drop) : all) }
    })
  }
  const scene = (id) => F.SCENES[id] ?? ''
  const panel = (rows, folds) => `<div class="rw-three">${rows.map((x, i) => `<div class="p${folds[i] && folds[i] !== x.id ? ' odd' : ''}">${folds[i] ? F.swapScene(cur.set === 'party' ? 'people' : x.set, x.id, folds[i]) : ''}</div>`).join('')}</div>`
  const chord = (ok = true) => { if (ok) [262, 330, 392, 523].forEach((f, i) => later(() => kit.tone(f, 0.42, 'sawtooth', 0.018), i * 55)); else { kit.tone(420, 0.34, 'sawtooth', 0.035, 190); later(() => kit.tone(300, 0.3, 'sawtooth', 0.03, 120), 160) } }
  const wheeze = () => kit.tone(170, 0.3, 'sawtooth', 0.016, 250)
  const caption = (h) => { capEl.hidden = !h; capEl.innerHTML = h || '' }
  const publish = (x) => { (window as any).__accordion = { r, mode: o.mode, ...x } }
  const clearGo = () => stage.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go'))
  const setOpen = (v) => { acc.classList.toggle('shut', !v); acc.classList.toggle('open', v) }

  import('./folds').then((m) => { if (!alive) return; F = m; setHead(); round() })

  /* ── раунд ── */
  function round() {
    if (!alive) return
    untip(); unghost(); clean = true; cur = list[r]; busy = true
    st = { stage: 'order', put: null, folds: [], got: 0 }
    acc.className = 'rw-acc shut' + (o.mode === 'swap' ? ' multi' : ''); caption('')
    ctl.innerHTML = ''; drawBellows()
    setHead(); order()
  }
  /** Заказ: фото нужной сцены на полторы секунды или фраза на слух. */
  const wantKey = () => (o.mode === 'where' ? cur.t.ends[cur.want].key : o.mode === 'form' ? cur.t.forms[cur.want].key : cur.t?.key)
  const wantHtml = () => (o.mode === 'where' ? scene(cur.t.ends[cur.want].scene) : o.mode === 'form' ? scene(cur.t.forms[cur.want].scene) : o.mode === 'build' ? scene(cur.t.scene) : panel(cur.rows, cur.rows.map((x) => x.id)))
  function order() {
    const ear = o.act === 'ear' && o.mode !== 'swap'
    if (ear) {
      sceneEl.innerHTML = `<button class="rw-ear" aria-label="Послушать заказ">${kit.EAR}<span>Заказ голосом</span></button>`
      const say = () => kit.say(wantKey()); sceneEl.querySelector('.rw-ear').onclick = say; say()
      orderEl.hidden = false; orderEl.className = 'rw-order ear'; orderEl.innerHTML = kit.EAR; orderEl.onclick = say
      later(ready, 900); return
    }
    sceneEl.innerHTML = `<div class="rw-photo">${wantHtml()}<span class="lab">Заказ</span></div>`
    orderEl.hidden = true
    later(() => {
      if (!alive) return
      orderEl.hidden = false; orderEl.className = 'rw-order'; orderEl.innerHTML = `${wantHtml()}<span>Заказ</span>`
      orderEl.onclick = () => { orderEl.classList.toggle('big') }
      sceneEl.innerHTML = '<div class="rw-empty"><span>Сцена ждёт музыку</span></div>'
      ready()
    }, kit.reduced() ? 1200 : 1700)
  }
  function ready() {
    if (!alive) return
    if (o.twist && !twisted && r === Math.min(1, list.length - 1)) { stuck(); return }
    st.stage = 'pull'; busy = false; clearGo(); handle.setAttribute('data-go', '1'); acc.classList.add('ask')
    ctl.innerHTML = '<div class="rw-wait">Растяни гармошку за правый край</div>'
    publish({ step: 'pull' })
    if (first) later(() => alive && st.stage === 'pull' && ghost(handle), 500)
  }
  function pull() {
    if (busy || st.stage !== 'pull') return
    unghost(); untip(); acc.classList.remove('ask'); setOpen(true); wheeze(); haptic('pop'); st.stage = 'fold'
    drawBellows(); drawCtl()
  }
  let skip = 0 // после протяжки браузер пришлёт ещё и нажатие — его пропускаем
  handle.onclick = (e) => { if (e.isTrusted && Date.now() - skip < 80) return; if (st.stage === 'stuck') pump(); else if (st.stage === 'pull') pull(); else if (st.stage === 'play' && !busy) play() }
  // край можно тянуть пальцем: вправо — раскрыть, влево — сыграть
  let drag = null
  handle.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, d: 0 }; handle.setPointerCapture?.(e.pointerId) })
  handle.addEventListener('pointermove', (e) => { if (!drag) return; drag.d = e.clientX - drag.x; if (!kit.reduced()) acc.style.setProperty('--pull', Math.max(-26, Math.min(26, drag.d)) + 'px') })
  const end = () => { const d = drag; drag = null; acc.style.removeProperty('--pull'); if (d && Math.abs(d.d) > 24) { handle.click(); skip = Date.now() } }
  handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', () => { drag = null; acc.style.removeProperty('--pull') })

  /* ── меха: фраза и щели ── */
  const w = (t, c = '') => `<b class="${c}" lang="ka">${t}</b>`
  const gap = (id, html = '') => `<button class="rw-gap${html ? ' full' : ''}" data-gap="${id}">${html || '<i></i>'}</button>`
  const foldW = (f) => `<span class="fw" lang="ka"><em>${relOf(f)}</em> ${f.split(' ').slice(1).join(' ')}</span>`
  function drawBellows() {
    const open = acc.classList.contains('open')
    if (o.mode === 'where') {
      const t = cur.t, n = t.base.length
      bel.innerHTML = `<div class="line">${t.base.map((x, i) => {
        const e = t.ends.findIndex((y) => y.at === i)
        const here = open && e >= 0
        const comma = here && st.put === e
        return w(x + (comma ? ',' : i === n - 1 && !(comma) ? (open && st.put === null ? '' : '.') : '')) + (here ? gap(e, comma ? foldW(t.fold + (i === n - 1 ? '.' : ',')) : '') : '')
      }).join(' ')}</div>`
    } else if (o.mode === 'swap') {
      bel.innerHTML = cur.rows.map((x, i) => { const f = st.folds[i] && SWAPS.find((y) => y.id === st.folds[i]); return `<div class="line">${w(x.head + (f ? ',' : ''))}${open ? gap(i, f ? foldW(f.fold + ',') : '') : ''}${w(x.tail + '.')}</div>` }).join('')
    } else if (o.mode === 'form') {
      const f = st.put !== null ? cur.t.forms[st.put] : null
      bel.innerHTML = `<div class="line">${w(cur.t.head + (open ? ',' : cur.t.set === 'three' ? '.' : ''))}${open ? gap(0, f ? `<span class="fw" lang="ka"><em>${f.form}</em></span>` : '') + w(f ? f.tail : blankTail(cur.t.forms.map((y) => y.tail)), 'tail') : ''}</div>`
    } else {
      const t = cur.t
      bel.innerHTML = `<div class="line">${w(t.head + (open ? ',' : t.tail ? '' : '.'))}${open ? t.pieces.map((p, i) => gap(i, i < st.got ? `<span class="fw" lang="ka">${i ? p : `<em>${p}</em>`}${t.tail && i === t.pieces.length - 1 ? ',' : ''}</span>` : '')).join('') : ''}${t.tail ? w(t.tail + '.') : ''}</div>`
    }
    bel.querySelectorAll('.rw-gap').forEach((b) => { b.onclick = () => onGap(+b.dataset.gap) })
    bel.classList.toggle('long', bel.textContent.length > 40)
  }
  /* ── поднос ── */
  const playBtn = () => { st.stage = 'play'; clearGo(); ctl.innerHTML = '<button class="rw-play" data-go="1">Сжать и сыграть</button>'; ctl.querySelector('button').onclick = () => play(); acc.classList.add('ask') }
  function drawCtl() {
    clearGo(); busy = false; st.stage = 'fold'
    if (o.mode === 'where') {
      ctl.innerHTML = `<button class="rw-fold" lang="ka">${foldW(cur.t.fold)}${(o.ru && r === 0) || !clean ? `<small>${cur.t.ru}</small>` : ''}</button><div class="rw-note">В какую щель вставить складку?</div>`
      const b = ctl.querySelector('.rw-fold')
      kit.draggable(b, { targets: () => [...bel.querySelectorAll('.rw-gap')], drop: (t) => onGap(+t.closest('.rw-gap').dataset.gap), tap: () => { tip(b, 'Теперь тапни щель в гармошке — или тяни складку туда', 'above') } })
      bel.querySelector(`[data-gap="${cur.want}"]`)?.setAttribute('data-go', '1')
      publish({ step: 'gap', gap: cur.want })
      if (first) later(() => { if (alive && st.stage === 'fold' && !busy) ghost(b, bel.querySelector('.rw-gap')) }, 400)
    } else if (o.mode === 'swap') {
      const left = (st.order ??= mix(cur.rows.map((x) => x.id))).filter((id) => !st.folds.includes(id))
      ctl.innerHTML = `<div class="rw-folds">${left.map((id) => `<button class="rw-fold" data-f="${id}" lang="ka">${foldW(SWAPS.find((x) => x.id === id).fold)}${(o.ru && r === 0) || !clean ? `<small>${SWAPS.find((x) => x.id === id).does}</small>` : ''}</button>`).join('')}</div>`
      const go = cur.rows.findIndex((_, i) => !st.folds[i])
      if (st.sel && !left.includes(st.sel)) st.sel = null
      const wantF = cur.rows[go]?.id
      ctl.querySelectorAll('.rw-fold').forEach((b) => {
        const id = b.dataset.f
        b.classList.toggle('sel', st.sel === id)
        kit.draggable(b, { targets: () => [...bel.querySelectorAll('.rw-gap:not(.full)')], drop: (t) => { st.sel = id; onGap(+t.closest('.rw-gap').dataset.gap) }, tap: () => { st.sel = id; fx.tick(); drawCtl() } })
        if (id === wantF && st.sel !== wantF) b.setAttribute('data-go', '1')
      })
      if (st.sel === wantF) bel.querySelector(`[data-gap="${go}"]`)?.setAttribute('data-go', '1')
      publish({ step: 'fold', want: wantF, gap: go })
      if (first && !st.folds.length) later(() => { if (alive && st.stage === 'fold') ghost(ctl.querySelector(`[data-f="${wantF}"]`), bel.querySelector(`[data-gap="${go}"]`)) }, 400)
      if (go < 0) playBtn()
    } else if (o.mode === 'form') {
      const fs = (st.order ??= mix(cur.t.forms.map((_, i) => i)))
      ctl.innerHTML = `<div class="rw-folds row">${fs.map((i) => `<button class="rw-fold f" data-f="${i}"><b lang="ka">${cur.t.forms[i].form}</b><small>${(o.ru && r === 0) || !clean ? FORM_RU[cur.t.forms[i].form].split(',')[0] : cyr(cur.t.forms[i].form)}</small></button>`).join('')}</div>`
      ctl.querySelectorAll('.rw-fold').forEach((b) => {
        const i = +b.dataset.f, put = () => { if (busy) return; unghost(); untip(); st.put = i; first = false; fx.tick(); haptic('snap'); drawBellows(); playBtn(); again() }
        kit.draggable(b, { targets: () => [bel], drop: put, tap: put })
        if (i === cur.want) b.setAttribute('data-go', '1')
      })
      publish({ step: 'form', form: cur.t.forms[cur.want].form })
      if (first) later(() => { if (alive && st.stage === 'fold') tip(bel, 'Какое слово сыграет заказ?', 'above') }, 300)
    } else {
      const t = cur.t, tiles = (st.order ??= mix([...t.pieces, t.trap]))
      ctl.innerHTML = `<div class="rw-folds row">${tiles.map((x) => `<button class="rw-fold f${t.pieces.slice(0, st.got).includes(x) ? ' used' : ''}" data-p="${x}"><b lang="ka">${x}</b><small>${cyr(x)}</small></button>`).join('')}</div>`
      ctl.querySelectorAll('.rw-fold:not(.used)').forEach((b) => {
        const x = b.dataset.p, put = () => piece(x, b)
        kit.draggable(b, { targets: () => [bel], drop: put, tap: put })
        if (x === t.pieces[st.got]) b.setAttribute('data-go', '1')
      })
      publish({ step: 'build', want: t.pieces[st.got] })
    }
  }
  /** До игры выбор можно поменять. */
  function again() {
    const b = $('<button class="rw-back">Поменять</button>')
    b.onclick = () => { if (busy) return; acc.classList.remove('ask'); if (o.mode === 'swap') st.folds = []; else st.put = null; st.sel = null; drawBellows(); drawCtl() }
    ctl.append(b)
  }
  function onGap(i) {
    if (busy || (st.stage !== 'fold' && st.stage !== 'play')) return
    unghost(); untip()
    if (o.mode === 'where') { st.put = i; first = false; fx.tick(); haptic('snap'); wheeze(); drawBellows(); playBtn(); again() }
    else if (o.mode === 'swap') {
      if (st.folds[i]) { st.folds[i] = undefined; st.sel = null; acc.classList.remove('ask'); fx.drop(); drawBellows(); drawCtl(); return }
      if (!st.sel) { tip(ctl, 'Сначала выбери складку внизу', 'above'); return }
      st.folds[i] = st.sel; st.sel = null; first = false; fx.tick(); haptic('snap'); wheeze(); drawBellows()
      if (cur.rows.every((_, k) => st.folds[k])) { playBtn(); again() } else drawCtl()
    }
  }
  /** Сборка складки: лишнее «который» вылетает с неприличным звуком, кот пригибается. */
  async function piece(x, b) {
    if (busy) return
    unghost(); untip()
    const t = cur.t, want = t.pieces[st.got]
    if (x !== want) {
      busy = true; clean = false; streak = 0; setHead(); clearGo()
      fx.bad(); haptic('bad'); [150, 118, 140, 96].forEach((f, i) => later(() => kit.tone(f, 0.11, 'sawtooth', 0.05), i * 70))
      acc.classList.add('burp'); later(() => acc.classList.remove('burp'), 700)
      sceneEl.innerHTML = `<div class="rw-duck">${catBody('surprised')}<span class="fly" lang="ka">${x}</span></div>`
      tip(bel, x === t.trap ? `<b lang="ka">${x}</b> — ${FORM_RU[x]}. Здесь «чей?» — <b lang="ka">რომლის</b>` : 'Этот кусок позже: сначала «чей», потом что', 'above')
      await kit.wait(1900); if (!alive) return
      untip(); sceneEl.innerHTML = '<div class="rw-empty"><span>Сцена ждёт музыку</span></div>'; drawCtl(); return
    }
    st.got++; first = false; fx.tick(); haptic('snap'); wheeze(); drawBellows()
    if (st.got === t.pieces.length) playBtn(); else drawCtl()
  }

  /* ── сыграть ── */
  const okNow = () => (o.mode === 'where' ? st.put === cur.want : o.mode === 'form' ? st.put === cur.want : o.mode === 'swap' ? cur.rows.every((x, i) => st.folds[i] === x.id) : true)
  async function play() {
    if (busy || st.stage !== 'play') return
    busy = true; clearGo(); untip(); acc.classList.remove('ask'); ctl.innerHTML = ''
    const ok = okNow()
    acc.classList.add('squeeze'); chord(ok)
    await kit.wait(420); if (!alive) return
    acc.classList.remove('squeeze')
    if (ok) await good(); else await bad()
  }
  async function good() {
    const k = o.mode === 'swap' ? null : o.mode === 'build' ? cur.t.key : wantKey()
    sceneEl.innerHTML = wantHtml(); sceneEl.classList.remove('live'); void sceneEl.offsetWidth; sceneEl.classList.add('live'); orderEl.hidden = true
    fx.ok(); haptic('good'); played++; streak = clean ? streak + 1 : 0; setHead(); kit.burst(sceneEl, 10)
    if (streak && streak % 3 === 0) { head.classList.remove('hot'); void head.offsetWidth; head.classList.add('hot') }
    if (o.mode === 'swap') {
      // три фразы звучат по очереди, их сцены подпрыгивают
      const ps = [...sceneEl.querySelectorAll('.p')], ls = [...bel.querySelectorAll('.line')]
      for (let i = 0; i < cur.rows.length; i++) { if (!alive) return; ps[i]?.classList.add('now'); ls[i]?.classList.add('now'); caption(W(cur.rows[i].key).ru); kit.say(cur.rows[i].key); await kit.wait(1900); ps[i]?.classList.remove('now'); ls[i]?.classList.remove('now') }
      if (!alive) return
      after(null); return
    }
    kit.say(k); caption(W(k).ru)
    await kit.wait(1100); if (!alive) return
    const alts = o.mode === 'where' ? [1 - cur.want] : o.mode === 'form' ? cur.t.forms.map((_, i) => i).filter((i) => i !== cur.want) : []
    after(alts)
  }
  /** «А наоборот?» — второй вариант без счёта. */
  function after(alts) {
    busy = false; st.stage = 'after'
    ctl.innerHTML = `<div class="rw-end">${alts?.length ? `<button class="rw-alt">${o.mode === 'form' && alts.length > 1 ? 'А с другим словом?' : 'А наоборот?'}</button>` : ''}<button class="rw-next" data-go="1">Дальше</button></div>`
    publish({ step: 'next' })
    const alt = ctl.querySelector('.rw-alt'); let i = 0
    if (alt) alt.onclick = () => {
      const x = alts[i++ % alts.length], k = o.mode === 'where' ? cur.t.ends[x] : cur.t.forms[x]
      st.put = x; drawBellows(); chord(); sceneEl.innerHTML = scene(k.scene); sceneEl.classList.remove('live'); void sceneEl.offsetWidth; sceneEl.classList.add('live')
      caption(W(k.key).ru); kit.say(k.key); haptic('pop')
    }
    ctl.querySelector('.rw-next').onclick = () => { if (busy) return; busy = true; r++; if (r < list.length) round(); else finale() }
  }
  async function bad() {
    clean = false; streak = 0; setHead(); fx.bad(); haptic('bad'); shake(acc)
    // сцена честно играет то, что вышло; рядом — фото заказа
    let got = '', html = ''
    if (o.mode === 'where') { const e = cur.t.ends[st.put]; html = scene(e.scene); got = W(e.key).ru } else if (o.mode === 'form') { const e = cur.t.forms[st.put]; html = scene(e.scene); got = W(e.key).ru } else {
      html = panel(cur.rows, st.folds); const i = cur.rows.findIndex((x, k) => st.folds[k] !== x.id); const f = SWAPS.find((x) => x.id === st.folds[i]); got = mixRu(cur.rows[i], f)
    }
    sceneEl.innerHTML = html; sceneEl.classList.remove('live'); void sceneEl.offsetWidth; sceneEl.classList.add('live')
    caption(`Вышло: ${/^[А-ЯЁ](?!ино)/.test(got) ? got[0].toLowerCase() + got.slice(1) : got}`)
    if (o.act === 'ear' && o.mode !== 'swap') { later(() => alive && kit.say(wantKey()), 900) } else { orderEl.hidden = false; orderEl.classList.add('blink') }
    await kit.wait(2300); if (!alive) return
    orderEl.classList.remove('blink')
    // всё возвращается на поднос, перевод открыт; в «трёх фразах» верные складки остаются
    if (o.mode === 'swap') st.folds = cur.rows.map((x, i) => (st.folds[i] === x.id ? x.id : undefined)); else st.put = null
    drawBellows(); drawCtl()
  }

  /* ── сюрприз: внутри спал кот ── */
  function stuck() {
    twisted = true; st.stage = 'stuck'; st.pump = 0; busy = false; clearGo()
    acc.classList.add('stuck', 'ask'); handle.setAttribute('data-go', '1')
    bel.insertAdjacentHTML('beforeend', '<div class="rw-lump" aria-hidden="true"></div>')
    ctl.innerHTML = '<div class="rw-wait">Меха застряли! Качай за край — раз, два, три</div>'
    publish({ step: 'stuck' })
  }
  async function pump() {
    if (busy) return
    st.pump++; acc.classList.remove('puff'); void acc.offsetWidth; acc.classList.add('puff'); kit.tone(120 + st.pump * 40, 0.16, 'sawtooth', 0.03, 200); haptic('pop')
    if (st.pump < 3) return
    busy = true; clearGo(); acc.classList.remove('stuck', 'ask', 'puff'); unghost()
    const rel = o.mode === 'where' ? cur.t.fold.split(' ')[0] : o.mode === 'swap' ? relOf(cur.rows[0].fold) : cur.t.forms[0].tail.split(' ').pop()
    const pool = o.mode === 'form' ? ['ელოდება', 'ხატავს', 'ეძებს'] : o.mode === 'swap' ? REL[cur.set] : REL.things
    bel.innerHTML = `<div class="rw-popcat">${catBody('surprised')}<span lang="ka">${rel}</span></div>`; setOpen(true)
    kit.tone(760, 0.12, 'square', 0.04); later(() => kit.tone(980, 0.16, 'square', 0.035), 120); fx.level()
    await kit.wait(1500); if (!alive) return
    // кот ушёл со словом: поставить его заново
    const full = o.mode === 'where' ? cur.t.fold : o.mode === 'swap' ? `${cur.rows[0].head}, ${cur.rows[0].fold}` : `${cur.t.head}, ${cur.t.forms[0].form} ${cur.t.forms[0].tail}`
    const [a, b] = [full.slice(0, full.indexOf(rel)), full.slice(full.indexOf(rel) + rel.length)]
    const ru = o.mode === 'where' ? cur.t.ru : o.mode === 'swap' ? `${cur.rows[0].noun} ${cur.rows[0].does}` : W(cur.t.forms[0].key).ru
    bel.innerHTML = `<div class="line">${a.trim() ? w(a.trim()) : ''}${gap(9)}${b.trim() ? w(b.trim()) : ''}</div>`
    caption(`Кот унёс слово! «${ru}»`)
    ctl.innerHTML = `<div class="rw-folds row">${mix(pool.slice(0, 3)).map((x) => `<button class="rw-fold f" data-p="${x}"${x === rel ? ' data-go="1"' : ''}><b lang="ka">${x}</b><small>${cyr(x)}</small></button>`).join('')}</div>`
    publish({ step: 'word', want: rel }); busy = false
    ctl.querySelectorAll('.rw-fold').forEach((q) => { q.onclick = async () => {
      if (busy) return
      const x = q.dataset.p
      if (x !== rel) { clean = false; fx.bad(); haptic('bad'); shake(q); tip(q, `<b lang="ka">${x}</b> — «${FORM_RU[x] ?? W(x === 'ელოდება' ? 'w_cat' : x === 'ხატავს' ? 'draw' : 's_girl').ru}». Нужно: «${ru}»`, 'above'); return }
      busy = true; untip(); clearGo(); fx.ok(); haptic('good')
      bel.querySelector('.rw-gap').outerHTML = `<span class="fw" lang="ka"><em>${rel}</em></span>`
      await kit.wait(700); if (!alive) return
      caption(''); setOpen(false); drawBellows(); st.stage = 'pull'; ready()
    } })
  }
  async function finale() {
    untip(); clearGo(); publish({ step: 'end' }); caption('')
    orderEl.hidden = true
    sceneEl.innerHTML = `<div class="rw-bow"><div class="b"><svg viewBox="0 0 200 200" aria-hidden="true">${bomboraHead('cheer')}</svg></div><div class="c">${catBody('cheer')}</div></div>`
    ctl.innerHTML = '<div class="rw-wait big">Бомбора кланяется, кот требует ещё</div>'
    acc.classList.add('dance');[392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => later(() => kit.tone(f, 0.16, 'sawtooth', 0.02), i * 130))
    await kit.wait(1500); if (!alive) return
    ;(window as any).__accordion = null
    fx.level(); later(done, 300)
  }
}
