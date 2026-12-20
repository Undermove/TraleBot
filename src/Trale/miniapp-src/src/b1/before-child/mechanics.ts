// Новые механики модуля «В детстве» (план B1, раздел 5.2): albumLevel «Фотоальбом» и shutterLevel «Шторка раньше / теперь».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её смогут запустить и другие модули (recall.use('before-child.<имя>', opts)),
// и слова с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
// Сцена альбома (scene.ts) грузится отдельным куском, когда «Фотоальбом» открывается.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'
import { bomboraBody, bomboraRig, catBody } from '../../lessonkit/puppets'
import { photo } from '../../lessonkit/timeBadge'
import { SHUTTER, SHUTTER_CSS } from './pics'
import type { When } from './data'
import './before-child.css'

const ka = (s: string) => `<b lang="ka">${s}</b>`
const once = <T,>(fn: () => T) => { let v: T | undefined; return () => (v ??= fn()) }

/* ═════════ «Фотоальбом»: «тогда» — в альбом (выцветает в сепию), «сейчас» — на стол, «один раз» — в коробку ═════════ */
export interface AlbumOpts {
  /** Рука и подсказка на первой карточке — когда механика или её вариант новые. */
  hint?: boolean
  rounds: number
  /** text — фраза (с переводом при ru); ear — только звук; pic — картинка с меткой времени, фразу выбрать из двух. */
  mode?: 'text' | 'ear' | 'pic'
  /** Чьи карточки «тогда»: я, ты, он / она или вперемешку. */
  who?: 'me' | 'you' | 'he' | 'mix'
  /** Карточки приходят парами про одно дело: «тогда» и «сейчас». */
  pair?: boolean
  /** Фитиль: на каждую карточку — время. */
  fuse?: boolean
  /** Перевод под фразой. */
  ru?: boolean
  /** Коробка «один раз» (часть III): карточки ვითამაშე, წავედი — ни в альбом, ни на стол. */
  box?: boolean
  /** Свой набор карточек (ключи слов с полем when), иначе — всё, что подходит по who. */
  pool?: string[]
  lbl?: Lbl
}
/** Пары «тогда — сейчас» про одно дело. */
export const PAIRS: [string, string][] = [
  ['p_live_then', 'p_live_now'], ['p_village_then', 'p_village_now'], ['p_play_then', 'p_play_now'], ['p_sea_then', 'p_sea_now'],
  ['p_dog_then', 'p_dog_now'], ['p_book_then', 'p_book_now'], ['p_school_then', 'p_school_now'], ['p_read_then', 'p_read_now'],
  ['p_study_then', 'p_study_now'], ['p_cat_then', 'p_cat_now'], ['p_child_village', 'p_city_now'],
]
const twin = (k: string) => { for (const [a, b] of PAIRS) { if (a === k) return b; if (b === k) return a } return null }
// хвост «тогда» в глаголе: დი / და / დით — подсвечивается, когда ученик ошибся
const TAIL = /(დით|დათ|დი|და)$/
function marked(s: string, hot: boolean) {
  return s.split(' ').map((w) => {
    const m = TAIL.exec(w)
    return m && hot ? `${w.slice(0, m.index)}<u class="bc-tail">${m[1]}</u>` : w
  }).join(' ')
}

const albumLevel = (kit: Kit) => (stage: HTMLElement, o: AlbumOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic } = kit
  const W = (k: string) => kit.W(k)
  const mode = o.mode ?? 'text', who = o.who ?? 'me'
  let alive = true
  kit.onReset(() => { alive = false })

  // колода
  const all = Object.keys(kit.WORD).filter((k) => k.startsWith('p_') && W(k).when)
  const fits = (k: string) => {
    const w = W(k)
    if (w.when === 'once') return !!o.box
    if (w.when === 'now') return true
    if (who === 'mix') return true
    if (who === 'he') return w.who === 'he'
    return w.who === 'me' || w.who === 'we'
  }
  const pool = (o.pool ?? all).filter(fits)
  const cards: string[] = []
  if (o.pair) {
    const ps = kit.shuffle(PAIRS.filter(([a, b]) => pool.includes(a) && pool.includes(b)))
    for (let i = 0; cards.length < o.rounds; i++) { const [a, b] = ps[i % ps.length]; cards.push(...(Math.random() < 0.5 ? [a, b] : [b, a])) }
    cards.length = o.rounds
  } else {
    const nextT = kit.deck(pool.filter((k) => W(k).when === 'then')), nextN = kit.deck(pool.filter((k) => W(k).when === 'now')), nextO = kit.deck(pool.filter((k) => W(k).when === 'once'))
    const kinds: When[] = []
    for (let i = 0; i < o.rounds; i++) kinds.push(i % 2 ? 'now' : 'then')
    if (o.box && o.rounds > 2 && pool.some((k) => W(k).when === 'once')) { kinds[o.rounds - 2] = 'once'; if (o.rounds > 4) kinds[1] = 'once' }
    let prev = ''
    // первая карточка — «тогда» (её показывает рука), дальше вперемешку
    for (const kd of [kinds[0], ...kit.shuffle(kinds.slice(1))]) {
      const nx = kd === 'then' ? nextT : kd === 'now' ? nextN : nextO
      let k = nx(); if (k === prev) k = nx(); prev = k; cards.push(k)
    }
  }

  kit.fill(stage)
  const head = $(`<div class="round bc-al-head"></div>`)
  const top = $(`<div class="bc-al-top"></div>`)
  const desk = $(`<div class="bc-al-desk"><button class="bc-z album" data-z="album" aria-label="В альбом: тогда"><span class="cap">в альбом · тогда</span></button><button class="bc-z table" data-z="table" aria-label="На стол: сейчас"><span class="cap">на стол · сейчас</span></button></div>`)
  const box = o.box ? $(`<button class="bc-z once" data-z="once" aria-label="Один раз"><span class="bc-box" aria-hidden="true"></span><span class="cap">один раз — в коробку</span></button>`) : null
  stage.replaceChildren(head, top, desk, ...(box ? [box] : []))
  stage.classList.add('bc-al-stage')
  const zones = [...stage.querySelectorAll<HTMLElement>('.bc-z')]
  const cat = $(`<div class="bc-al-cat" aria-hidden="true">${catBody('happy')}</div>`)
  top.append(cat)

  let n = 0, inAlbum = 0, streak = 0, r = 0, first = !o.lbl && !!o.hint, busy = true, fuseT = 0
  const lessonPages = Math.min(15, kit.lessonNo() + 1)
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Фото в альбоме: <b>${inAlbum}</b>${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()
  const st = { page: 1, cards: 0 }
  ;(window as any).__album = st

  const sc = once(() => import('./scene').then(({ makeAlbumScene }) => {
    const s = makeAlbumScene(desk, { pages: lessonPages, reduced: kit.reduced(), frac: 0.66 })
    kit.onReset(() => s.destroy())
    return s
  }))
  void sc() // альбом на столе сразу, ещё до первой карточки

  const where = (k: string): 'album' | 'table' | 'once' => (W(k).when === 'then' ? 'album' : W(k).when === 'now' ? 'table' : 'once')
  const picOf = (k: string) => (W(k).pic ? kit.IC(String(W(k).pic)) : kit.IC(k))
  const photoOf = (k: string) => photo(picOf(k), 'bc-' + k)

  function show() {
    if (!alive) return
    untip(); unghost()
    const k = cards[r], w = W(k)
    const pic = mode === 'pic' ? (w.when === 'then' ? photoOf(k) : picOf(k)) : picOf(k)
    const card = $(`<div class="bc-card bc-${w.when} m-${mode}" data-want="${where(k)}" data-k="${k}">
      <span class="bc-card-pic">${pic}</span>
      <div class="bc-card-txt">${mode === 'ear' ? `<button class="ear loud" aria-label="Послушать">${kit.EAR}</button><span class="hidden-txt">Слушай: тогда или сейчас?</span>`
        : mode === 'pic' ? `<span class="hidden-txt">Какая фраза к фото?</span>`
        : `<b lang="ka">${w.ka}</b><span class="tr">${cyr(w.ka)}</span>`}
        <span class="ru"${o.ru ? '' : ' hidden'}>${w.ru}</span></div></div>`)
    top.querySelector('.bc-card')?.remove(); top.querySelector('.bc-chips')?.remove(); top.prepend(card)
    card.classList.add('in')
    const fz = o.fuse ? $(`<div class="fuse bc-fuse"><i></i></div>`) : null
    if (fz) card.append(fz)
    busy = false
    if (mode === 'ear') { card.querySelector<HTMLElement>('.ear')!.onclick = () => kit.say(k); later(() => kit.say(k), 250) }
    else if (mode === 'text') later(() => kit.say(k), 200)
    if (mode === 'pic') {
      // фразу к фото ученик выбирает сам из двух: «тогда» и «сейчас» про одно дело
      const other = twin(k) ?? kit.shuffle(pool.filter((x) => W(x).when !== w.when && W(x).when !== 'once'))[0]
      const chips = $(`<div class="bc-chips">${kit.shuffle([k, other]).map((x) => `<button class="bc-chip" data-w="${x}"${x === k ? ' data-go="1"' : ''}><b lang="ka">${W(x).ka}</b></button>`).join('')}</div>`)
      top.append(chips)
      chips.querySelectorAll<HTMLElement>('.bc-chip').forEach((c) => c.onclick = () => {
        if (busy) return
        if (c.dataset.w === k) { chips.remove(); reveal(card, k); kit.say(k); put(where(k), true) }
        else { fx.bad(); shake(c); haptic('bad'); tip(c, w.when === 'then' ? `На фото — старая карточка: ребёнок, тогда. Нужна фраза с хвостом ${ka('დი')}` : `Фото яркое — это сейчас. Без хвоста ${ka('დი')}`, 'above'); streak = 0; score() }
      })
      if (first) later(() => { const c = chips.querySelector<HTMLElement>('[data-go]'); if (c) { ghost(c); tip(chips, 'Старое фото — «тогда», яркое — «сейчас». Выбери фразу', 'above') } }, 600)
    } else {
      zones.forEach((z) => z.removeAttribute('data-go'))
      zones.find((z) => z.dataset.z === where(k))?.setAttribute('data-go', '1')
      kit.draggable(card, { targets: () => zones, drop: (z) => put((z as HTMLElement).dataset.z!), tap: () => { card.classList.toggle('lift'); fx.pick() } })
      if (first) later(() => { if (!alive) return; const z = zones.find((x) => x.dataset.z === where(k)); ghost(card, z); tip(card, W(k).when === 'then' ? 'Хвост დი — это тогда, подолгу. Тяни в альбом' : 'Без хвоста — сейчас. Тяни на стол', 'below') }, 700)
      else if (r === 0 && o.box) later(() => tip(box, 'Один раз — не тогда и не сейчас: в коробку', 'above'), 600)
    }
    first = false
    if (fz) startFuse(fz, card)
  }
  function startFuse(fz: HTMLElement, card: HTMLElement) {
    let left = 1; clearInterval(fuseT)
    fuseT = kit.every(() => {
      if (!card.isConnected || busy) { clearInterval(fuseT); return }
      left -= 0.012; (fz.firstElementChild as HTMLElement).style.transform = `scaleX(${Math.max(left, 0)})`
      fz.classList.toggle('low', left < 0.3)
      if (left <= 0) { clearInterval(fuseT); tip(card, 'Не успел — ещё раз', 'below'); fx.bad(); streak = 0; score(); startFuse(fz, card) }
    }, 100)
  }
  function reveal(card: HTMLElement, k: string, hot = false) {
    const w = W(k), t = card.querySelector('.bc-card-txt')!
    t.innerHTML = `<b lang="ka">${marked(w.ka, hot)}</b><span class="tr">${cyr(w.ka)}</span><span class="ru">${w.ru}</span>`
  }
  zones.forEach((z) => z.addEventListener('click', () => put(z.dataset.z!)))

  async function put(z: string, auto = false) {
    if (busy || !alive) return
    const k = cards[r], w = W(k), want = where(k)
    const card = top.querySelector<HTMLElement>('.bc-card')!
    untip(); unghost()
    if (z !== want) {
      fx.bad(); haptic('bad'); streak = 0; score()
      card.classList.remove('lift', 'back'); void card.offsetWidth; card.classList.add('back'); shake(card)
      reveal(card, k, true); card.querySelector('.ru')?.removeAttribute('hidden')
      cat.classList.remove('point'); void cat.offsetWidth; cat.classList.add('point')
      tip(card, w.when === 'then' ? `${ka('დი')} на конце — тогда, подолгу. Это в альбом`
        : w.when === 'now' ? `Хвоста ${ka('დი')} нет — это сейчас. Это на стол`
        : `${ka(w.ka.split(' ').pop()!)} — один раз. Не тогда и не сейчас: в коробку`, 'below')
      return
    }
    busy = true; clearInterval(fuseT)
    cat.classList.remove('point')
    fx.drop(); haptic('pop'); streak++; n++
    if (!auto && mode !== 'text') { reveal(card, k); kit.say(k) } else if (!auto && mode === 'text') reveal(card, k)
    const s = await sc(); if (!alive) return
    // карточка летит: в альбом — выцветая, на стол — цветной, в коробку — уменьшаясь
    const from = card.getBoundingClientRect(), base = stage.getBoundingClientRect(), dk = desk.getBoundingClientRect()
    const to = want === 'album' ? s.slot() : want === 'table' ? s.table() : null
    const fly = $(`<div class="bc-fly ${want}">${want === 'album' ? photoOf(k) : picOf(k)}</div>`)
    const pic = card.querySelector('.bc-card-pic')!.getBoundingClientRect()
    fly.style.left = pic.left - base.left + 'px'; fly.style.top = pic.top - base.top + 'px'; fly.style.width = pic.width + 'px'; fly.style.height = pic.height + 'px'
    stage.append(fly); card.classList.add('gone')
    void from
    const tx = to ? dk.left - base.left + to.x : box!.getBoundingClientRect().left - base.left + 20
    const ty = to ? dk.top - base.top + to.y : box!.getBoundingClientRect().top - base.top
    const tw = to ? to.w : 30
    requestAnimationFrame(() => { fly.style.transform = `translate(${tx - (pic.left - base.left)}px, ${ty - (pic.top - base.top)}px) scale(${tw / pic.width}) rotate(${want === 'table' ? 6 : -2}deg)`; fly.classList.add('go') })
    await kit.wait(kit.reduced() ? 0 : 560); if (!alive) return
    fly.remove()
    if (want === 'album') {
      inAlbum++; st.cards = inAlbum; s.place('album', photoOf(k), w.ka); fx.tick()
    } else if (want === 'table') { s.place('table', picOf(k)); fx.tick() }
    else { box!.classList.remove('got'); void box!.offsetWidth; box!.classList.add('got'); fx.tick() }
    fx.ok(); score()
    const anchor = want === 'once' ? box : desk
    burst(anchor, 8)
    r++
    // серия из трёх (или полный разворот) — лист переворачивается сам
    if (want === 'album' && (streak % 3 === 0 || (s as any).full())) { await kit.wait(500); if (!alive) return; await s.turn(); st.page++; kit.tone(1900, 0.05, 'sine', 0.05); kit.tone(2400, 0.05, 'sine', 0.04) }
    if (r < cards.length) later(show, 650)
    else {
      await kit.wait(500); if (!alive) return
      head.classList.add('fin')
      await s.close(inAlbum, kit.lessonNo() === 14 ? GROUP() : undefined)
      fx.level(); later(done, 900)
    }
  }
  show()
}

// общая фотография «как будто тогда»: Нино, Бомбора и кот (урок 15)
const GROUP = once(() => {
  const inner = (svg: string, x: number, y: number, w: number, h: number) => svg.replace(/^\s*<svg\b/, `<svg x="${x}" y="${y}" width="${w}" height="${h}"`)
  const nino = `<svg viewBox="0 0 40 60"><path d="M8 58q2-22 12-22t12 22z" fill="#E01A3C" stroke="#2A1F18" stroke-width="2.5"/><circle cx="20" cy="22" r="11" fill="#FBE3D2" stroke="#2A1F18" stroke-width="2.5"/><path d="M9 22q0-13 11-13t11 13q-4-7-11-7t-11 7z" fill="#3A2418" stroke="#2A1F18" stroke-width="2"/><circle cx="16.5" cy="23" r="1.4" fill="#2A1F18"/><circle cx="23.5" cy="23" r="1.4" fill="#2A1F18"/><path d="M17 27q3 2 6 0" fill="none" stroke="#2A1F18" stroke-width="1.6" stroke-linecap="round"/></svg>`
  const body = `<svg viewBox="0 0 120 96" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="96" fill="#E9D7B4"/><path d="M0 70h120v26H0z" fill="#C9B48A"/>${inner(bomboraBody('cheer'), 34, 6, 52, 88)}${inner(nino, 6, 24, 34, 70)}${inner(catBody('happy'), 84, 50, 32, 42)}</svg>`
  return photo(body, 'bc-group')
})

/* ═════════ «Шторка раньше / теперь» ═════════ */
export interface ShutterOpts {
  /** Рука и подсказка на первом ходе — когда механика или её вариант новые. */
  hint?: boolean
  rounds: number
  /** then — только «тогда»; now — только «сейчас»; both — обе строки, шторка сама уходит на другую сторону. */
  side?: 'then' | 'now' | 'both'
  /** Строку собрать из плиток (с ловушками), а не выбрать форму из трёх. */
  build?: boolean
  /** На слух: звучит фраза, ученик сам открывает ту сторону, о которой она. */
  ear?: boolean
  /** Перевод задания. */
  ru?: boolean
  /** Какие пары (ключи SHUTTER) брать. */
  sets?: string[]
  lbl?: Lbl
}
interface Half { key: string; frame: string[]; verb: string; ru: string }
interface ShSet { id: string; then: Half; now: Half; trap: string; noun?: [string, string] }
// Пары «раньше — теперь», все строки — из материала (ⓘ data.ts)
export const SH_SETS: ShSet[] = [
  { id: 'live', then: { key: 'p_live_then', frame: ['ადრე', 'სოფელში'], verb: 'ვცხოვრობდი', ru: 'Раньше я жил в деревне' }, now: { key: 'p_live_now', frame: ['ახლა', 'ქალაქში'], verb: 'ვცხოვრობ', ru: 'Теперь я живу в городе' }, trap: 'ვიცხოვრე', noun: ['სოფელში', 'სოფელი'] },
  { id: 'play', then: { key: 'p_play_then', frame: ['ყოველდღე', 'ეზოში'], verb: 'ვთამაშობდი', ru: 'Каждый день я играл во дворе' }, now: { key: 'p_play_now', frame: ['ეზოში'], verb: 'ვთამაშობ', ru: 'Я играю во дворе' }, trap: 'ვითამაშე' },
  { id: 'love', then: { key: 'p_sea_then', frame: ['ზღვა'], verb: 'მიყვარდა', ru: 'Я любил море' }, now: { key: 'p_sea_now', frame: ['ზღვა'], verb: 'მიყვარს', ru: 'Я люблю море' }, trap: 'უყვარდა' },
  { id: 'pet', then: { key: 'p_dog_then', frame: ['ძაღლი'], verb: 'მყავდა', ru: 'У меня была собака' }, now: { key: 'p_cat_now', frame: ['ახლა', 'კატა'], verb: 'მყავს', ru: 'Теперь у меня кот' }, trap: 'მქონდა' },
  { id: 'read', then: { key: 'p_read_then', frame: ['ბავშვობაში', 'ბევრს'], verb: 'ვკითხულობდი', ru: 'В детстве я много читал' }, now: { key: 'p_read_now', frame: ['ახლა', 'ნაკლებს'], verb: 'ვკითხულობ', ru: 'Сейчас я читаю меньше' }, trap: 'კითხულობდა' },
  { id: 'study', then: { key: 'p_study_then', frame: ['ადრე'], verb: 'ვსწავლობდი', ru: 'Раньше я учился' }, now: { key: 'p_study_now', frame: ['ახლა'], verb: 'ვმუშაობ', ru: 'Теперь я работаю' }, trap: 'ვმუშაობდი' },
]
let shCss = false

const shutterLevel = (kit: Kit) => (stage: HTMLElement, o: ShutterOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic, shuffle } = kit
  let alive = true
  kit.onReset(() => { alive = false })
  if (!shCss) { shCss = true; document.head.append(Object.assign(document.createElement('style'), { textContent: SHUTTER_CSS })) }
  const side = o.side ?? 'then'
  const sets = SH_SETS.filter((s) => !o.sets || o.sets.includes(s.id))
  const nextSet = kit.deck(sets)

  kit.fill(stage)
  stage.classList.toggle('bc-build', !!o.build)
  const head = $(`<div class="round bc-sh-head"></div>`)
  const pic = $(`<div class="bc-sh"><div class="bc-sh-now"></div><div class="bc-sh-then"></div>
    <button class="bc-sh-half then" data-s="then" aria-label="Открыть: раньше"></button><button class="bc-sh-half now" data-s="now" aria-label="Открыть: теперь"></button>
    <div class="bc-sh-bar" aria-hidden="true"><i></i></div></div>`)
  const labels = $(`<div class="bc-sh-lbl"><span class="then" lang="ka">ადრე <i>раньше</i></span><span class="now" lang="ka">ახლა <i>теперь</i></span></div>`)
  const task = $(`<div class="bc-sh-task"></div>`)
  const lines = $(`<div class="bc-sh-lines"></div>`)
  const opts = $(`<div class="bc-sh-opts"></div>`)
  stage.replaceChildren(head, pic, labels, task, lines, opts)
  const thenL = pic.querySelector<HTMLElement>('.bc-sh-then')!, nowL = pic.querySelector<HTMLElement>('.bc-sh-now')!, bar = pic.querySelector<HTMLElement>('.bc-sh-bar')!
  const halves = [...pic.querySelectorAll<HTMLElement>('.bc-sh-half')]

  let n = 0, streak = 0, r = 0, first = !o.lbl && !!o.hint, pos = 50, want: 'then' | 'now' = 'then', phase: 'side' | 'form' | 'wait' = 'wait', set: ShSet, todo: ('then' | 'now')[] = []
  const st = { pos, side: '' }
  ;(window as any).__shutter = st
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Раньше и теперь: <b>${n}</b>${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()
  const setPos = (p: number, anim = true) => {
    pos = Math.max(4, Math.min(96, p)); st.pos = pos
    pic.classList.toggle('drag', !anim)
    pic.style.setProperty('--pos', pos + '%')
    pic.classList.toggle('on-then', pos > 60); pic.classList.toggle('on-now', pos < 40)
  }
  const pup = (where: HTMLElement, p: { mood: string; pose: string; left: number; bottom: number; h: number }) => {
    const el = $(`<div class="bc-sh-pup" style="left:${p.left}%;bottom:${p.bottom}%;height:${p.h}%">${bomboraBody(p.mood)}</div>`)
    where.append(el)
    try { bomboraRig(el.querySelector('svg')).pose(p.pose) } catch { /* без анимации */ }
    return el
  }

  function round() {
    if (!alive) return
    set = nextSet()
    const art = SHUTTER[set.id as keyof typeof SHUTTER]
    thenL.innerHTML = art.then; nowL.innerHTML = art.now
    pup(thenL, art.thenPup); pup(nowL, art.nowPup)
    if (art.thenFg) thenL.insertAdjacentHTML('beforeend', art.thenFg)
    if (art.nowFg) nowL.insertAdjacentHTML('beforeend', art.nowFg)
    pic.classList.remove('blend', 'on')
    lines.replaceChildren(); opts.replaceChildren()
    todo = side === 'both' ? (o.ear ? shuffle(['then', 'now'] as const).slice() : ['then', 'now']) : [side]
    setPos(50)
    later(() => pic.classList.add('on'), 50)
    ask()
  }
  // одно задание: какая сторона, потом какая форма
  function ask() {
    if (!alive) return
    want = todo.shift()!
    const h = set[want]
    phase = 'side'; st.side = want
    if (o.ear) {
      task.innerHTML = `<button class="ear loud" aria-label="Послушать">${kit.EAR}</button><span class="hidden-txt">О каком времени? Открой эту сторону</span>`
      task.querySelector<HTMLElement>('.ear')!.onclick = () => kit.say(h.key)
      later(() => kit.say(h.key), 300)
    } else task.innerHTML = `<span class="bc-sh-ru">${h.ru}</span>`
    // пока ученик не открыл сторону, строки нет
    halves.forEach((x) => x.toggleAttribute('data-go', x.dataset.s === want))
    bar.dataset.side = want
    if (side === 'both' && !o.ear && lines.children.length) {
      // вторая строка: шторка сама уходит на другую сторону
      later(() => open(want, true), 500)
    } else if (first) {
      later(() => { if (!alive || phase !== 'side') return; ghost(bar, halves.find((x) => x.dataset.s === want)); tip(pic, want === 'then' ? 'Про раньше? Потяни шторку вправо — откроется «тогда»' : 'Про сейчас? Потяни шторку влево — откроется «теперь»', 'below') }, 600)
    }
  }
  function open(s: 'then' | 'now', auto = false) {
    if (phase !== 'side' || !alive) return
    untip(); unghost()
    if (s !== want) {
      fx.bad(); haptic('bad'); streak = 0; score()
      setPos(s === 'then' ? 80 : 20); later(() => setPos(50), 260)
      pic.classList.remove('nope'); void pic.offsetWidth; pic.classList.add('nope')
      const h = set[want]
      tip(task, want === 'then' ? `Это про раньше: ${ka(set.then.verb)} — тогда, подолгу. Сейчас — ${ka(set.now.verb)}` : `Это про сейчас: ${ka(set.now.verb)}. Тогда, подолгу — ${ka(set.then.verb)}`, 'above')
      void h; return
    }
    halves.forEach((x) => x.removeAttribute('data-go'))
    phase = 'form'; fx.pick(); if (!auto) haptic('pop')
    setPos(want === 'then' ? 84 : 16)
    showLine()
  }
  function showLine() {
    const h = set[want], other = want === 'then' ? set.now : set.then
    const line = $(`<div class="bc-sh-line ${want}"><span class="cap">${want === 'then' ? 'тогда' : 'теперь'}</span><p lang="ka"></p></div>`)
    lines.append(line)
    const p = line.querySelector('p')!
    if (!o.build) {
      p.innerHTML = `${h.frame.map((w) => `<b>${w}</b>`).join(' ')} <span class="gap">?</span>`
      const choices = shuffle([h.verb, other.verb, set.trap])
      opts.innerHTML = `<div class="bc-sh-forms">${choices.map((v) => `<button class="bc-form" data-w="${v}"${v === h.verb ? ' data-go="1"' : ''}><b lang="ka">${v}</b><span class="tr">${cyr(v)}</span></button>`).join('')}</div>`
      opts.querySelectorAll<HTMLElement>('.bc-form').forEach((b) => b.onclick = () => pick(b, b.dataset.w === h.verb, line))
      if (first) later(() => { const b = opts.querySelector<HTMLElement>('[data-go]'); if (b && alive) { ghost(b, line); tip(opts, 'Какое слово встанет в строку?', 'above') } }, 400)
    } else {
      // собрать строку из плиток: верные слова и ловушки (место без -ში, «сейчас» вместо «тогда», «один раз»)
      const need = [...h.frame, h.verb]
      const traps = [other.verb, set.trap, ...(set.noun && h.frame.includes(set.noun[0]) ? [set.noun[1]] : [])]
      p.innerHTML = `<span class="slots bc-slots" data-need='${JSON.stringify(need)}'>${need.map((_, i) => `<span class="slot" data-n="${i}"></span>`).join('')}</span>`
      const slots = p.querySelector<HTMLElement>('.slots')!
      opts.innerHTML = `<div class="tray bc-tray">${shuffle([...need, ...traps]).map((w) => `<button class="chip" data-w="${w}"><b lang="ka">${w}</b></button>`).join('')}</div>`
      let at = 0
      opts.querySelectorAll<HTMLElement>('.chip').forEach((c) => {
        const go = () => {
          if (phase !== 'form' || c.classList.contains('used')) return
          if (c.dataset.w === need[at]) {
            fx.drop(); c.classList.add('used'); untip(); unghost()
            const sl = slots.querySelector<HTMLElement>(`.slot[data-n="${at}"]`)!; sl.classList.add('full'); sl.innerHTML = `<b>${c.dataset.w}</b>`
            if (++at === need.length) pick(c, true, line)
          } else {
            fx.bad(); shake(c); streak = 0; score()
            const w = c.dataset.w!
            tip(c, w === other.verb ? (want === 'then' ? `${ka(w)} — сейчас. Тогда, подолгу — с хвостом ${ka('დი')}` : `${ka(w)} — тогда. А строка про сейчас`)
              : w === set.trap ? `${ka(w)} — не то: не «тогда, подолгу» и не «сейчас»` : set.noun && w === set.noun[1] ? `Где — с окончанием: ${ka(set.noun[0])}` : `Сначала — ${ka(need[at])}?`, 'above')
          }
        }
        kit.draggable(c, { targets: () => [slots], drop: go, tap: go })
      })
      if (first) later(() => { const c = [...opts.querySelectorAll<HTMLElement>('.chip')].find((x) => x.dataset.w === need[0]); if (c && alive) { ghost(c, slots); tip(opts, 'Собери строку по порядку', 'above') } }, 400)
    }
    first = false
  }
  function pick(b: HTMLElement, ok: boolean, line: HTMLElement) {
    if (phase !== 'form') return
    const h = set[want]
    if (!ok) {
      fx.bad(); shake(b); haptic('bad'); streak = 0; score()
      const w = b.dataset.w!
      tip(b, want === 'then' ? (w === set.now.verb ? `${ka(w)} — сейчас. А тут ${ka('ადრე')} — тогда: ${ka(h.verb)}` : `${ka(w)} — не то. Тогда, подолгу — ${ka(h.verb)}`)
        : (w === set.then.verb ? `${ka(w)} — тогда, подолгу. Сейчас — ${ka(h.verb)}` : `${ka(w)} — не то. Сейчас — ${ka(h.verb)}`), 'above')
      setPos(50); later(() => setPos(want === 'then' ? 84 : 16), 300)
      return
    }
    phase = 'wait'; untip(); unghost()
    const p = line.querySelector('p')!
    p.innerHTML = `${kit.W(h.key).ka.split(' ').map((w) => w === h.verb ? `<b class="v">${w}</b>` : `<b>${w}</b>`).join(' ')}`
    line.classList.add('got'); burst(line, 10); fx.ok(); haptic('good'); kit.say(h.key)
    opts.replaceChildren()
    n++; streak++; score()
    const pupEl = (want === 'then' ? thenL : nowL).querySelector('.bc-sh-pup svg')
    try { bomboraRig(pupEl).pose('jump'); later(() => { try { bomboraRig(pupEl).pose('rest') } catch { /* */ } }, 700) } catch { /* */ }
    const next = () => {
      if (!alive) return
      if (todo.length) { later(ask, 700); return }
      r++
      if (r < o.rounds) later(round, 1100)
      else { head.classList.add('fin'); later(done, 1200) }
    }
    if (streak > 0 && streak % 3 === 0) {
      // серия: шторка открывается целиком, «тогда» и «сейчас» на секунду сливаются в одну картинку
      later(() => { setPos(96); pic.classList.add('blend'); fx.level(); burst(pic, 14) }, 400)
      later(() => { pic.classList.remove('blend'); setPos(want === 'then' ? 84 : 16); next() }, 1700)
    } else next()
  }

  halves.forEach((x) => x.onclick = () => open(x.dataset.s as 'then' | 'now'))
  // шторку тянут пальцем: дальше 62% — открыто «тогда», ближе 38% — «теперь»
  let pid: number | null = null
  pic.addEventListener('pointerdown', (e) => {
    if (phase !== 'side' || (e.target as HTMLElement).closest('.bc-sh-half') && Math.abs(e.clientX - (pic.getBoundingClientRect().left + pic.clientWidth * pos / 100)) > 40) return
    pid = e.pointerId; try { pic.setPointerCapture(pid) } catch { /* */ } unghost(); fx.pick()
  })
  pic.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid) return
    const b = pic.getBoundingClientRect(); setPos(((e.clientX - b.left) / b.width) * 100, false)
  })
  const up = (e: PointerEvent) => {
    if (e.pointerId !== pid) return
    pid = null; pic.classList.remove('drag')
    if (pos > 62) open('then'); else if (pos < 38) open('now'); else setPos(50)
  }
  pic.addEventListener('pointerup', up); pic.addEventListener('pointercancel', up)
  round()
}

export const MECHANICS: ModuleMechanics = { albumLevel, shutterLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
const part = (mech: string, run: Part): Part => Object.assign(run, { mech })
export const RECALL: Record<string, (kit: Kit) => Part> = {
  album: (kit) => part('albumLevel', (stage, lbl, done) => albumLevel(kit)(stage, { rounds: 2, mode: 'text', who: 'mix', lbl }, done)),
  shutter: (kit) => part('shutterLevel', (stage, lbl, done) => shutterLevel(kit)(stage, { rounds: 1, side: 'then', lbl }, done)),
}
