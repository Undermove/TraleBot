// Новые механики модуля «Вчера» (план, раздел 5.2): trailLevel «Следы» и stampLevel «Штамп „сделано“».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её смогут запустить и другие модули (recall.use('past-yesterday.<имя>', opts)),
// и слова с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
// Сцена города (scene.ts) грузится отдельным куском, когда «Следы» открываются.
import type { Kit, Lbl, Mechanic, Part } from '../../lessonkit/types'
import './past-yesterday.css'

/* ═════════ «Следы»: где герой был вчера — нажми дом, Бомбора дойдёт и оставит светящиеся следы ═════════ */
export interface TrailLine { ka: string; ru: string; at?: string }
export interface TrailOpts {
  rounds: number
  /** Сколько мест подряд в одном рассказе. */
  seq?: 1 | 2 | 3
  /** был / пошёл / вперемешку (с ловушками «не был»). */
  verb?: 'was' | 'went' | 'mix'
  /** Показывать перевод фразы. */
  ru?: boolean
  /** Только на слух: текста нет. */
  ear?: boolean
  /** Чтение: фразы идут из текста (письмо), без звука. Строка с at — место, куда идти. */
  text?: TrailLine[]
  lbl?: Lbl
}
// Девять мест сцены 3×3 по рядам: дом — в центре города
export const TOWN = ['cafe', 'pharmacy', 'bank', 'hotel', 'home', 'station', 'park', 'bazaar', 'museum']
const NOT = ['bank', 'pharmacy', 'museum', 'hotel']
const HOME = TOWN.indexOf('home')
interface Item { key: string; place: string; skip: boolean; ka: string; ru: string; audio: string | null }

const trailLevel: Mechanic<TrailOpts> = (kit: Kit) => (stage, { rounds, seq = 1, verb = 'was', ru = false, ear = false, text, lbl }, done) => {
  const { $, cyr, fx } = kit
  let alive = true
  kit.onReset(() => { alive = false })
  const W = (k: string) => kit.W(k)
  const item = (key: string): Item => ({ key, place: String(W(key).place), skip: !!W(key).not, ka: W(key).ka, ru: W(key).ru, audio: key })
  const away = TOWN.filter((p) => p !== 'home')

  // Рассказы шага готовятся заранее: лента «вчера» знает, сколько в ней кружков
  const plan: Item[][] = []
  if (text) plan.push(text.filter((l) => l.at).map((l) => ({ key: '', place: l.at!, skip: false, ka: l.ka, ru: l.ru, audio: null })))
  else {
    let here = 'home', trap = false
    const next = kit.deck(verb === 'was' && seq === 1 ? TOWN : away), nextNot = kit.deck(NOT)
    const fresh = (...no: string[]) => { let p = next(); for (let n = 0; n < 12 && (p === here || no.includes(p)); n++) p = next(); return p }
    for (let r = 0; r < rounds; r++) {
      const items: Item[] = []
      if (seq === 1) {
        const p = fresh()
        if (verb === 'mix' && r > 0 && !trap && Math.random() < 0.5) { trap = true; let x = nextNot(); if (x === p) x = nextNot(); items.push(item('not_' + x)) }
        else { items.push(item((verb === 'went' || (verb === 'mix' && Math.random() < 0.5) ? 'went_' : 'was_') + p)); here = p }
      } else if (seq === 2) {
        const a = fresh('home')
        items.push(item('went_' + a), item('mere_home')); here = 'home'
      } else {
        const a = fresh('home'), b = fresh('home', a)
        items.push(item('jer_' + a))
        if (verb === 'mix' && !trap) { trap = true; let x = nextNot(); for (let n = 0; n < 6 && (x === a || x === b); n++) x = nextNot(); items.push(item('not_' + x)) }
        items.push(item('mere_' + b)); here = b
        if (items.length < 3) { if (r % 2 === 0) { items.push(item('mere_home')); here = 'home' } else { const c = fresh('home', a, b); items.push(item('mere_' + c)); here = c } }
      }
      plan.push(items)
    }
  }
  const total = plan.flat().filter((i) => !i.skip).length
  const traps = plan.flat().some((i) => i.skip)

  kit.fill(stage)
  const head = $(`<div class="round py-count"></div>`)
  const say = $(`<div class="py-say"><span class="py-ava"></span><div class="py-lines"></div><button class="ear" aria-label="Послушать">${kit.EAR}</button></div>`)
  const map = $(`<div class="mapwrap py-map"></div>`)
  const strip = $(`<div class="py-strip"><span class="py-day">вчера</span><div class="py-dots">${Array.from({ length: total }, () => '<i></i>').join('')}</div>${traps ? '<button class="py-skip">не был</button>' : ''}</div>`)
  stage.replaceChildren(head, say, map, strip)
  if (text) say.querySelector('.ear')!.remove()
  const dots = [...strip.querySelectorAll<HTMLElement>('.py-dots i')], skipBtn = strip.querySelector<HTMLButtonElement>('.py-skip')
  let count = 0, streak = 0, r = 0, at = 0, busy = true, first = !lbl
  const score = () => { head.innerHTML = `${lbl ? lbl() + ' · ' : ''}Мест за вчера: <b>${count}</b>${streak >= 3 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()

  void import('./scene').then(({ makeTrailScene }) => {
    if (!alive || !map.isConnected) return
    // пройденные уроки модуля красят город (lessonNo считает с нуля: в уроке 1 пройдено 0); чужой модуль (повторение) видит город уже цветным
    const own = kit.id === 'past-yesterday', stageNo = own ? kit.lessonNo() : 14
    const town = makeTrailScene(map, {
      places: TOWN, icons: TOWN.map((p) => kit.IC(p)), names: TOWN.map((p) => String(W('was_' + p).ru)),
      stage: stageNo, evening: own && stageNo >= 14, start: HOME, reduced: kit.reduced(), fx,
    })
    kit.onReset(() => { town.destroy(); try { delete (window as any).__scene } catch { /* нет окна */ } })
    try { (window as any).__scene = { pose: town.pose, state: () => ({ ...town.state(), count, streak, round: r, item: at }) } } catch { /* нет окна */ }
    // портрет рассказчика — тот же маленький Бомбора, что идёт по городу
    void import('../../lessonkit/puppets').then(({ isoBombora }) => { const f = isoBombora().frame(0, 0), c = document.createElement('canvas'); c.width = f.width; c.height = Math.round(f.height * 0.62); c.getContext('2d')?.drawImage(f, 0, 0); say.querySelector('.py-ava')?.append(c) })

    const cur = () => plan[r][at]
    const want = () => TOWN.indexOf(cur().place)
    const lineEls = () => [...say.querySelectorAll<HTMLElement>('.py-line')]
    const speak = () => { const c = cur(); if (c?.audio) kit.say(c.audio) }
    say.querySelector<HTMLButtonElement>('.ear')?.addEventListener('click', () => { fx.pick(); speak() })
    function aim() {
      // верный ход — на корне сцены и на самой кнопке: автоигрок и тесты ходят по ним
      map.dataset.pick = plan[r].map((i) => (i.skip ? '-' : TOWN.indexOf(i.place))).join(',')
      town.blks.forEach((b) => { delete b.dataset.go }); if (skipBtn) delete skipBtn.dataset.go
      const c = cur(); if (!c) return
      if (c.skip) skipBtn!.dataset.go = '1'; else town.blks[want()].dataset.go = '1'
      lineEls().forEach((el, n) => el.classList.toggle('now', n === lineIndex()))
    }
    // в письме строк больше, чем мест: подсвечиваем ту строку, по которой идём
    const lineIndex = () => (text ? text.indexOf(text.filter((l) => l.at)[at]) : at)
    function round() {
      at = 0
      const rows = text ? text.map((l) => ({ ka: l.ka, ru: l.ru, hide: false })) : plan[r].map((i) => ({ ka: i.ka, ru: i.ru, hide: ear }))
      say.querySelector('.py-lines')!.innerHTML = rows.map((l, n) => `<div class="py-line" data-n="${n}">${rows.length > 1 ? `<i>${n + 1}</i>` : ''}<p><b lang="ka">${l.hide ? '…' : l.ka}</b><span class="tr">${l.hide ? 'слушай' : cyr(l.ka)}</span><span class="ru"${ru ? '' : ' hidden'}>${l.ru}</span></p></div>`).join('')
      say.classList.toggle('many', rows.length > 1); say.classList.toggle('letter', !!text)
      aim(); busy = false
      kit.later(speak, 250)
      if (first) {
        first = false
        kit.later(() => {
          if (busy || cur().skip) return
          kit.ghost(town.blks[want()])
          kit.tip(say, text ? 'Иди по письму: куда Нино пошла сначала? Нажми это место' : ear ? 'Слушай, где он был, и нажми это место в городе' : seq > 1 ? 'Нажимай места по порядку рассказа' : 'Где он был вчера? Нажми это место — Бомбора дойдёт', 'below')
        }, 900)
      }
    }
    const reveal = (n: number, withRu: boolean) => {
      const el = lineEls()[n], c = text ? null : plan[r][n]; if (!el) return
      if (c) { el.querySelector('b')!.textContent = c.ka; el.querySelector('.tr')!.textContent = cyr(c.ka) }
      if (withRu) el.querySelector<HTMLElement>('.ru')!.hidden = false
    }
    async function advance(skipped: boolean) {
      const n = lineIndex()
      lineEls()[n]?.classList.add('done'); reveal(n, false)
      streak++
      if (!skipped) {
        const d = dots[count]; count++
        if (d) { d.innerHTML = kit.IC(cur().place); d.classList.add('on'); kit.burst(d, 8) }
      }
      score()
      if (streak === 3) { town.lamps(); fx.level(); kit.haptic('pop') }
      at++
      if (at < plan[r].length) { aim(); busy = false; kit.later(speak, 200); return }
      r++
      if (r < plan.length) { kit.later(round, 700); return }
      // конец шага: вечер, путь дня — гирляндой, салют; в смеси — короче
      town.blks.forEach((b) => { delete b.dataset.go })
      head.classList.add('fin')
      if (!lbl) { fx.win(); await town.finale() }
      if (!alive) return
      kit.later(() => { kit.unfill(stage); done() }, lbl ? 700 : 900)
    }
    const wrong = (n: number | null) => {
      const c = cur()
      fx.bad(); streak = 0; score(); town.puzzled(); if (n !== null) town.mark(n, 'bad'); else if (skipBtn) kit.shake(skipBtn)
      reveal(lineIndex(), true)
      kit.tip(say, c.skip ? `<b lang="ka">არ</b> — «не»: там он не был. Жми «не был»` : n === null ? 'Он там был — нажми это место в городе' : `Это ${String(W('was_' + TOWN[n]).ru).replace('я был ', '«')}». Перевод открыт — посмотри ещё раз`, 'below')
    }
    town.blks.forEach((b, n) => {
      b.onclick = async () => {
        if (busy || !cur()) return
        kit.unghost()
        if (cur().skip || n !== want()) { wrong(n); return }
        busy = true; kit.untip(); delete b.dataset.go
        fx.pick(); town.mark(n, 'ok')
        await town.walkTo(n)
        if (!alive) return
        town.light(n)
        void advance(false)
      }
    })
    if (skipBtn) skipBtn.onclick = () => {
      if (busy || !cur()) return
      if (!cur().skip) { wrong(null); return }
      busy = true; kit.untip(); delete skipBtn.dataset.go; fx.ok(); kit.burst(skipBtn, 8)
      void advance(true)
    }
    round()
  })
}

/* ═════════ «Штамп „сделано“»: листок вчерашних дел — шлёпни печать, «делаю» станет «сделал» ═════════ */
export interface StampOpts {
  /** Ключи строк листка: у слова есть now (как было) и ka (что стало); stamp — ключ слова на печати. */
  rows: string[]
  /** Сколько печатей на подносе (лишние — ловушки). */
  stamps?: 2 | 3 | 4
  /** Строка: фраза текстом, только картинка или только на слух. */
  mode?: 'text' | 'pic' | 'ear'
  /** Строки-вопросы «ты»: печати без ვ. */
  you?: boolean
  /** Фитиль: листок на время. */
  fuse?: boolean | number
  lbl?: Lbl
}
const STAMPS_I = ['davlie', 'shevchame', 'viqide', 'p_wake', 'p_dress', 'p_breakfast', 'p_work', 'p_lunch', 'p_rest', 'tsavikitkhe', 'movamzade', 'p_sleep']
const STAMPS_YOU = ['dalie', 'shechame', 'tsakhvedi', 'mokhvedi', 'iqide']
const letters = (w: string) => [...w].map((c) => `<u>${c}</u>`).join('')

const stampLevel: Mechanic<StampOpts> = (kit: Kit) => (stage, { rows, stamps = 3, mode = 'text', you = false, fuse, lbl }, done) => {
  const { $, cyr, fx } = kit
  const W = (k: string) => kit.W(k)
  const stampOf = (k: string) => String(W(k).stamp ?? k)
  // слово на печати — последнее слово того, что получится: «ყავა დავლიე» → «დავლიე»
  const form = (sk: string) => W(sk).ka.replace('?', '').split(' ').pop()!
  // другие модули зовут строки именами плана («coffee», «bread»): у нас они лежат как p_coffee, p_bread
  const rowKey = (k: string) => (W(k)?.now ? k : W('p_' + k)?.now ? 'p_' + k : k)
  const all = rows.map(rowKey).filter((k) => W(k)?.now)
  const sheets: string[][] = []
  for (let i = 0; i < all.length; i += 3) sheets.push(all.slice(i, i + 3))
  if (!sheets.length) { done(); return }
  let s = 0, streak = 0, firstHint = !lbl, timer = 0
  kit.fill(stage)
  const finish = () => { kit.unfill(stage); done() }

  function sheet() {
    const keys = sheets[s]
    const need = [...new Set(keys.map(stampOf))]
    // ловушки: в «ты» — формы «я» этих же дел, иначе — печати других дел
    const pool = you ? [...keys.map((k) => String(W(k).nowA)).map((k) => stampOf(k)), ...STAMPS_YOU] : STAMPS_I
    const traps = kit.shuffle(pool.filter((k) => !need.includes(k) && !need.some((n) => form(n) === form(k)))).filter((k, i, a) => a.findIndex((x) => form(x) === form(k)) === i)
    const tray = kit.shuffle([...need, ...traps.slice(0, Math.max(0, stamps - need.length))])
    const head = $(`<div class="round"></div>`)
    const fz = fuse ? $(`<div class="fuse"><i></i></div>`) : null
    const paper = $(`<div class="py-sheet m-${mode}"><div class="py-sheet-top"><b>вчера</b><span>${you ? 'спроси: а ты?' : 'что из этого сделано'}</span><i></i></div>
      ${keys.map((k) => { const w = W(k), now = String(w.now).split(' '); return `<div class="py-row" role="button" tabindex="0" data-k="${k}" data-need="${form(stampOf(k))}">
        <span class="py-ic">${kit.IC(String(w.nowIc ?? k))}</span>
        <span class="py-txt"><b lang="ka">${now.map((x, i) => `<em class="${i === now.length - 1 ? 'v' : 'o'}">${letters(x)}</em>`).join(' ')}</b><small class="tr">${cyr(String(w.now))}</small><small class="ru">${w.nowRu}</small></span>
        ${mode === 'ear' ? `<span class="py-ear">${kit.EAR}</span>` : ''}<span class="py-mark"></span></div>` }).join('')}</div>`)
    const trayEl = $(`<div class="py-tray n${tray.length}">${tray.map((k) => `<button class="py-stamp" data-k="${k}" data-w="${form(k)}"><i class="h"></i><span class="face"><b lang="ka">${form(k)}</b><small>${cyr(form(k))}</small></span></button>`).join('')}</div>`)
    stage.replaceChildren(head, ...(fz ? [fz] : []), paper, trayEl)
    const rowEls = [...paper.querySelectorAll<HTMLElement>('.py-row')], stampEls = [...trayEl.querySelectorAll<HTMLButtonElement>('.py-stamp')]
    let left = keys.length, sel: HTMLButtonElement | null = null
    const open = () => rowEls.filter((x) => !x.classList.contains('done'))
    const score = () => { head.innerHTML = `${lbl ? lbl() + ' · ' : sheets.length > 1 ? `Листок ${s + 1} из ${sheets.length} · ` : ''}Сделано ${keys.length - left} из ${keys.length}${streak >= 3 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
    // для автоигрока: печать первой несделанной строки, потом сама строка
    const aim = () => {
      stampEls.forEach((x) => { delete x.dataset.go }); rowEls.forEach((x) => { delete x.dataset.go })
      const row = open()[0]; if (!row) return
      if (sel && sel.dataset.w === row.dataset.need) row.dataset.go = '1'
      else stampEls.find((x) => x.dataset.w === row.dataset.need)!.dataset.go = '1'
    }
    const listen = () => { const row = open()[0]; if (row && mode === 'ear') { rowEls.forEach((x) => x.classList.toggle('talk', x === row)); kit.say(String(W(row.dataset.k!).nowA)) } }
    const pick = (st: HTMLButtonElement | null) => { sel = st; stampEls.forEach((x) => x.classList.toggle('sel', x === st)); aim() }

    function hit(st: HTMLButtonElement, row: HTMLElement) {
      if (row.classList.contains('done')) return
      kit.unghost()
      const k = row.dataset.k!, w = W(k)
      if (st.dataset.w !== row.dataset.need) {
        // печать отскакивает; подсказка — по смыслу
        fx.bad(); streak = 0; score(); st.classList.remove('bounce'); void st.offsetWidth; st.classList.add('bounce'); kit.later(() => st.classList.remove('bounce'), 420); pick(null)
        const bad = W(st.dataset.k!), badRu = String(bad.ru).split(' ').slice(0, 2).join(' ')
        kit.tip(row, you && !STAMPS_YOU.includes(st.dataset.k!) ? `<b lang="ka">${st.dataset.w}</b> — это «я». Спрашиваешь «ты» — без <b lang="ka">ვ</b>` : `<b lang="ka">${st.dataset.w}</b> — «${badRu}». А тут — «${w.nowRu}»: нужна <b lang="ka">${row.dataset.need}</b>`, 'above')
        return
      }
      kit.untip(); pick(null)
      row.classList.add('done', 'slam'); left--; streak++
      // шлепок: печать падает на строку, чернильное кольцо, низкий стук
      const fly = $(`<div class="py-stamp py-fly">${st.innerHTML}</div>`)
      row.append(fly, $(`<i class="py-ring"></i>`))
      kit.haptic('snap'); kit.tone(120, 0.16, 'sine', 0.3, 70)
      kit.later(() => {
        // строка меняется на глазах: слово-дело переворачивается, -ს у предмета отваливается и падает
        const was = String(w.now).split(' '), now = w.ka.replace('?', '').split(' ')
        const v = row.querySelector<HTMLElement>('em.v')!, o = row.querySelector<HTMLElement>('em.o')
        v.classList.add('flip')
        kit.later(() => { v.innerHTML = letters(now[now.length - 1]) + (w.ka.endsWith('?') ? '<u>?</u>' : ''); v.classList.remove('flip'); v.classList.add('got') }, 180)
        if (o && was[0] !== now[0]) {
          const last = o.lastElementChild as HTMLElement
          last.classList.add('fall')
          if (now[0].length >= was[0].length) kit.later(() => { o.insertAdjacentHTML('beforeend', `<u class="grow">${now[0].slice(-1)}</u>`) }, 380)
          kit.later(() => last.remove(), 620)
        }
        row.querySelector('.py-ic')!.innerHTML = kit.IC(k)
        row.querySelector('.tr')!.textContent = cyr(w.ka); row.querySelector('.ru')!.textContent = w.ru
        row.querySelector('.py-mark')!.innerHTML = '<span>сделано</span>'
        fx.ok(); kit.burst(row.querySelector('.py-mark'), 10); kit.say(k)
        fly.remove(); score()
      }, 260)
      kit.later(() => {
        row.classList.remove('slam')
        if (left > 0) { aim(); kit.later(listen, 300); return }
        clearInterval(timer)
        // листок закрыт: отрывается, под ним следующий
        paper.classList.add('tear'); if (streak >= 3) { fx.level(); kit.burst(paper, 18) }
        s++
        kit.later(s < sheets.length ? sheet : finish, 900)
      }, 1150)
    }
    stampEls.forEach((st) => kit.draggable(st, {
      targets: open, drop: (t) => hit(st, t as HTMLElement),
      tap: () => { fx.pick(); kit.untip(); pick(sel === st ? null : st) },
    }))
    rowEls.forEach((row) => row.onclick = () => {
      if (row.classList.contains('done')) { kit.say(row.dataset.k!); return }
      if (sel) hit(sel, row)
      else if (mode === 'ear') { fx.pick(); kit.say(String(W(row.dataset.k!).nowA)) }
      else kit.tip(trayEl, 'Сначала возьми печать', 'above')
    })
    function startFuse() {
      let t = 1; fz!.classList.remove('low')
      const ms = typeof fuse === 'number' ? fuse : 16000
      timer = kit.every(() => {
        t -= 100 / ms; (fz!.firstElementChild as HTMLElement).style.transform = `scaleX(${Math.max(t, 0)})`
        if (t < 0.3 && !fz!.classList.contains('low')) { fz!.classList.add('low'); kit.haptic('soft') }
        if (t <= 0) { clearInterval(timer); if (left > 0) { kit.tip(paper, 'Время вышло — ничего страшного, начни листок ещё раз', 'below'); fx.bad(); streak = 0; kit.later(sheet, 1200) } }
      }, 100) as unknown as number
    }
    score(); aim()
    if (fz) startFuse()
    kit.later(listen, 400)
    if (firstHint) {
      firstHint = false
      kit.later(() => {
        const row = open()[0]; if (!row) return
        kit.ghost(stampEls.find((x) => x.dataset.w === row.dataset.need)!, row)
        kit.tip(paper, you ? 'Спроси кота: «а ты?» Шлёпни печать без <b lang="ka">ვ</b>' : mode === 'ear' ? 'Слушай дело и шлёпни печать «сделал»' : 'Перетащи печать на дело — «делаю» станет «сделал»', 'below')
      }, 700)
    }
  }
  sheet()
}

export const MECHANICS = { trailLevel, stampLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля
export const RECALL: Record<string, (kit: Kit) => Part> = {
  trail: (kit) => Object.assign((stage: HTMLElement, lbl: Lbl, done: () => void) => trailLevel(kit)(stage, { rounds: 1, seq: 1, verb: 'went', lbl }, done), { mech: 'trailLevel' }),
  stamp: (kit) => Object.assign((stage: HTMLElement, lbl: Lbl, done: () => void) => stampLevel(kit)(stage, { rows: kit.shuffle(['p_coffee', 'p_khach', 'p_bread', 'p_wake', 'p_work', 'p_sleep']).slice(0, 3), stamps: 3, lbl }, done), { mech: 'stampLevel' }),
}
