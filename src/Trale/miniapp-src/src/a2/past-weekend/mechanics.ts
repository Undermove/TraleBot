// Новые механики модуля «Выходные» (план, раздел 7.2): tripLevel «Поездка» и frameLevel «Собери кадр».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её смогут запустить и другие модули (recall.use('past-weekend.<имя>', opts)),
// и слова с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
// Сцена поездки (холст, графика карты курса) грузится отдельным куском — только когда шаг открыт.
import type { Kit, Lbl, Mechanic, Part } from '../../lessonkit/types'
import { DATA, PLACE_WORD, SHOTS, TRIPS, TRIP_BACK, type ShotDef, type TripDef } from './data'
import type { Place, TripScene } from './scene'
import './past-weekend.css'

const PH = DATA.PHRASES
const clipOf = (k: string) => PH[k]?.a ?? k
/** Подписи мест на карте — по-русски: ученик читает грузинскую фразу и сам находит место. */
const PLACE_RU: Record<string, string> = { bat: 'Батуми', sea: 'море', vil: 'деревня', kut: 'Кутаиси', mta: 'горы', tbi: 'Тбилиси' }
const PLACE_IC: Record<string, string> = { bat: 'saxli', sea: 'sea', vil: 'vil', kut: 'kut', mta: 'mta', tbi: 'tbi' }
const WHO_IC = { we: 'gang', i: 'solo', they: 'friends' }

/* ───────── Альбом выходных: снимки копятся весь модуль (в памяти телефона) ───────── */
const ALBUM_KEY = 'pw-album', SEEN_KEY = 'pw-visited'
const load = (key: string): string[] => { try { const v = JSON.parse(localStorage.getItem(key) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [] } catch { return [] } }
const save = (key: string, v: string[]) => { try { localStorage.setItem(key, JSON.stringify(v.slice(-24))) } catch { /* память недоступна — альбом живёт до конца урока */ } }
export const albumShots = () => load(ALBUM_KEY)
const polaroid = (kit: Kit, ic: string, cls = '') => `<span class="pw-pol ${cls}"><i>${kit.IC(ic)}</i></span>`

/** Альбом на весь шаг: снимки ложатся веером, счёт. Автоматически закрывается (или по кнопке, если задан btn). */
export function albumSpread(kit: Kit, stage: HTMLElement, shots: string[], o: { title: string; btn?: string }, done: () => void) {
  const list = [...new Set(shots)].slice(-5) // веер из пяти разных снимков помещается и на 320
  const el = kit.$(`<div class="pw-spread"><b class="pw-spread-t">${o.title}</b><div class="pw-fan">${list.map((ic, i) => `<span class="pw-pol big" style="--i:${i};--n:${list.length};--r:${((i - (list.length - 1) / 2) * 9).toFixed(1)}deg">${`<i>${kit.IC(ic)}</i>`}</span>`).join('')}</div><span class="pw-count">Снимков: <b>${shots.length}</b></span></div>`)
  stage.append(el)
  list.forEach((_, i) => kit.later(() => { kit.fx.tick(); kit.haptic('soft') }, 180 + i * 130))
  kit.later(() => { kit.fx.win(); kit.burst(el.querySelector('.pw-fan'), 18) }, 260 + list.length * 130)
  if (o.btn) { const b = kit.$(`<button class="cta" data-go="1">${o.btn}</button>`); b.onclick = () => { kit.fx.pick(); done() }; kit.later(() => el.append(b), 500 + list.length * 130) }
  else kit.later(done, 2300 + list.length * 130)
}

/* ───────── tripLevel «Поездка» ───────── */
export interface TripOpts {
  rounds: number
  /** Кто едет: «мы», «они» или «я и мы» вперемешку (в маршрутке один Бомбора или вся компания). */
  who?: 'we' | 'they' | 'mix'
  /** Фразы с არ: никуда не ездили — жмёшь на дом. */
  neg?: boolean
  /** На слух: фразы не видно. */
  ear?: boolean
  /** Два хода: поехали туда, потом вернулись в Батуми. */
  back?: boolean
  lbl?: Lbl
  /** Сколько мест в игре: 3 (море, Кутаиси, Тбилиси) или 5 (плюс деревня и горы). По умолчанию 5. */
  places?: 3 | 5
  /** Фразы с днём недели (შაბათს, კვირას). */
  day?: boolean
  /** Показать перевод под фразой (первые уроки). */
  ru?: boolean
  /** Маршрут задан текстом: ключи фраз по порядку (открытка Нино). */
  text?: string[]
}

const tripLevel: Mechanic<TripOpts> = (kit: Kit) => (stage, o, done) => {
  const { $, fx, later, tip, untip, ghost, unghost, cyr } = kit
  const inMix = !!o.lbl
  const spotsOf = o.places === 3 ? ['sea', 'kut', 'tbi'] : ['sea', 'kut', 'tbi', 'vil', 'mta']
  const whoOk = (t: TripDef) => (o.who === 'they' ? t.who === 'they' : o.who === 'mix' ? t.who !== 'they' : t.who === 'we')
  const base = TRIPS.filter((t) => !t.neg && whoOk(t) && spotsOf.includes(t.to))
  const withDay = base.filter((t) => !!t.day === !!o.day)
  const posDeck = kit.deck(withDay.length >= 2 ? withDay : base)
  const negDeck = kit.deck(TRIPS.filter((t) => t.neg && (o.places !== 3 || t.k === 't_not_sea' || t.k === 't_not_kut')))
  const byKey = (k: string) => TRIPS.find((t) => t.k === k) ?? (k === TRIP_BACK ? { k, who: 'we' as const, to: 'bat' } : TRIPS[0])
  const rounds = o.text ? o.text.length : o.rounds
  // с არ — через раз: сначала поездка, потом «не ездил», чтобы не угадывать
  const pick = (r: number): TripDef => (o.text ? byKey(o.text[r]) : o.neg && r % 2 === (inMix ? 0 : 1) ? negDeck() : posDeck())

  stage.replaceChildren(); kit.fill(stage)
  const album = load(ALBUM_KEY), startN = album.length
  let streak = 0, r = 0, first = !inMix, scene: TripScene | null = null, alive = true
  const head = $(`<div class="round pw-head"></div>`)
  const say = $(`<div class="pw-say"><span class="pw-who"></span><div class="pw-txt"><b lang="ka"></b><span class="tr"></span><span class="ru"></span></div><button class="ear" aria-label="Послушать">${kit.EAR}</button></div>`)
  const map = $(`<div class="pw-map" data-pick=""><div class="pw-wait">Заводим маршрутку…</div></div>`)
  const strip = $(`<div class="pw-album"><div class="pw-thumbs">${album.slice(-6).map((ic) => polaroid(kit, ic)).join('')}</div><span class="pw-count">Снимков: <b>${album.length}</b></span></div>`)
  stage.append(head, say, map, strip)
  const count = () => {
    head.innerHTML = `${o.lbl ? o.lbl() : `Поездка ${Math.min(r + 1, rounds)} из ${rounds}`}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}`
    strip.querySelector('.pw-count b')!.textContent = String(album.length)
  }
  let cur: TripDef, clip = '', phase: 'go' | 'back' | 'busy' = 'busy'
  const spots: Record<string, HTMLButtonElement> = {}
  say.querySelector<HTMLElement>('.ear')!.onclick = () => { fx.pick(); kit.say(clip) }

  const show = (k: string, who: TripDef['who']) => {
    const p = PH[k]; clip = clipOf(k)
    say.querySelector('.pw-who')!.innerHTML = kit.IC(WHO_IC[who])
    const b = say.querySelector('b')!, tr = say.querySelector('.tr')!, ru = say.querySelector('.ru')!
    say.classList.remove('flash'); void say.offsetWidth; say.classList.add('flash')
    b.textContent = o.ear ? '…' : p.ka; tr.textContent = o.ear ? 'слушай' : cyr(p.ka); ru.textContent = o.ru && !o.ear ? p.ru : ''
    say.dataset.ru = p.ru; say.dataset.ka = p.ka
    later(() => alive && kit.say(clip), 250)
  }
  const reveal = () => { const b = say.querySelector('b')!; b.textContent = say.dataset.ka ?? ''; say.querySelector('.tr')!.textContent = cyr(say.dataset.ka ?? ''); say.querySelector('.ru')!.textContent = say.dataset.ru ?? '' }
  const arm = (target: string) => {
    map.dataset.pick = target
    Object.entries(spots).forEach(([p, b]) => { b.disabled = false; if (p === target) b.dataset.go = '1'; else delete b.dataset.go })
  }
  const disarm = () => Object.values(spots).forEach((b) => { b.disabled = true; delete b.dataset.go })

  function snap(place: string) {
    // щёлкает затвор, снимок-полароид летит в альбом
    scene!.shutter()
    const ic = PLACE_IC[place], from = spots[place].getBoundingClientRect(), host = map.getBoundingClientRect()
    const fly = $(polaroid(kit, ic, 'fly')); map.append(fly)
    fly.style.left = `${from.left - host.left + from.width / 2 - 24}px`; fly.style.top = `${from.top - host.top}px`
    const to = strip.querySelector('.pw-thumbs')!.getBoundingClientRect()
    void fly.offsetWidth
    fly.style.transform = `translate(${to.right - from.left - from.width / 2 - 4}px, ${to.top - from.top + 2}px) scale(.62) rotate(${album.length % 2 ? 6 : -6}deg)`
    album.push(ic); save(ALBUM_KEY, album)
    later(() => {
      fly.remove(); const th = strip.querySelector('.pw-thumbs')!
      th.insertAdjacentHTML('beforeend', polaroid(kit, ic, 'in')); while (th.children.length > 6) th.firstElementChild!.remove()
      fx.drop(); count()
    }, 560)
  }

  function round() {
    if (!alive) return
    cur = pick(r); phase = 'go'; count()
    scene!.riders(cur.who)
    show(cur.k, cur.who); arm(cur.to)
    if (first) {
      first = false
      later(() => { if (phase === 'go') { ghost(spots[cur.to]); tip(map, 'Куда они ездили? Нажми это место на карте', 'above') } }, 900)
    }
  }
  const next = () => {
    r++
    if (r < rounds) return round()
    count(); disarm()
    if (inMix) return later(finish, 500)
    // конец шага: альбом раскрывается, снимки ложатся веером
    later(() => {
      if (!alive) return
      const fresh = album.slice(startN)
      const sp = $(`<div class="pw-over"></div>`); map.append(sp)
      albumSpread(kit, sp, fresh.length ? fresh : album, { title: 'Альбом выходных' }, finish)
      strip.querySelector('.pw-count b')!.textContent = String(album.length)
    }, 500)
  }
  function finish() { if (!alive) return; alive = false; scene?.destroy(); kit.unfill(stage); done() }

  function press(p: string) {
    if (phase === 'busy' || !scene) return
    untip(); unghost()
    const want = map.dataset.pick
    if (p !== want) {
      fx.bad(); streak = 0; count(); scene.honk()
      spots[p].classList.remove('bad'); void spots[p].offsetWidth; spots[p].classList.add('bad')
      reveal()
      tip(spots[p], cur.neg && phase === 'go' ? `<b lang="ka">არ</b> — «не»: никуда не ездили. Жми на дом в Батуми` : `Это «${PLACE_RU[p]}». Перечитай фразу — перевод открыт`, p === 'mta' ? 'below' : 'above')
      return
    }
    const was = phase; phase = 'busy'; disarm(); fx.ok()
    const arrive = () => {
      if (!alive) return
      scene!.bloom(p as Place)
      const seen = new Set(load(SEEN_KEY)); seen.add(p); save(SEEN_KEY, [...seen])
      kit.burst(spots[p], 12); spots[p].classList.add('lit')
      if (o.ear) reveal()
      if (was === 'back') { streak++; count(); return later(next, 900) }
      snap(p)
      streak++
      if (streak === 3) later(() => scene?.rainbow(), 500)
      if (o.back && !cur.neg) {
        later(() => { if (!alive) return; phase = 'back'; show(TRIP_BACK, cur.who === 'they' ? 'we' : cur.who); scene!.riders('we'); arm('bat') }, 1300)
      } else if (p !== 'bat') {
        // домой маршрутка возвращается сама
        later(() => { if (!alive) return; scene!.drive('bat').then(() => alive && next()) }, 1100)
      } else later(next, 1300)
    }
    scene.drive(p as Place).then(arrive)
  }

  // сцена — отдельным куском: холст и графика карты не лежат в общем бандле
  void import('./scene').then(({ makeTripScene }) => {
    if (!alive || !map.isConnected) return
    map.querySelector('.pw-wait')?.remove()
    scene = makeTripScene(map, { visited: load(SEEN_KEY) as Place[] })
    const place = () => {
      const pts = scene!.spots()
      for (const [p, q] of Object.entries(pts)) {
        const b = spots[p] ?? (spots[p] = Object.assign($(`<button class="pw-spot" data-p="${p}" aria-label="${PLACE_RU[p]}" disabled><span class="pw-sign">${PLACE_RU[p]}</span></button>`) as HTMLButtonElement, {}))
        if (!b.isConnected) { map.append(b); b.onclick = () => press(p) }
        b.hidden = p !== 'bat' && !spotsOf.includes(p)
        b.style.left = `${q.x}px`; b.style.top = `${q.y}px`; b.style.setProperty('--r', `${Math.max(26, q.r)}px`)
        if (scene!.visited().includes(p as Place)) b.classList.add('lit')
      }
    }
    place(); map.addEventListener('pw-layout', place)
    round()
  })
  kit.onReset(() => { alive = false; scene?.destroy(); scene = null })
  count()
}

/* ───────── frameLevel «Собери кадр» ───────── */
export interface FrameShot { who?: 'i' | 'we'; where: string; what?: string }
export interface FrameOpts {
  shots: FrameShot[]
  /** Сколько мест в рамке: 2 (фон + герои или фон + погода) или 3 (фон + герои + предмет). */
  slots: 2 | 3
  ear?: boolean
  lbl?: Lbl
  /** Сколько лишних деталей в лотке (по умолчанию 2 для двух мест и 3 для трёх). */
  extra?: number
}
type Kind = 'where' | 'who' | 'what'
const PIECE_RU: Record<string, string> = { sea: 'море', vil: 'деревня', mta: 'горы', kino: 'кино', teatri: 'театр', kut: 'Кутаиси', tbi: 'Тбилиси', saxli: 'дом',
  i: 'один', we: 'вся компания', ball: 'футбол', mtsvadi: 'шашлык', wine: 'вино', song: 'песня', dance: 'танец', film: 'фильм', book: 'книга', sunny: 'тепло', snowy: 'холодно' }
const PIECE_IC: Record<string, string> = { i: 'solo', we: 'gang' }
const POOL: Record<Kind, string[]> = { where: ['sea', 'vil', 'mta', 'kino', 'teatri', 'kut'], who: ['i', 'we'], what: ['ball', 'mtsvadi', 'wine', 'song', 'dance', 'film', 'book'] }
const SLOT_CAP: Record<Kind, string> = { where: 'где', who: 'кто', what: 'что' }
const WEATHER = ['sunny', 'snowy']
const shotOf = (s: FrameShot): ShotDef => SHOTS.find((d) => d.where === s.where && d.who === s.who && d.what === s.what) ?? SHOTS[0]

const frameLevel: Mechanic<FrameOpts> = (kit: Kit) => (stage, o, done) => {
  const { $, fx, later, tip, untip, ghost, unghost, cyr, shuffle } = kit
  const next = kit.deck(o.shots.map(shotOf))
  const total = o.lbl ? 1 : o.shots.length
  let r = 0, made = 0, streak = 0, first = !o.lbl
  const ic = (k: string) => kit.IC(PIECE_IC[k] ?? k)

  function round() {
    stage.replaceChildren(); untip(); unghost()
    const shot = next(), p = PH[shot.k], clip = clipOf(shot.k)
    const need: Partial<Record<Kind, string>> = { where: shot.where }
    if (shot.who) need.who = shot.who
    if (shot.what) need.what = shot.what
    const kinds = (['where', 'who', 'what'] as Kind[]).filter((k) => need[k])
    const weather = !!shot.what && WEATHER.includes(shot.what)
    // слова подписи: первое — место, последнее — кто (по хвостику), середина — предмет или погода
    const words = p.ka.split(' ')
    const kindOf = (i: number): Kind => (i === 0 ? 'where' : need.who && i === words.length - 1 ? 'who' : need.what ? 'what' : 'who')
    const cap = $(`<div class="pw-cap">${o.ear ? `<span class="hidden-txt">Слушай подпись</span>` : `<b lang="ka">${words.map((w, i) => `<span data-kind="${kindOf(i)}">${w}</span>`).join(' ')}</b><span class="tr">${cyr(p.ka)}</span>`}<button class="ear" aria-label="Послушать">${kit.EAR}</button></div>`)
    cap.querySelector<HTMLElement>('.ear')!.onclick = () => { fx.pick(); kit.say(clip) }
    const frame = $(`<div class="pw-frame${weather ? ' sky' : ''}" data-need='${JSON.stringify(kinds.map((k) => need[k]))}'><div class="pw-photo">
      ${kinds.map((k) => `<div class="pw-slot ${k}" data-kind="${k}"><span>${k === 'what' && weather ? 'погода' : SLOT_CAP[k]}</span></div>`).join('')}<i class="pw-flash"></i></div><div class="pw-under"></div></div>`)
    // лоток: нужные детали и лишние того же рода
    const extra = o.extra ?? (o.slots === 3 ? 3 : 2)
    const whatPool = weather ? WEATHER : POOL.what
    const spare = shuffle([...POOL.where.filter((x) => x !== need.where).map((x) => ['where', x]), ...(need.who ? POOL.who.filter((x) => x !== need.who).map((x) => ['who', x]) : []),
      ...(need.what ? whatPool.filter((x) => x !== need.what).map((x) => ['what', x]) : [])] as [Kind, string][])
    // лишний герой есть всегда, когда в кадре есть герой: «я или мы» — главное различие урока
    const must = spare.filter(([k]) => k === 'who' || (weather && k === 'what')), rest = spare.filter((x) => !must.includes(x))
    const pieces = shuffle([...kinds.map((k) => [k, need[k]!] as [Kind, string]), ...[...must, ...rest].slice(0, Math.max(extra, must.length))])
    const tray = $(`<div class="pw-tray" style="--n:${pieces.length > 6 ? 4 : pieces.length > 4 ? 3 : pieces.length}">${pieces.map(([k, x]) => `<button class="pw-piece ${k}" data-kind="${k}" data-k="${x}" aria-label="${PIECE_RU[x] ?? x}">${ic(x)}</button>`).join('')}</div>`)
    const head = $(`<div class="round">${o.lbl ? o.lbl() : `Кадр ${r + 1} из ${total}`} · Кадров: <b class="pw-made">${made}</b>${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}</div>`)
    stage.append(head, cap, frame, tray)
    later(() => kit.say(clip), 250)
    const got: Partial<Record<Kind, boolean>> = {}
    const tiles = [...tray.querySelectorAll<HTMLButtonElement>('.pw-piece')]
    const markGo = () => { let n = 0; tiles.forEach((t) => delete t.dataset.go); kinds.forEach((k) => { if (!got[k]) tiles.find((t) => t.dataset.kind === k && t.dataset.k === need[k])!.dataset.go = String(++n) }) }
    markGo()
    const put = (t: HTMLButtonElement) => {
      const k = t.dataset.kind as Kind, x = t.dataset.k!
      if (got[k] && need[k] === x) return
      if (need[k] !== x) {
        // лишняя деталь выскальзывает из рамки, в подписи загорается слово, к которому она относится
        fx.bad(); streak = 0; kit.shake(t)
        const ghostPiece = $(`<span class="pw-slip">${ic(x)}</span>`); frame.querySelector('.pw-photo')!.append(ghostPiece); later(() => ghostPiece.remove(), 700)
        const w = cap.querySelector<HTMLElement>(`[data-kind="${k}"]`)
        if (w) { cap.querySelectorAll('.hot').forEach((e) => e.classList.remove('hot')); w.classList.add('hot'); tip(t, `Это «${PIECE_RU[x] ?? x}». Смотри слово <b lang="ka">${w.textContent}</b>`, 'above') }
        else tip(t, `Это «${PIECE_RU[x] ?? x}». Послушай подпись ещё раз`, 'above')
        return
      }
      got[k] = true; fx.drop(); fx.ok(); untip(); unghost(); t.classList.add('used')
      cap.querySelector(`[data-kind="${k}"]`)?.classList.remove('hot'); cap.querySelector(`[data-kind="${k}"]`)?.classList.add('ok')
      const slot = frame.querySelector<HTMLElement>(`.pw-slot.${k}`)!
      slot.classList.add('full'); slot.innerHTML = ic(x); if (k === 'what' && x === 'snowy') frame.classList.add('cold')
      kit.burst(slot, 8); markGo()
      if (kinds.every((q) => got[q])) later(shoot, 450)
    }
    function shoot() {
      // кадр оживает на секунду, щёлкает затвор
      frame.classList.add('live'); kit.haptic('pop')
      later(() => {
        frame.classList.add('shot'); kit.tone(1800, 0.05, 'square', 0.05); kit.tone(900, 0.08, 'square', 0.04); fx.ok()
        frame.querySelector('.pw-under')!.innerHTML = `<b lang="ka">${p.ka}</b><span>${p.ru}</span>`
        if (o.ear) cap.innerHTML = `<b lang="ka">${p.ka}</b><span class="tr">${cyr(p.ka)}</span>`
        made++; streak++; head.querySelector('.pw-made')!.textContent = String(made); kit.burst(frame, streak >= 3 ? 22 : 12)
      }, 900)
      later(() => { frame.classList.add('away'); fx.pick() }, 2500)
      later(() => { r++; if (r < total) round(); else done() }, 2900)
    }
    tiles.forEach((t) => kit.draggable(t, { targets: () => [frame], drop: () => put(t), tap: () => put(t) }))
    if (first) {
      first = false
      later(() => { const t = tiles.find((x) => x.dataset.go === '1'); if (t && !t.classList.contains('used')) { ghost(t, frame.querySelector('.pw-photo')); tip(frame, 'Собери снимок по подписи: перетащи детали в рамку', 'above') } }, 700)
    }
  }
  round()
}

export const MECHANICS = { tripLevel, frameLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля
export const RECALL: Record<string, (kit: Kit) => Part> = {
  trip: (kit) => Object.assign((stage: HTMLElement, lbl: Lbl, done: () => void) => tripLevel(kit)(stage, { rounds: 1, who: 'we', lbl }, done), { mech: 'tripLevel' }),
  frame: (kit) => Object.assign((stage: HTMLElement, lbl: Lbl, done: () => void) => frameLevel(kit)(stage, { shots: [{ where: 'sea', who: 'we', what: 'ball' }, { where: 'vil', who: 'we', what: 'mtsvadi' }], slots: 3, lbl }, done), { mech: 'frameLevel' }),
}
/** Картинки мест и слов-мест — нужны альбому и финалу. */
export { PLACE_IC, PLACE_WORD }
