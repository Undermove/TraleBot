// «Кошачий суд» (courtLevel): дело меняется с каждым ходом, театр теней переигрывает его на глазах у двенадцати голубей.
// witness — поставь фигурку туда, где она была по словам свидетеля; object — гусь кричит, бей лапой: «не согласен» или «это ничего
// не значит»; proof — веди лупой по тёмным фото и отдай судье нужное; twist — немой повтор, собери, что оказалось; speech — последнее слово.
import type { Kit } from '../../lessonkit/types'
import { createCourt } from './courtScene'
import { CASES, SPOTS, whyPaw, whyPhoto, whySpot, type Act, type Build, type Claim, type Proof, type Witness } from './cases'
import type { CourtOpts } from './mechanics'
import { photo } from './art'
import { THINGS } from './things'
import { FACE } from './faces'
import { svgOf } from './sprites'
import { DATA } from './data'
import './mind-debate.css'

const FIN: Record<string, string> = { cake: 'Бомбора покраснел, голуби простили', key: 'Ключ нашёлся в дырявом кармане', window: 'Нино просто проветривала', cheese: 'А свидетель-то облизывается!', fish: 'Рыба всё время лежала в холодильнике' }

/** Вопрос дела — фраза данных, а не слово набора. */
const QUESTION = Object.fromEntries(Object.values(CASES).map((K) => [K.id, DATA.PHRASES[K.ask]]))

export const courtLevel = (kit: Kit) => (stage: HTMLElement, o: CourtOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, haptic } = kit
  let alive = true
  kit.onReset(() => { alive = false })
  const W = (k: string) => kit.W(k)
  kit.fill(stage)
  const root = $(`<div class="db-ct"><div class="round db-head"></div><div class="db-scene"></div><div class="db-ask"></div><div class="db-tray"></div></div>`)
  stage.replaceChildren(root)
  const q = (x: string) => root.querySelector<HTMLElement>(x)!
  const head = q('.db-head'), host = q('.db-scene'), ask = q('.db-ask'), tray = q('.db-tray')
  const court = createCourt(host, { reduced: kit.reduced(), fx })
  kit.onReset(() => court.destroy())

  /** Что на экране театра: открытое лупой фото или пропажа дела. */
  const show = (svg: string | null, cls = '') => {
    host.querySelector('.db-screen')?.remove()
    if (!svg) return
    const [x, y, w, h] = court.screen(); host.append($(`<div class="db-screen ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${svg}</div>`))
  }
  type Step = { act: Act; i: number }
  let c = 0, at = 0, steps: Step[] = [], doneSteps = 0, streak = 0, busy = true, first = !!o.hint
  const plan = (id: string): Step[] => o.acts.flatMap((act) => {
    const K = CASES[id], n = act === 'witness' ? K.witness.length : act === 'object' ? K.claims.length : act === 'speech' ? K.speech.length : 1
    return Array.from({ length: n }, (_, i) => ({ act, i }))
  })
  const total = o.cases.reduce((n, id) => n + plan(id).length, 0)
  const votes = () => Math.round(2 + (10 * doneSteps) / total)
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Голуби за кота: <b>${votes()}</b> из 12${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const up1 = (s: string) => s[0].toUpperCase() + s.slice(1)
  const face = (k: keyof typeof FACE) => `<span class="db-face">${FACE[k]}</span>`
  /** Фраза с голосом: на слух — вместо текста «слушай», текст открывает ошибка. */
  const phrase = (k: string, who: keyof typeof FACE, sub: string, ear = !!o.ear) => {
    const w = W(k)
    ask.innerHTML = `${face(who)}<span class="db-ph"><small>${sub}</small><b lang="ka" ${ear ? 'hidden' : ''}>${w.ka}</b>${ear ? '<b class="db-hush">Слушай!</b>' : ''}${o.ru ? `<small class="ru">${up1(w.ru)}</small>` : ''}</span><button class="db-ear ear" aria-label="Послушать ещё раз">${kit.EAR}</button>`
    q('.db-ear').onclick = () => kit.say(k)
    kit.say(k)
  }
  const reveal = () => { const b = ask.querySelector<HTMLElement>('b[lang="ka"][hidden]'); if (b) { b.hidden = false; ask.querySelector('.db-hush')?.remove() } }
  const yes = () => { streak++; doneSteps++; fx.ok(); haptic('good'); court.votes(votes()); score(); if (streak % 3 === 0) { court.wave(); [330, 392, 494, 587].forEach((f, i) => later(() => kit.tone(f, 0.28, 'sine', 0.05), i * 90)) } }
  const no = (html: string) => { streak = 0; score(); reveal(); court.votes(votes(), true); tip(tray, html, 'above') }
  const miss = () => { fx.bad(); haptic('bad') }
  const knock = () => { kit.tone(150, 0.12, 'square', 0.05); later(() => kit.tone(130, 0.12, 'square', 0.05), 130) }

  /* ── свидетель ── */
  function witness(w: Witness) {
    court.witness(w.spots, w.fig)
    phrase(w.say, 'dog', w.open ? 'Открой то, что было открыто' : 'Поставь фигурку, как сказано')
    const fig = $(`<button class="db-fig" aria-label="Фигурка">${w.open ? kit.IC('disagree') : svgOf(w.fig)}</button>`)
    tray.replaceChildren(fig)
    const spots = w.spots.map((id, i) => {
      const [x, y, ww, h] = court.rect(i), b = $(`<button class="db-spot" data-spot="${id}" aria-label="${SPOTS[id].to}" style="left:${x}px;top:${y}px;width:${ww}px;height:${h}px"></button>`)
      if (id === w.at) b.dataset.go = '1'; else b.dataset.w = '1'
      b.onclick = () => void put(i)
      host.append(b); return b
    })
    kit.draggable(fig, { targets: () => spots, drop: (t) => void put(spots.indexOf(t as HTMLElement)), tap: () => { shake(fig); tip(fig, w.open ? 'Тащи лапу к тому, что было открыто' : 'Тащи в театр теней или нажми на место', 'above') } })
    if (first) later(() => { if (alive && !busy) { ghost(fig, spots[w.spots.indexOf(w.at)]); tip(fig, 'Тащи фигурку в театр теней', 'above') } }, 700)
    busy = false
    async function put(i: number) {
      if (busy || i < 0) return
      busy = true; untip(); unghost(); fig.classList.add('gone'); fx.drop(); haptic('snap')
      const id = w.spots[i], ok = id === w.at
      if (ok) { spots.forEach((s) => s.remove()); yes() } else { later(() => { if (alive) { miss(); kit.tone(700, 0.4, 'triangle', 0.05, 160) } }, 220) }
      await court.place(i, ok, w.open && (ok || id !== 'table'))
      if (!alive) return
      if (ok) { first = false; reveal(); await say(w.say); next(); return }
      fig.classList.remove('gone'); no(whySpot(w, id)); busy = false
    }
  }
  /** Верно: показать перевод и дать дослушать. */
  async function say(k: string, ms = 900) {
    const sub = ask.querySelector('.db-ph')
    if (sub && !sub.querySelector('.ru')) sub.insertAdjacentHTML('beforeend', `<small class="ru">${up1(W(k).ru)}</small>`)
    tray.innerHTML = `<div class="db-tr"><small>${cyr(W(k).ka)}</small></div>`
    await kit.wait(ms)
  }
  /* ── гусь ── */
  function object(cl: Claim) {
    court.goose('talk'); phrase(cl.say, 'goose', 'Гусь-прокурор кричит:')
    kit.tone(420, 0.12, 'sawtooth', 0.025, 300); later(() => kit.tone(400, 0.16, 'sawtooth', 0.025, 280), 170)
    const paws = (['disagree', 'nothing'] as const).map((k) => {
      const b = $(`<button class="db-paw" data-k="${k}"><i>${kit.IC('ep_paw')}</i><b lang="ka">${W(k).ka}</b>${o.ru ? `<small>${W(k).ru}</small>` : ''}</button>`)
      if (k === cl.paw) b.dataset.go = '1'; else b.dataset.w = '1'
      let t0 = 0
      const up = () => b.classList.remove('up')
      // держишь — лапа поднимается, отпускаешь — бах по столу
      b.addEventListener('pointerdown', () => { t0 = performance.now(); b.classList.add('up'); kit.tone(200, 0.5, 'triangle', 0.03, 620) })
      b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up)
      b.onclick = () => { up(); void hit(k, b, performance.now() - t0 > 260) }
      return b
    })
    tray.replaceChildren(...kit.shuffle(paws))
    if (first) later(() => { if (alive && !busy) tip(tray, 'Держи лапу и отпусти. Гусь врёт — первая, болтает не о том — вторая'.replace('первая', `<b lang="ka">${W('disagree').ka}</b>`).replace('вторая', `<b lang="ka">${W('nothing').ka}</b>`), 'above') }, 600)
    busy = false
    async function hit(k: 'disagree' | 'nothing', b: HTMLElement, held: boolean) {
      if (busy) return
      busy = true; untip(); knock(); haptic('snap'); b.classList.add('slam'); if (held) shake(host)
      const ok = k === cl.paw
      if (ok) { paws.forEach((p) => delete p.dataset.go); yes(); kit.say(k) } else miss()
      await court.slam(ok, k)
      if (!alive) return
      b.classList.remove('slam')
      if (!ok) { no(whyPaw(cl)); busy = false; return }
      first = false; reveal(); court.goose('calm'); await say(cl.say, 700); next()
    }
  }
  /* ── улика ── */
  function proof(p: Proof) {
    court.clear(); show(THINGS.lens, 'ask'); phrase(p.say, 'judge', 'Судья просит улику')
    const row = $('<div class="db-photos"></div>')
    const all = kit.shuffle([p.ok, ...p.others]).map((x) => {
      const pic = photo(x.a, x.b), b = $(`<button class="db-photo" data-k="${x.a}-${x.b}" aria-label="Фото"><span class="dim">${pic}</span><span class="lit">${pic}</span></button>`)
      if (x === p.ok) b.dataset.go = '1'; else b.dataset.w = '1'
      b.onclick = () => { if (busy) return; if (!b.classList.contains('open')) { row.querySelectorAll('.open').forEach((e) => e.classList.remove('open')); b.classList.add('open'); show(photo(x.a, x.b)); fx.pick(); haptic('tap'); return } void give(x === p.ok, b, x) }
      return b
    })
    row.append(...all)
    row.addEventListener('pointermove', (e) => all.forEach((b) => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', `${e.clientX - r.left}px`); b.style.setProperty('--my', `${e.clientY - r.top}px`) }))
    row.addEventListener('pointerleave', () => all.forEach((b) => b.style.setProperty('--mx', '-99px')))
    tray.replaceChildren(row)
    if (first) later(() => { if (alive && !busy) tip(tray, 'Нажми на фото — откроется. Нажми ещё раз — отдашь судье', 'above') }, 600)
    busy = false
    async function give(ok: boolean, b: HTMLElement, x: { a: string; b: string }) {
      busy = true; untip(); b.classList.add('gone'); fx.drop()
      if (ok) { delete b.dataset.go; later(() => { if (alive) knock() }, 260); yes() } else later(() => { if (alive) { miss(); [0, 130, 260].forEach((t) => later(() => kit.tone(240, 0.06, 'square', 0.03), t)) } }, 320)
      show(null); await court.proof(ok)
      if (!alive) return
      if (!ok) { no(whyPhoto(p, x)); b.remove(); busy = false; return }
      first = false; reveal(); await say(p.say); next()
    }
  }
  /* ── собери фразу ── */
  function build(b: Build, twist: boolean, K: (typeof CASES)[string]) {
    const w = W(b.say), words = w.ka.split(' '), got = new Set<number>()
    if (twist) court.replay(K.replay)
    const line = () => words.map((x, i) => (got.has(i) ? `<b class="in" lang="ka">${x}</b>` : `<i style="width:${Math.max(34, Math.min(96, x.length * 9.500))}px"></i>`)).join(' ')
    ask.innerHTML = `${face(twist ? 'judge' : 'cat')}<span class="db-ph"><small>${twist ? 'Смотри на тени. Что оказалось?' : `Последнее слово: «${w.ru}»`}</small><span class="db-line">${line()}</span></span>`
    if (twist) [523, 466, 392].forEach((f, i) => later(() => kit.tone(f, 0.22, 'sine', 0.04), i * 160))
    const tiles = kit.shuffle([...words.map((t, i) => ({ t, i })), ...b.traps.map((x) => ({ t: x.t, i: -1 }))]).map(({ t, i }) => {
      const el = $(`<button class="db-tile word" data-k="${t}"><b lang="ka">${t}</b></button>`)
      if (i < 0) el.dataset.w = '1'; else el.dataset.i = String(i)
      kit.draggable(el, { targets: () => [ask], drop: () => void put(el, t, i), tap: () => void put(el, t, i) })
      return el
    })
    tray.replaceChildren(...tiles)
    const mark = () => { tiles.forEach((t) => delete t.dataset.go); const g = tiles.find((t) => t.dataset.i && !got.has(+t.dataset.i)); if (g) g.dataset.go = '1' }
    mark(); busy = false
    async function put(el: HTMLElement, t: string, i: number) {
      if (busy || el.classList.contains('gone')) return
      untip(); el.classList.add('gone'); fx.drop()
      if (i >= 0) {
        got.add(i); q('.db-line').innerHTML = line(); haptic('snap'); kit.tone(330 + got.size * 70, 0.1, 'triangle', 0.05); mark()
        if (got.size < words.length) return
        busy = true; yes(); kit.say(b.say)
        if (twist) { kit.tone(200, 0.5, 'triangle', 0.05, 900); await court.light() } else await kit.wait(700)
        if (!alive) return
        await say(b.say, 1000); if (alive) next()
        return
      }
      const x = b.traps.find((y) => y.t === t)!
      busy = true; miss(); kit.tone(520, 0.3, 'triangle', 0.05, 180)
      if (x.hero) await court.hero(x.hero); else await kit.wait(260)
      if (!alive) return
      no(x.why); el.remove(); busy = false
    }
  }

  async function open() {
    const K = CASES[o.cases[c]]
    steps = plan(K.id); at = 0; score(); court.votes(votes()); court.clear(); court.goose('calm'); show(THINGS[K.pic], 'ask')
    const P = QUESTION[K.id]
    ask.innerHTML = `${face('judge')}<span class="db-ph"><small>Судья стучит половником</small><b lang="ka">${P.ka}</b><small class="ru">${up1(P.ru)}</small></span>`
    tray.innerHTML = ''; knock(); kit.say(K.ask)
    await kit.wait(1700); if (alive) next(true)
  }
  function next(start = false) {
    if (!alive) return
    if (!start) at++
    busy = true; untip(); show(null)
    const K = CASES[o.cases[c]], s = steps[at]
    if (s) {
      court.goose('calm')
      if (s.act === 'witness') witness(K.witness[s.i]); else if (s.act === 'object') object(K.claims[s.i]); else if (s.act === 'proof') proof(K.proof); else build(s.act === 'twist' ? K.twist : K.speech[s.i], s.act === 'twist', K)
      return
    }
    void close(K.id)
  }
  async function close(id: string) {
    c++
    const all = c >= o.cases.length, told = o.acts.includes('twist')
    tray.innerHTML = ''; ask.innerHTML = `<b class="db-fin">${told ? FIN[id] : 'Дело движется!'}</b>`
    if (!all) { await kit.wait(1100); if (alive) void open(); return }
    fx.win(); knock(); await court.verdict()
    if (alive && o.credits) { ask.innerHTML = '<b class="db-fin">Кот машет: курс пройден!</b>'; await court.credits() }
    if (alive) done()
  }
  ;(window as unknown as Record<string, unknown>).__court = { state: () => ({ c, at, act: steps[at]?.act, busy, streak }), court }
  requestAnimationFrame(() => { if (alive) void open() })
}
