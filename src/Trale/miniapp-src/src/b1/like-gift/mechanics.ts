// Новые механики модуля «Для кого» (план B1, раздел 10.2): wrapLevel «Упаковка подарков» и guestsLevel «Гости».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её смогут запустить и другие модули (recall.use('like-gift.<имя>', opts)),
// и слова с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
// Сцена упаковки (scene.ts, холст) грузится отдельным куском, когда «Упаковка» открывается.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'
import type { To, When } from './data'
import { PORTRAIT } from './art'
import { ROOM_DECO } from './storyArt'
import './like-gift.css'

const ka = (s: string) => `<b lang="ka">${s}</b>`

/* ═════════ «Для кого» в слове: что подсветить и как объяснить ═════════ */
/** Кому: подпись на бирке. */
export const TO_RU: Record<To, string> = { self: 'себе', me: 'мне', you: 'тебе', he: 'коту', mom: 'маме', nino: 'Нино', tamar: 'Тамаре' }
/** Кто на бирке: «себе» и «мне» — оба Бомбора (это он говорит). */
const SLOT = (t: To): To => (t === 'me' ? 'self' : t)
const THIRD: To[] = ['he', 'mom', 'nino', 'tamar']
/** Буква «для кого» в глаголе: [с какой буквы, сколько]. ვი — себе, ვუ — ему, ей; გ — тебе; მ — мне. */
const PIECE: Record<string, [number, number]> = {
  'ვიმზადებ': [1, 1], 'ვუმზადებ': [1, 1], 'ვიწერ': [1, 1], 'ვუწერ': [1, 1], 'ვიკეთებ': [1, 1], 'ვუკეთებ': [1, 1],
  'ვიყიდე': [1, 1], 'ვუყიდე': [1, 1], 'ვიყიდი': [1, 1], 'ვუყიდი': [1, 1], 'გიყიდე': [0, 1], 'მიყიდა': [0, 1], 'უყიდა': [0, 1],
  'გაჩუქე': [0, 1], 'მაჩუქა': [0, 1], 'გავუგზავნე': [3, 1], 'გამოგიგზავნე': [4, 1], 'გამომიგზავნა': [4, 1], 'ვუგზავნი': [1, 1],
  'დავურეკე': [3, 1], 'დამირეკა': [2, 1], 'ვუთხარი': [1, 1], 'მითხრა': [0, 1], 'გითხარი': [0, 1],
  'მოვუმზადე': [3, 1], 'მოგიმზადე': [2, 1], 'მოგიმზადებ': [2, 1], 'გაგიკეთებ': [2, 1], 'გავუკეთე': [3, 1], 'მოგცემ': [2, 1],
}
/** Слова-«кому» целиком: дательный и «для». */
const WHOM_WORD = /^(დედას|ნინოს|თამარს|მას|შვილს|მეგობარს)$|თვის$/
const strip = (w: string) => w.replace(/[.,!?]/g, '')
/** Фраза с подсветкой «для кого»: слово-адресат целиком или буква в глаголе. */
export function marked(text: string): { html: string; cue: string } {
  let cue = ''
  const html = text.split(' ').map((w) => {
    const b = strip(w), tail = w.slice(b.length)
    if (WHOM_WORD.test(b) && b !== 'ვისთვის') { cue ||= b; return `<u class="lg-k">${b}</u>${tail}` }
    const p = PIECE[b]
    if (p) { const [i, n] = p; cue ||= b; return `${b.slice(0, i)}<u class="lg-k">${b.slice(i, i + n)}</u>${b.slice(i + n)}${tail}` }
    return w
  }).join(' ')
  return { html, cue }
}
/** Почему бирка — эта: подсказка после ошибки. */
export function whyTo(text: string, to: To): string {
  const words = text.split(' ').map(strip)
  const name = words.find((w) => WHOM_WORD.test(w) && w !== 'ვისთვის')
  if (name) return `${ka(name)} — ${name.endsWith('თვის') ? 'для ' : ''}${TO_RU[to]}${name.endsWith('თვის') ? '' : ''}`
  const v = words.find((w) => PIECE[w])
  if (v) {
    const [i] = PIECE[v], ch = v[i]
    if (ch === 'ი') return `${ka('ვი')}… — себе: Бомбора делает это себе`
    if (ch === 'უ') return `${ka('ვუ')}… — ему, ей: не себе`
    if (ch === 'გ') return `${ka('გ')} в начале — тебе`
    if (ch === 'მ') return `${ka('მ')} в начале — мне, Бомборе`
  }
  return `Это ${TO_RU[to]}`
}
/** Пары «себе / ему» и «мне / тебе» — ловушки для сборки. */
const TWIN: Record<string, string> = {
  'ვიმზადებ': 'ვუმზადებ', 'ვუმზადებ': 'ვიმზადებ', 'ვიწერ': 'ვუწერ', 'ვუწერ': 'ვიწერ', 'ვიკეთებ': 'ვუკეთებ', 'ვუკეთებ': 'ვიკეთებ',
  'ვიყიდე': 'ვუყიდე', 'ვუყიდე': 'ვიყიდე', 'ვიყიდი': 'ვუყიდი', 'ვუყიდი': 'ვიყიდი', 'გიყიდე': 'ვიყიდე',
  'დედას': 'დედისთვის', 'დედისთვის': 'დედას', 'ჩემთვის': 'შენთვის', 'შენთვის': 'ჩემთვის', 'ნინოსთვის': 'ნინოს', 'ნინოს': 'ნინოსთვის',
  'გამოგიგზავნე': 'გავუგზავნე', 'გავუგზავნე': 'გამოგიგზავნე', 'მოვუმზადე': 'მოვამზადე', 'მოგიმზადე': 'მოვუმზადე',
  'გაგიკეთებ': 'გავუკეთე', 'მოგიმზადებ': 'მოვუმზადე', 'ვაჩუქე': 'გაჩუქე', 'გაჩუქე': 'ვაჩუქე', 'მაჩუქა': 'გაჩუქე', 'მიყიდა': 'გიყიდე', 'დავურეკე': 'დამირეკა', 'დამირეკა': 'დავურეკე',
}

/* ═════════ звуки упаковки (синтезом, без файлов) ═════════ */
function sfx(kit: Kit, s: 'paper' | 'ribbon' | 'bow' | 'tag' | 'slide' | 'pop' | 'knock' | 'door' | 'sit' | 'plate' | 'cheer') {
  const T = (f: number, d: number, ty: OscillatorType = 'sine', g = 0.05, sl?: number) => kit.tone(f, d, ty, g, sl)
  const at = (ms: number, fn: () => void) => kit.later(fn, ms)
  switch (s) {
    case 'paper': for (let i = 0; i < 9; i++) at(i * 40, () => T(900 + Math.random() * 1600, 0.03, 'triangle', 0.02)); break
    case 'ribbon': T(600, 0.28, 'sine', 0.04, 1400); break
    case 'bow': T(880, 0.08, 'triangle', 0.06); at(80, () => T(1320, 0.14, 'triangle', 0.05)); break
    case 'tag': T(2400, 0.06, 'sine', 0.04); at(60, () => T(3000, 0.08, 'sine', 0.03)); break
    case 'slide': T(420, 0.25, 'triangle', 0.04, 200); break
    case 'pop': T(180, 0.06, 'square', 0.08, 60); for (let i = 0; i < 6; i++) at(60 + i * 35, () => T(1800 + i * 240, 0.05, 'triangle', 0.03)); break
    case 'knock': [0, 170, 340].forEach((d) => at(d, () => T(150, 0.08, 'triangle', 0.22, 90))); break
    case 'door': T(260, 0.3, 'sawtooth', 0.02, 180); break
    case 'sit': T(220, 0.1, 'triangle', 0.08, 140); break
    case 'plate': T(2600, 0.08, 'triangle', 0.04); at(70, () => T(3200, 0.12, 'sine', 0.03)); break
    case 'cheer': [523, 659, 784, 1047].forEach((f, i) => at(i * 90, () => T(f, 0.16, 'triangle', 0.05))); break
  }
}

/* ═════════ «Упаковка подарков» (wrapLevel): прицепи к подарку верную бирку по фразе ═════════ */
export interface WrapOpts {
  /** Кому бывают подарки в этой игре (бирки). Пусто — все, кому есть фразы. */
  tags?: To[]
  /** text — фраза на карточке, ear — только звук, build — бирка уже висит, фразу собрать из плиток; mix — вперемешку. */
  mode?: 'text' | 'ear' | 'build' | 'mix'
  /** now — готовлю, past — купил, future — куплю; mix — любые. */
  when?: When | 'mix'
  /** Свои фразы (ключи слов модуля с полем to). */
  pool?: string[]
  rounds?: number
  /** Лента-таймер: успел — золотой бант. */
  fuse?: boolean
  /** Перевод под фразой. */
  ru?: boolean
  /** Рука и подсказка на первом ходе (механика новая). */
  hint?: boolean
  lbl?: Lbl
}
const wrapLevel = (kit: Kit) => (stage: HTMLElement, o: WrapOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, haptic } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  const offs: (() => void)[] = []
  kit.onReset(() => { alive = false; offs.forEach((f) => f()) })
  const rounds = o.rounds ?? 4
  const toOf = (k: string) => W(k).to as To | undefined
  const whenOf = (k: string) => W(k).when as When | undefined
  const fits = (k: string) => { const t = toOf(k); return !!t && (!o.tags || o.tags.includes(t) || (t === 'me' && o.tags.includes('self'))) && (!o.when || o.when === 'mix' || whenOf(k) === o.when) }
  const own = Object.keys(kit.WORD).filter((k) => !k.includes(':'))
  let pool = (o.pool ?? own).filter(fits)
  if (!pool.length) pool = own.filter((k) => toOf(k))
  const next = kit.deck(pool)
  const modeOf = (i: number): 'text' | 'ear' | 'build' => (o.mode === 'mix' ? (['text', 'ear', 'build'] as const)[i % 3] : (o.mode ?? 'text'))
  const slotsAll: To[] = [...new Set((o.tags ?? ['self', 'you', 'he', 'mom']).map(SLOT))]

  kit.fill(stage)
  stage.classList.add('lg-wr-stage')
  const head = $(`<div class="round lg-head"></div>`)
  const card = $(`<div class="lg-card"></div>`)
  const host = $(`<div class="lg-scene"><div class="lg-drop" aria-hidden="true"></div></div>`)
  const ctl = $(`<div class="lg-ctl"></div>`)
  stage.replaceChildren(head, card, host, ctl)
  const drop = host.querySelector<HTMLElement>('.lg-drop')!
  let n = 0, streak = 0, gold = 0, r = 0, busy = true, first = !o.lbl && !!o.hint, t0 = 0
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Подарков: <b>${n}</b>${gold ? ` <span class="gold" title="золотые банты">${gold}</span>` : ''}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()
  const st = { k: '', to: '', mode: '' }
  ;(window as any).__wrap = st

  let sc: import('./scene').WrapScene | null = null
  const ready = import('./scene').then(({ makeWrapScene }) => {
    if (!alive) return
    sc = makeWrapScene(host, { pile: Math.min(15, kit.lessonNo()), lesson: kit.lessonNo(), reduced: kit.reduced(), wait: (ms) => kit.wait(ms) })
    offs.push(() => sc?.destroy())
    const lay = () => { const b = sc!.boxRect(); Object.assign(drop.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' }) }
    const ro = new ResizeObserver(() => requestAnimationFrame(lay)); ro.observe(host); offs.push(() => ro.disconnect())
    requestAnimationFrame(lay)
  })

  // лента-таймер
  let fuseT = 0, fuseOn = false
  const fuseEl = $(`<div class="lg-fuse" aria-hidden="true"><i></i></div>`)
  const FUSE_MS = 7000
  function startFuse() {
    if (!o.fuse) return
    fuseOn = true; fuseT = performance.now(); card.append(fuseEl)
    const bar = fuseEl.querySelector<HTMLElement>('i')!
    bar.style.transition = 'none'; bar.style.transform = 'scaleX(1)'; fuseEl.classList.remove('out')
    requestAnimationFrame(() => { bar.style.transition = `transform ${FUSE_MS * ((window as any).__fast ? 1 / 3 : 1)}ms linear`; bar.style.transform = 'scaleX(0)' })
  }
  const inTime = () => fuseOn && performance.now() - fuseT < FUSE_MS * ((window as any).__fast ? 1 / 3 : 1)

  async function round() {
    if (!alive) return
    await ready
    if (!alive || !sc) return
    untip(); unghost()
    let k = next(); if (k === st.k && pool.length > 1) k = next()
    const to = toOf(k)!, slot = SLOT(to), mode = modeOf(r)
    Object.assign(st, { k, to, mode })
    const w = W(k)
    // карточка фразы
    const m = marked(w.ka)
    card.className = `lg-card in m-${mode}`
    card.innerHTML = `<span class="pic">${kit.IC(String(w.ic ?? k))}</span><div class="txt">${mode === 'ear'
      ? `<button class="ear loud" aria-label="Послушать">${kit.EAR}</button><span class="hid">Слушай: кому подарок?</span>`
      : mode === 'build' ? `<b class="ru-big">${w.ru}</b><span class="hid">Собери по-грузински</span>`
      : `<b lang="ka" class="ka">${m.html}</b><span class="tr">${cyr(w.ka)}</span>`}${o.ru && mode === 'text' ? `<span class="ru">${w.ru}</span>` : ''}</div>`
    card.querySelector<HTMLElement>('.ear')?.addEventListener('click', () => kit.say(k))
    await sc.enter(kit.IC(String(w.ic ?? k)))
    if (!alive) return
    sfx(kit, 'slide')
    if (mode !== 'build') later(() => kit.say(k), 150)
    if (mode === 'build') buildRound(k, slot)
    else tagRound(k, slot, mode)
    startFuse()
  }

  // ── бирки: перетащи (или нажми) бирку того, кому подарок ──
  function tagRound(k: string, slot: To, mode: string) {
    const text = W(k).ka
    const bare = !text.split(' ').map(strip).some((x) => WHOM_WORD.test(x) && x !== 'ვისთვის')
    let others = slotsAll.filter((s) => s !== slot)
    if (bare && THIRD.includes(slot)) others = others.filter((s) => !THIRD.includes(s))
    if (others.length < 2) others = [...new Set([...others, ...(['self', 'you', 'he'] as To[]).filter((s) => s !== slot && !(bare && THIRD.includes(slot) && THIRD.includes(s)))])]
    const slots = kit.shuffle([slot, ...kit.shuffle(others).slice(0, 2)])
    const capOf = (s: To) => (s === 'self' ? (toOf(k) === 'me' ? 'мне' : toOf(k) === 'self' ? 'себе' : 'Бомборе') : TO_RU[s])
    ctl.className = 'lg-ctl tags'
    ctl.innerHTML = slots.map((s) => `<button class="lg-tag" data-s="${s}" aria-label="${capOf(s)}"${s === slot ? ' data-go="1"' : ''}><span class="hole" aria-hidden="true"></span><span class="pt">${PORTRAIT[s]}</span><span class="cap">${capOf(s)}</span></button>`).join('')
    busy = false
    ctl.querySelectorAll<HTMLElement>('.lg-tag').forEach((b) => {
      const pick = () => choose(b, b.dataset.s as To, k, slot)
      kit.draggable(b, { targets: () => [drop], drop: pick, tap: pick })
    })
    if (first) later(() => {
      if (!alive) return
      const b = ctl.querySelector<HTMLElement>('[data-go]'); if (!b) return
      ghost(b, drop); tip(b, mode === 'ear' ? 'Послушай и прицепи бирку того, кому подарок' : 'Кому подарок? Тащи бирку на коробку', 'above')
    }, 700)
  }
  async function choose(b: HTMLElement, s: To, k: string, slot: To) {
    if (busy || !alive) return
    untip(); unghost()
    if (s !== slot) {
      fx.bad(); haptic('bad'); shake(b); sc?.nudge(); streak = 0; score()
      b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce')
      card.classList.remove('miss'); void card.offsetWidth; card.classList.add('miss')
      revealText(k)
      tip(b, whyTo(W(k).ka, toOf(k)!), 'above'); kit.say(k)
      return
    }
    busy = true
    b.classList.add('flying')
    await win(k, slot)
  }
  function revealText(k: string) {
    const t = card.querySelector('.txt')!; if (!card.classList.contains('m-ear')) return
    const w = W(k), m = marked(w.ka)
    t.innerHTML = `<b lang="ka" class="ka">${m.html}</b><span class="tr">${cyr(w.ka)}</span><span class="ru">${w.ru}</span>`
  }

  // ── сборка: бирка уже висит, собери фразу (ловушка — «себе» вместо «ему» и наоборот) ──
  function buildRound(k: string, slot: To) {
    const text = W(k).ka, words = text.split(' ')
    sc?.hang(PORTRAIT[slot])
    const traps = words.map((x) => TWIN[strip(x)]).filter((x): x is string => !!x && !words.includes(x)).slice(0, 2)
    if (!traps.length) traps.push(slot === 'self' ? 'ვუმზადებ' : 'ვიმზადებ')
    const tiles = kit.shuffle([...words.map((t, j) => ({ t, j })), ...traps.map((t) => ({ t, j: -1 }))])
    ctl.className = 'lg-ctl build'
    ctl.innerHTML = `<div class="lg-ask">Бирка: <b>${TO_RU[toOf(k)!]}</b>. Собери фразу</div><div class="lg-line">${words.map(() => '<span class="slot"></span>').join('')}</div>
      <div class="lg-tiles">${tiles.map((x) => `<button class="lg-tile" data-w="${x.t}" lang="ka">${x.t}</button>`).join('')}</div>`
    const slots = [...ctl.querySelectorAll<HTMLElement>('.slot')]
    let at = 0
    const mark = () => {
      ctl.querySelectorAll('[data-go]').forEach((x) => x.removeAttribute('data-go'))
      const b = [...ctl.querySelectorAll<HTMLElement>('.lg-tile:not(.used)')].find((x) => x.dataset.w === words[at]); b?.setAttribute('data-go', '1'); return b
    }
    const b0 = mark()
    busy = false
    if (first && b0) later(() => { if (alive) { ghost(b0, slots[0]); tip(ctl, `Бирка висит — ${TO_RU[toOf(k)!]}. Собери фразу по порядку`, 'above') } }, 600)
    ctl.querySelectorAll<HTMLElement>('.lg-tile').forEach((b) => b.onclick = () => {
      if (!alive || busy || b.classList.contains('used')) return
      untip(); unghost()
      if (b.dataset.w !== words[at]) {
        fx.bad(); haptic('bad'); shake(b); sc?.nudge(); streak = 0; score()
        const isTrap = !words.includes(b.dataset.w!)
        tip(b, isTrap ? whyTo(text, toOf(k)!) : 'Не по порядку', 'above'); return
      }
      fx.tick(); b.classList.add('used'); b.removeAttribute('data-go'); slots[at].innerHTML = marked(b.dataset.w!).html; slots[at].classList.add('got'); at++
      if (at < words.length) { mark(); return }
      busy = true
      card.querySelector('.txt')!.innerHTML = `<b lang="ka" class="ka">${marked(text).html}</b><span class="tr">${cyr(text)}</span><span class="ru">${W(k).ru}</span>`
      void win(k, slot)
    })
  }

  // ── награда: коробка заворачивается, бирка цепляется, подарок едет под ёлку ──
  async function win(k: string, slot: To) {
    const quick = inTime(); fuseOn = false; fuseEl.classList.add('out')
    kit.say(k); fx.ok(); haptic('good')
    n++; streak++; if (quick) gold++; score()
    if (streak > 0 && streak % 3 === 0) { head.classList.remove('hot'); void head.offsetWidth; head.classList.add('hot') }
    ctl.querySelectorAll('[data-go]').forEach((x) => x.removeAttribute('data-go'))
    later(() => sfx(kit, 'paper'), 50); later(() => sfx(kit, 'ribbon'), 600); later(() => sfx(kit, 'bow'), 950); later(() => sfx(kit, 'tag'), 1350)
    await sc?.wrap(PORTRAIT[slot], (n + r) % 6, quick)
    if (!alive) return
    if (streak > 0 && streak % 3 === 0) { sc?.popper(); sfx(kit, 'pop') }
    sfx(kit, 'slide')
    await sc?.toPile()
    if (!alive) return
    r++; first = false
    if (r < rounds) round(); else finish()
  }
  async function finish() {
    if (!alive) return
    ctl.innerHTML = `<div class="lg-fin">Все подарки под ёлкой!</div>`
    head.classList.add('fin')
    sfx(kit, 'cheer')
    await sc?.finale()
    if (!alive) return
    fx.level(); later(done, 500)
  }
  round()
}

/* ═════════ «Гости» (guestsLevel): встреть, усади, угости тем, что для них готовили, поздравь ═════════ */
export interface GuestsOpts {
  guests: 2 | 3
  /** Сколько блюд и подарков раздать (по умолчанию — гостей + 1). */
  dishes?: number
  /** Фраза «кому» только звучит. */
  ear?: boolean
  hint?: boolean
  lbl?: Lbl
}
interface Guest { id: To; name: string }
const GUESTS: Guest[] = [{ id: 'mom', name: 'мама' }, { id: 'nino', name: 'Нино' }, { id: 'tamar', name: 'Тамара' }]
/** Что кому готовили: фраза модуля (в ней — кому) и картинка на подносе. */
const DISHES: { k: string; to: To; dish: string }[] = [
  { k: 'p_dedas_vakhshami', to: 'mom', dish: 'dinner' }, { k: 'p_ninostvis_torti', to: 'nino', dish: 'cake' }, { k: 'p_tamar', to: 'tamar', dish: 'food' },
  { k: 'p_dedas_qvavilebi', to: 'mom', dish: 'flowers' }, { k: 'p_nino_tsigni', to: 'nino', dish: 'book' }, { k: 'p_dedas_sachukari', to: 'mom', dish: 'gift_pink' },
]
const guestsLevel = (kit: Kit) => (stage: HTMLElement, o: GuestsOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, haptic, burst } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  kit.onReset(() => { alive = false })
  const guests = GUESTS.slice(0, o.guests)
  const plan = kit.shuffle(DISHES.filter((d) => guests.some((g) => g.id === d.to)))
  // первыми — по блюду каждому, потом ещё
  const firstEach = guests.map((g) => plan.find((d) => d.to === g.id)!).filter(Boolean)
  const dishes = [...kit.shuffle(firstEach), ...plan.filter((d) => !firstEach.includes(d))].slice(0, o.dishes ?? guests.length + 1)
  const hasNino = guests.some((g) => g.id === 'nino')

  kit.fill(stage)
  stage.classList.add('lg-gu-stage')
  const head = $(`<div class="round lg-head"></div>`)
  const room = $(`<div class="lg-room"><div class="lg-deco">${ROOM_DECO}</div><div class="garland" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
    <div class="lg-door" aria-hidden="true"><div class="leaf"></div><div class="knock">${'<i></i>'.repeat(3)}</div></div>
    <div class="lg-tbl" aria-hidden="true"></div><div class="seats"></div><div class="fx-layer" aria-hidden="true"></div></div>`)
  const ctl = $(`<div class="lg-ctl gu"></div>`)
  stage.replaceChildren(head, room, ctl)
  const seats = room.querySelector<HTMLElement>('.seats')!, door = room.querySelector<HTMLElement>('.lg-door')!
  const happy: Record<string, number> = {}
  let streak = 0, first = !o.lbl && !!o.hint
  const NEED = 3 // встретил, усадил, угостил
  const pleased = () => guests.filter((g) => (happy[g.id] ?? 0) >= NEED).length
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Гости довольны: <b>${pleased()}</b> из ${guests.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()
  const el: Record<string, HTMLElement> = {}
  guests.forEach((g, i) => {
    const b = $(`<button class="lg-guest out" data-g="${g.id}" aria-label="${g.name}" style="--x:${((i + 1) / (guests.length + 1)) * 100}%"><span class="pt">${PORTRAIT[g.id]}</span><span class="body"></span>
      <span class="meter">${'<i></i>'.repeat(NEED)}</span><span class="plate"></span><span class="say"></span></button>`)
    seats.append(b); el[g.id] = b
  })
  const gain = (id: string) => {
    happy[id] = (happy[id] ?? 0) + 1
    el[id].querySelectorAll('.meter i').forEach((x, j) => x.classList.toggle('on', j < happy[id]))
    streak++; score()
    if (happy[id] === NEED) { el[id].classList.add('glad'); burst(el[id], 10); sfx(kit, 'cheer') }
  }
  const bubble = (id: string, html: string) => { const s = el[id].querySelector<HTMLElement>('.say')!; s.innerHTML = html; s.classList.remove('on'); void s.offsetWidth; s.classList.add('on') }

  // выбор фразы из трёх (по-грузински)
  function chips(ask: string, right: string, wrong: string[], why: Record<string, string>): Promise<void> {
    return new Promise((res) => {
      const opts = kit.shuffle([right, ...wrong])
      ctl.className = 'lg-ctl gu'
      ctl.innerHTML = `<div class="lg-ask">${ask}</div><div class="lg-chips">${opts.map((k) => `<button class="lg-chip" data-k="${k}"${k === right ? ' data-go="1"' : ''}><b lang="ka">${W(k).ka}</b><small>${cyr(W(k).ka)}</small></button>`).join('')}</div>`
      const bs = [...ctl.querySelectorAll<HTMLElement>('.lg-chip')]
      if (first) later(() => { const b = ctl.querySelector<HTMLElement>('[data-go]'); if (b && alive) { ghost(b); tip(ctl, 'Выбери, что сказать', 'above') } }, 600)
      bs.forEach((b) => b.onclick = () => {
        if (!alive) return
        untip(); unghost()
        const k = b.dataset.k!
        if (k !== right) { fx.bad(); haptic('bad'); shake(b); streak = 0; score(); tip(b, why[k] ?? `${ka(W(k).ka)} — ${W(k).ru}`, 'above'); kit.say(k); return }
        bs.forEach((x) => { x.onclick = null; x.removeAttribute('data-go') }); b.classList.add('ok')
        kit.say(k); fx.ok(); haptic('good'); first = false
        later(res, 650)
      })
    })
  }
  const WHY = {
    mobrdzandit: `${ka('მობრძანდით')} — «проходите», когда гость у двери`,
    dajekit: `${ka('დაჯექით')} — «садитесь», когда гость у стула`,
    miirtvit: `${ka('მიირთვით')} — «угощайтесь», когда еда на столе`,
    p_gilotsav_bd: `${ka('დაბადების დღეს გილოცავ')} — с днём рождения`,
  }

  async function arrive(g: Guest) {
    if (!alive) return
    door.classList.add('knocking'); sfx(kit, 'knock')
    const again = kit.every(() => { if (alive && door.classList.contains('knocking')) sfx(kit, 'knock') }, 4200)
    await chips('Стучат! Пригласи войти', 'mobrdzandit', ['dajekit', 'miirtvit'], WHY)
    clearInterval(again)
    if (!alive) return
    door.classList.remove('knocking'); door.classList.add('open'); sfx(kit, 'door')
    el[g.id].classList.remove('out'); el[g.id].classList.add('in')
    gain(g.id)
    await kit.wait(700); door.classList.remove('open')
    await chips(`${g.name[0].toUpperCase() + g.name.slice(1)} у стула. Предложи сесть`, 'dajekit', ['mobrdzandit', 'miirtvit'], WHY)
    if (!alive) return
    el[g.id].classList.add('sat'); sfx(kit, 'sit')
    later(() => { if (alive) { bubble(g.id, `<b lang="ka">მადლობა</b>`); kit.say(g.id === 'mom' ? 'mom_madloba' : 'madloba') } }, 300)
    await kit.wait(700)
  }

  // поднос: фраза «кому», блюдо — гостю
  function serve(d: { k: string; to: To; dish: string }, i: number): Promise<void> {
    return new Promise((res) => {
      const w = W(d.k), m = marked(w.ka)
      ctl.className = 'lg-ctl gu tray'
      ctl.innerHTML = `<div class="lg-ask">${i + 1} из ${dishes.length}: отнеси тому, для кого это</div>
        <div class="lg-trayrow"><button class="lg-dish" aria-label="Блюдо">${kit.IC(d.dish)}</button><div class="txt">${o.ear
          ? `<button class="ear loud" aria-label="Послушать">${kit.EAR}</button><span class="hid">Слушай: кому?</span>`
          : `<b lang="ka" class="ka">${m.html}</b><span class="tr">${cyr(w.ka)}</span>`}</div></div>`
      ctl.querySelector<HTMLElement>('.ear')?.addEventListener('click', () => kit.say(d.k))
      later(() => kit.say(d.k), 200)
      const dish = ctl.querySelector<HTMLElement>('.lg-dish')!
      Object.values(el).forEach((b) => b.removeAttribute('data-go'))
      el[d.to].setAttribute('data-go', '1')
      let ok = false
      const t0 = performance.now()
      const give = (id: string) => {
        if (ok || !alive) return
        untip(); unghost()
        if (id !== d.to) {
          fx.bad(); haptic('bad'); shake(el[id]); streak = 0; score()
          el[id].classList.remove('no'); void el[id].offsetWidth; el[id].classList.add('no')
          if (o.ear) { const t = ctl.querySelector('.txt')!; t.innerHTML = `<b lang="ka" class="ka">${m.html}</b><span class="tr">${cyr(w.ka)}</span>` }
          tip(dish, whyTo(w.ka, d.to), 'above'); kit.say(d.k); return
        }
        ok = true
        Object.values(el).forEach((b) => { b.onclick = null; b.removeAttribute('data-go') })
        const hot = performance.now() - t0 < 5000 * ((window as any).__fast ? 1 / 3 : 1)
        const p = el[d.to].querySelector<HTMLElement>('.plate')!; p.innerHTML = kit.IC(d.dish); p.classList.add('on')
        sfx(kit, 'plate'); fx.ok(); haptic('good'); gain(d.to)
        if (hot) { bubble(d.to, '<span class="hot">горячее!</span>'); burst(p, 8) }
        dish.classList.add('gone')
        later(res, 800)
      }
      Object.entries(el).forEach(([id, b]) => b.onclick = () => give(id))
      kit.draggable(dish, { targets: () => Object.values(el), drop: (t) => give((t as HTMLElement).dataset.g!), tap: () => { if (first) return; tip(dish, 'Нажми на гостя, для кого это', 'above') } })
      if (first) later(() => { if (alive && !ok) { ghost(dish, el[d.to]); tip(dish, 'Кому это? Отнеси гостю', 'above') } }, 700)
    })
  }

  async function run() {
    for (const g of guests) { await arrive(g); if (!alive) return }
    for (let i = 0; i < dishes.length; i++) { await serve(dishes[i], i); if (!alive) return; first = false }
    // всем, кто без угощения, — «угощайтесь»
    await chips('Всё на столе. Угости всех', 'miirtvit', ['mobrdzandit', 'dajekit'], WHY)
    if (!alive) return
    guests.forEach((g) => { if ((happy[g.id] ?? 0) < NEED) gain(g.id); el[g.id].classList.add('eat') })
    sfx(kit, 'plate')
    await kit.wait(900)
    if (hasNino) {
      await chips('А у Нино день рождения! Поздравь её', 'p_gilotsav_bd', ['mobrdzandit', 'miirtvit'], WHY)
      if (!alive) return
      el.nino.classList.add('party'); sfx(kit, 'pop'); burst(el.nino, 16); kit.confetti?.()
      bubble('nino', `<b lang="ka">მადლობა</b>`); later(() => kit.say('madloba'), 500)
      await kit.wait(1200)
    }
    if (!alive) return
    ctl.innerHTML = `<div class="lg-fin">Гости довольны: ${pleased()} из ${guests.length}</div>`
    head.classList.add('fin'); fx.level(); later(done, 900)
  }
  void run()
}

export const MECHANICS: ModuleMechanics = { wrapLevel, guestsLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
const part = (mech: string, run: Part): Part => Object.assign(run, { mech })
export const RECALL: Record<string, (kit: Kit) => Part> = {
  wrap: (kit) => part('wrapLevel', (stage, lbl, done) => wrapLevel(kit)(stage, { rounds: 2, mode: 'text', when: 'mix', tags: ['self', 'you', 'he', 'mom', 'nino', 'me'], lbl }, done)),
  guests: (kit) => part('guestsLevel', (stage, lbl, done) => guestsLevel(kit)(stage, { guests: 2, dishes: 2, lbl }, done)),
}
