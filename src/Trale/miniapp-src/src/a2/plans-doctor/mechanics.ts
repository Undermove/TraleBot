// Новые механики модуля «Врач и срочное» (план, раздел 11.2): careLevel, pillboxLevel.
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её смогут запустить и другие модули (recall.use('plans-doctor.<имя>', opts)),
// и слова с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
// Холст сцены (scene.ts) грузится отдельным куском, когда игра началась: в общий бандл попадает только этот файл.
import type { Kit, Lbl, Mechanic, ModuleMechanics, Part } from '../../lessonkit/types'
import type { CareScene } from './scene'
import './plans-doctor.css'

const PARTS = ['tavi', 'qeli', 'mutseli', 'kheli', 'pekhi', 'zurgi', 'tvali', 'quri', 'kbili']

/* ───────── careLevel — «Что болит» ─────────
   Бомбора (или Нино про него, или врач тебе) говорит, что болит. Ученик поворачивает объёмную куклу пальцем
   и кладёт грелку туда, где болит. Спина — сзади: куклу надо повернуть. */
export interface CareOpts {
  rounds: number
  /** Сколько частей тела в игре (3, 6, 9) или их ключи; 'fever' — раунд с градусником (სიცხე მაქვს). */
  parts?: number | string[]
  /** me — говорит Бомбора; he — Нино про Бомбору; you — врач спрашивает тебя, сначала ответь плиткой; mix — вперемешку. */
  who?: 'me' | 'you' | 'he' | 'mix'
  /** Только на слух: текст открывается после верного хода. */
  ear?: boolean
  /** Обязательно будет раунд со спиной — куклу придётся повернуть. */
  turn?: boolean
  lbl?: Lbl
}

const careLevel: Mechanic<CareOpts> = (kit: Kit) => (stage, { rounds, parts = 3, who = 'me', ear = false, turn = false, lbl }, done) => {
  const { $, cyr, fx } = kit
  const W = (k: string) => kit.W(k)
  const pool = (Array.isArray(parts) ? parts : PARTS.slice(0, parts)).filter(p => p === 'fever' || PARTS.includes(p))
  const bodyPool = pool.filter(p => p !== 'fever')
  const twoTools = pool.includes('fever')
  const next = kit.deck(pool)
  // порядок раундов: без повторов подряд; с turn — спина обязательно встретится (не первой)
  const order: string[] = []
  for (let i = 0; i < rounds; i++) order.push(next())
  if (turn && bodyPool.includes('zurgi') && !order.includes('zurgi')) order[Math.min(order.length - 1, 1)] = 'zurgi'
  if (order.length > 1 && order[0] === 'zurgi') { const j = order.findIndex(p => p !== 'zurgi'); if (j > 0) [order[0], order[j]] = [order[j], order[0]] }

  stage.replaceChildren(); kit.fill(stage)
  const root = $(`<div class="pd-care-root"></div>`)
  const head = $(`<div class="round"></div>`)
  const spk = $(`<div class="spk pd-spk"><div class="ava"></div><div class="sbub"><b lang="ka"></b><span class="tr"></span><span class="ru"></span></div><button class="ear" aria-label="Послушать">${kit.EAR}</button></div>`)
  const mid = $(`<div class="pd-mid"></div>`)
  const tray = $(`<div class="pd-tray"></div>`)
  root.append(head, spk, mid, tray); stage.append(root)

  let r = 0, score = 0, streak = 0, over = false, scene: CareScene | null = null
  let cur = '', curWho: 'me' | 'you' | 'he' = 'me', tool: 'heater' | 'thermo' | null = null, answered = true, misses = 0, clip = ''
  const needTool = () => cur === 'fever' ? 'thermo' : 'heater'
  const target = () => cur === 'fever' ? 'tavi' : cur
  const count = () => { head.innerHTML = `${lbl ? lbl() + ' · ' : ''}Помог: ${score} ${score % 10 === 1 && score !== 11 ? 'раз' : score % 10 >= 2 && score % 10 <= 4 && (score < 10 || score > 20) ? 'раза' : 'раз'}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  spk.querySelector<HTMLElement>('.ear')!.onclick = () => { fx.pick(); kit.say(clip) }

  // что сейчас верный ход — помечено data-go: нужный инструмент, потом кнопка поворота, потом место на кукле
  const mark = () => {
    root.querySelectorAll('[data-go]').forEach(e => e.removeAttribute('data-go'))
    if (over || !scene) return
    if (!answered) { tray.querySelector<HTMLElement>(`.chip[data-k="${cur}_mtkiva"]`)?.setAttribute('data-go', '1'); return }
    if (twoTools && tool !== needTool()) { tray.querySelector<HTMLElement>(`.pd-tool[data-tool="${needTool()}"]`)?.setAttribute('data-go', '1'); return }
    if (!scene.visible(target())) { scene.turnBtn.setAttribute('data-go', '1'); return }
    scene.zone(target())?.setAttribute('data-go', '1')
  }

  const speak = (ka: string, ru: string, hide: boolean) => {
    const b = spk.querySelector('.sbub')!
    b.classList.remove('flash'); void (b as HTMLElement).offsetWidth; b.classList.add('flash')
    b.querySelector('b')!.textContent = hide ? '…' : ka
    b.querySelector('.tr')!.textContent = hide ? 'слушай' : cyr(ka)
    b.querySelector('.ru')!.textContent = hide ? '' : ru
  }
  const avatar = (w: 'me' | 'you' | 'he') => {
    const a = spk.querySelector<HTMLElement>('.ava')!
    a.className = `ava pd-ava-${w}`
    a.innerHTML = w === 'me' ? kit.IC('tavi') : `<span lang="ka">${w === 'you' ? 'ე' : 'ნ'}</span>`
    a.title = w === 'me' ? 'Бомбора' : w === 'you' ? 'Врач' : 'Нино'
  }

  function toolsTray() {
    const list: ('heater' | 'thermo')[] = twoTools ? ['heater', 'thermo'] : ['heater']
    tray.className = 'pd-tray'
    tray.replaceChildren(...list.map(t => $(`<button class="pd-tool${!twoTools ? ' sel' : ''}" data-tool="${t}" aria-label="${t === 'heater' ? 'Грелка' : 'Градусник'}">${kit.IC(t === 'heater' ? 'heater' : 'fever')}</button>`)))
    tool = twoTools ? null : 'heater'
    tray.querySelectorAll<HTMLElement>('.pd-tool').forEach(b => kit.draggable(b, {
      targets: () => scene ? [scene.el] : [],
      drop: () => { tool = b.dataset.tool as 'heater' | 'thermo'; const p = lastPoint && scene ? scene.zoneAt(lastPoint.x, lastPoint.y) : null; if (p) put(p); else { fx.bad(); kit.shake(b) } },
      tap: () => { tool = b.dataset.tool as 'heater' | 'thermo'; tray.querySelectorAll('.pd-tool').forEach(x => x.classList.toggle('sel', x === b)); kit.untip(); mark() },
    }))
  }
  // куда отпустили инструмент: draggable не отдаёт точку, запоминаем сами
  let lastPoint: { x: number; y: number } | null = null
  const track = (e: PointerEvent) => { lastPoint = { x: e.clientX, y: e.clientY } }
  root.addEventListener('pointermove', track, { capture: true }); root.addEventListener('pointerup', track, { capture: true })

  function put(part: string) {
    if (over || !scene || !answered) return
    if (!tool) { fx.bad(); kit.tip(tray, 'Сначала выбери: грелка или градусник', 'above'); return }
    const okTool = tool === needTool(), okPlace = part === target()
    if (okTool && okPlace) {
      over = true; kit.untip(); kit.unghost(); mark()
      scene.apply(part, tool); fx.drop(); fx.ok(); kit.haptic('good'); kit.burst(scene.zone(part), 10)
      score++; streak++; count()
      const w = W(clip)
      speak(w.ka, w.ru, false)
      if (streak === 3) kit.later(() => { scene?.comfort(); fx.level(); kit.haptic('pop') }, 450)
      r++
      kit.later(r < order.length ? round : finish, 1500)
    } else {
      misses++; streak = 0; count(); fx.bad()
      if (!okTool) kit.tip(tray, tool === 'thermo' ? 'Градусник — когда <b lang="ka">სიცხე</b>, температура. Тут нужна грелка' : 'Грелка — когда болит. Тут <b lang="ka">სიცხე</b>: нужен градусник', 'above')
      // подсказка телом: Бомбора мотает головой и показывает лапой
      scene.wrong(target())
      if (!scene.visible(target())) scene.turnBtn.classList.add('glow')
      if (misses >= 2) { const w = W(clip); speak(w.ka, w.ru, false) }
    }
  }

  function round() {
    if (!scene) return
    over = false; misses = 0; cur = order[r]
    curWho = who === 'mix' ? (['me', 'he', 'you'] as const)[r % 3] : who
    if (cur === 'fever') curWho = 'me'
    scene.clearPads(); scene.mood('sick'); scene.pulse(null); scene.turnBtn.classList.remove('glow')
    count(); avatar(curWho)
    root.dataset.part = target(); root.dataset.tool = needTool(); root.dataset.who = curWho
    clip = cur === 'fever' ? 'sitskhe_makvs' : curWho === 'he' ? `${cur}_stkiva` : `${cur}_mtkiva`
    if (curWho === 'you') {
      // врач спрашивает тебя: место на кукле светится, ты сам говоришь, что болит, — и только потом грелка
      answered = false
      const q = W('ra_gtkivat'); speak(q.ka, q.ru, false); clip = 'ra_gtkivat'; kit.say('ra_gtkivat')
      scene.pulse(cur)
      if (!scene.visible(cur)) scene.turn()
      const trap = kit.shuffle(bodyPool.filter(p => p !== cur))[0] ?? PARTS.find(p => p !== cur)!
      const opts = kit.shuffle([`${cur}_mtkiva`, `${trap}_mtkiva`, 'ra_gtkiva'])
      tray.className = 'pd-tray answers'
      tray.replaceChildren(...opts.map(k => $(`<button class="chip" data-k="${k}"><b lang="ka">${W(k).ka}</b><span class="tr">${cyr(W(k).ka)}</span></button>`)))
      tray.querySelectorAll<HTMLElement>('.chip').forEach(c => c.onclick = () => {
        const k = c.dataset.k!
        if (k === `${cur}_mtkiva`) {
          fx.ok(); kit.untip(); kit.say(k); clip = k; answered = true
          const w = W(k); speak(w.ka, w.ru, false); avatar('me')
          toolsTray(); mark()
        } else {
          fx.bad(); kit.shake(c)
          kit.tip(c, k === 'ra_gtkiva' ? '<b lang="ka">გ</b> — это «тебе». Про себя — <b lang="ka">მტკივა</b>' : `Это «${W(k).ru.replace('у меня болит ', '')}». Смотри, где светится`, 'above')
        }
      })
    } else {
      answered = true
      const w = W(clip); speak(w.ka, w.ru, ear)
      kit.later(() => kit.say(clip), 250)
      toolsTray()
    }
    mark()
    if (r === 0 && !lbl) kit.later(() => {
      if (over || r !== 0 || !answered || !scene) return
      const from = tray.querySelector(`.pd-tool[data-tool="${needTool()}"]`)
      if (scene.visible(target())) { kit.ghost(from, scene.zone(target())); kit.tip(spk, twoTools ? 'Болит — грелка. Температура — градусник' : 'Перетащи грелку туда, где болит', 'below') }
      else { kit.ghost(scene.turnBtn); kit.tip(scene.turnBtn, 'Спина сзади — поверни Бомбору', 'above') }
    }, 900)
    else if (cur === 'zurgi' && !scene.visible('zurgi') && !zurgiTip) { zurgiTip = true; kit.later(() => { if (!over && scene && !scene.visible('zurgi')) { kit.ghost(scene.turnBtn); kit.tip(scene.turnBtn, 'Спина сзади — поверни Бомбору пальцем', 'above') } }, 700) }
  }
  let zurgiTip = false

  function finish() {
    if (!scene) return
    over = true; mark(); kit.untip(); kit.unghost()
    // награда: Бомбора выздоровел — румянец, встаёт и тянется; звучит «тренируюсь» из «Моего дня»
    scene.comfort(); scene.finale(); fx.win(); kit.haptic('good')
    tray.className = 'pd-tray fin'
    tray.replaceChildren($(`<div class="pd-fin"><b>Помог: ${score}</b><span>Бомбора здоров и делает зарядку</span></div>`))
    const w = W('md:sport'); if (w) { speak(w.ka, 'делаю зарядку', false); kit.later(() => kit.say('md:sport'), 500) }
    avatar('me')
    kit.later(() => { kit.unfill(stage); done() }, lbl ? 1700 : 2600)
  }

  const start = (make: typeof import('./scene').makeCareScene) => {
    if (!root.isConnected) return
    const n = kit.lessonNo()
    scene = make(mid, {
      cards: Math.max(0, Math.min(14, n)), backdrop: n >= 14 ? 'quay' : 'room', scarf: n !== 9,
      sprites: { heater: kit.IC('heater'), thermo: kit.IC('fever'), tea: kit.IC('city:f_tea'), cat: catSvg },
      onPick: p => put(p),
      onTurn: () => { kit.untip(); kit.unghost(); scene?.turnBtn.classList.remove('glow'); kit.selection(); kit.tone(420, 0.08, 'sine', 0.06, 620); kit.later(mark, 30) },
    })
    try { (window as any).__scene = { pose: () => scene?.pose(), state: () => ({ part: target(), tool: needTool(), who: curWho, round: r, score, streak }), turn: (s?: 'front' | 'back') => scene?.turn(s), spin: (on: boolean) => scene?.spin(on) } } catch { /* нет окна */ }
    kit.onReset(() => { scene?.destroy(); scene = null })
    round()
  }
  let catSvg = ''
  void Promise.all([import('./scene'), import('../../lessonkit/puppets')]).then(([s, p]) => { catSvg = p.catBody('happy'); start(s.makeCareScene) })
}

/* ───────── pillboxLevel — «Таблетница» ─────────
   Сверху рецепт, в центре объёмная таблетница: утро, день, вечер. Ученик выдавливает таблетку из блистера
   и кладёт в ячейку; когда в ячейке верное число, крышка захлопывается. */
export interface Recipe {
  /** Какая таблетка: белая, розовая, голубая. */
  pill: 'white' | 'pink' | 'blue'
  /** 3 — «три раза в день» (в каждую ячейку). */
  times?: number
  /** Когда: m — утром, d — днём, e — вечером. */
  when?: ('m' | 'd' | 'e')[]
  /** Сколько таблеток за раз. */
  n?: number
  /** «после еды» — строчкой в рецепте. */
  after?: boolean
}
export interface PillboxOpts {
  /** Рецепты по порядку; массив в массиве — два лекарства в одном рецепте. */
  recipes: (Recipe | Recipe[])[]
  ear?: boolean
  lbl?: Lbl
}
const CELLS = ['m', 'd', 'e'] as const
type Cell = typeof CELLS[number]
const CELL_IC: Record<Cell, string> = { m: 'morning', d: 'noon', e: 'evening' }
const CELL_RU: Record<Cell, string> = { m: 'утро', d: 'день', e: 'вечер' }
const PILL_IC = { white: 'pillW', pink: 'pillP', blue: 'pillB' }
const cellsOf = (r: Recipe): Cell[] => r.times === 3 || !r.when?.length ? [...CELLS] : r.when
/** Строчки рецепта — ключи слов модуля: «ერთი აბი», «დღეში სამჯერ» / «დილით», «საღამოს», «ჭამის შემდეგ». */
const tokensOf = (r: Recipe): { k: string; t: 'n' | 'when' | 'after' }[] => [
  { k: (r.n ?? 1) === 2 ? 'ori_abi' : 'erti_abi', t: 'n' },
  ...(cellsOf(r).length === 3 ? [{ k: 'dgeshi_samjer', t: 'when' as const }] : cellsOf(r).map(c => ({ k: c === 'm' ? 'dilit' : 'sagamos', t: 'when' as const }))),
  ...(r.after ? [{ k: 'chamis_shemdeg', t: 'after' as const }] : []),
]
const clipsOf = (r: Recipe) => (r.n ?? 1) === 1 && cellsOf(r).length === 3 && !r.after ? ['erti_abi_dgeshi_samjer'] : tokensOf(r).map(t => t.k)

const pillboxLevel: Mechanic<PillboxOpts> = (kit: Kit) => (stage, { recipes, ear = false, lbl }, done) => {
  const { $, cyr, fx } = kit
  const W = (k: string) => kit.W(k)
  let n = 0, score = 0, streak = 0, clean = true
  stage.replaceChildren(); kit.fill(stage)

  function round() {
    const meds = ([] as Recipe[]).concat(recipes[n])
    const need: Record<string, Record<Cell, number>> = {}, have: Record<string, Record<Cell, number>> = {}
    for (const m of meds) { need[m.pill] = { m: 0, d: 0, e: 0 }; have[m.pill] = { m: 0, d: 0, e: 0 }; for (const c of cellsOf(m)) need[m.pill][c] = m.n ?? 1 }
    const colors = kit.shuffle(['white', 'pink', 'blue'] as const).sort((a, b) => +!need[a] - +!need[b]).slice(0, Math.max(2, meds.length + 1)).sort()
    let sel: HTMLElement | null = null, over = false, misses = 0, shown = !ear
    clean = true

    const head = $(`<div class="round">${lbl ? lbl() + ' · ' : ''}Рецептов собрано: ${score}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}</div>`)
    const rx = $(`<div class="pd-rx"><div class="pd-rx-rows">${meds.map(m => `<div class="pd-rx-row" data-p="${m.pill}"><span class="pd-rx-pill">${kit.IC(PILL_IC[m.pill])}</span><span class="pd-rx-toks">${tokensOf(m).map(t => `<span class="tok" data-t="${t.t}" data-k="${t.k}"><b lang="ka">${W(t.k).ka}</b><small>${cyr(W(t.k).ka)}</small></span>`).join('')}</span></div>`).join('')}</div>
      <button class="ear${ear ? ' loud' : ''}" aria-label="Послушать">${kit.EAR}</button><p class="pd-rx-ru"></p></div>`)
    const box = $(`<div class="pd-box">${CELLS.map(c => `<button class="pd-cell" data-c="${c}" aria-label="${CELL_RU[c]}"><span class="pd-lid"><span class="pd-sun">${kit.IC(CELL_IC[c])}</span></span><span class="pd-well"></span><span class="pd-sun under">${kit.IC(CELL_IC[c])}</span></button>`).join('')}</div>`)
    const bl = $(`<div class="pd-blisters">${colors.map(p => `<div class="pd-blister" data-p="${p}">${Array.from({ length: 6 }, () => `<button class="pd-pill" data-p="${p}" aria-label="таблетка"><i></i></button>`).join('')}</div>`).join('')}</div>`)
    const root = $(`<div class="pd-pillbox${ear && !shown ? ' pd-hid' : ''}"></div>`)
    root.dataset.need = JSON.stringify(meds.length === 1 ? need[meds[0].pill] : need)
    root.append(head, rx, box, bl); stage.replaceChildren(root)
    const cells = [...box.querySelectorAll<HTMLElement>('.pd-cell')], cellOf = (c: Cell) => cells[CELLS.indexOf(c)]

    const playAll = () => meds.flatMap(clipsOf).forEach((k, i) => kit.later(() => kit.say(k), i * 1500))
    rx.querySelector<HTMLElement>('.ear')!.onclick = () => { fx.pick(); playAll() }
    kit.later(playAll, 300)
    const reveal = () => { shown = true; root.classList.remove('pd-hid') }
    const ruOf = (m: Recipe) => tokensOf(m).map(t => W(t.k).ru).join(', ')

    const left = () => { for (const p of Object.keys(need)) for (const c of CELLS) if (have[p][c] < need[p][c]) return [p, c] as const; return null }
    const mark = () => {
      root.querySelectorAll('[data-go]').forEach(e => e.removeAttribute('data-go'))
      const l = left(); if (over || !l) return
      if (sel && sel.dataset.p === l[0]) cellOf(l[1]).setAttribute('data-go', '1')
      else bl.querySelector<HTMLElement>(`.pd-pill[data-p="${l[0]}"]:not(.used)`)?.setAttribute('data-go', '1')
    }
    const flash = (els: (Element | null)[]) => els.forEach(e => { if (!e) return; e.classList.remove('hot'); void (e as HTMLElement).offsetWidth; e.classList.add('hot') })
    const full = (c: Cell) => Object.keys(need).every(p => have[p][c] === need[p][c])

    function place(pill: HTMLElement, cell: HTMLElement) {
      if (over) return
      const p = pill.dataset.p!, c = cell.dataset.c as Cell
      const want = need[p]?.[c] ?? 0, cur = have[p]?.[c] ?? 0
      sel?.classList.remove('sel'); sel = null
      if (cell.classList.contains('shut') || cur >= want) {
        // лишняя таблетка выкатывается обратно, в рецепте подсвечивается слово
        misses++; clean = false; streak = 0; fx.bad(); kit.haptic('bad')
        pill.classList.remove('roll'); void pill.offsetWidth; pill.classList.add('roll')
        cell.classList.remove('nope'); void cell.offsetWidth; cell.classList.add('nope')
        if (misses >= 2) reveal()
        const row = rx.querySelector(`.pd-rx-row[data-p="${p}"]`)
        if (!need[p]) { flash([...rx.querySelectorAll('.pd-rx-pill')]); kit.tip(rx, 'В рецепте другая таблетка — смотри на цвет', 'below') }
        else if (!want) { flash([...(row?.querySelectorAll('.tok[data-t="when"]') ?? [])]); kit.tip(rx, shown ? `Сюда не надо: это «${CELL_RU[c]}». Смотри, когда принимать` : `Сюда не надо: это «${CELL_RU[c]}». Послушай ещё раз`, 'below') }
        else { flash([row?.querySelector('.tok[data-t="n"]') ?? null]); kit.tip(rx, shown ? `За раз — <b lang="ka">${W(tokensOf(meds.find(m => m.pill === p)!)[0].k).ka}</b>, не больше` : 'Столько не надо. Послушай ещё раз', 'below') }
        mark(); return
      }
      kit.untip(); kit.unghost()
      have[p][c]++; pill.classList.add('used'); pill.classList.remove('sel')
      const dot = $(`<i class="pd-dot ${p}"></i>`); cell.querySelector('.pd-well')!.append(dot)
      fx.drop(); kit.tone(1500, 0.03, 'square', 0.04)
      if (full(c) && Object.keys(need).some(k => need[k][c] > 0)) kit.later(() => { cell.classList.add('shut'); kit.tone(240, 0.07, 'sine', 0.16, 150); kit.haptic('snap') }, 220)
      if (!left()) {
        over = true; score++; streak = clean ? streak + 1 : 0
        reveal(); rx.querySelector('.pd-rx-ru')!.textContent = meds.map(ruOf).join(' · ')
        kit.later(() => { cells.forEach(x => x.classList.add('shut')); fx.ok(); kit.burst(box, 16); root.classList.add('won')
          head.innerHTML = `${lbl ? lbl() + ' · ' : ''}Рецептов собрано: ${score}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }, 420)
        n++
        kit.later(n < recipes.length ? round : () => { kit.unfill(stage); done() }, 1900)
      }
      mark()
    }

    bl.querySelectorAll<HTMLElement>('.pd-pill').forEach(pill => {
      // нажал — таблетка «выдавилась» из блистера со щелчком; дальше её тащат или кладут тапом по ячейке
      pill.addEventListener('pointerdown', () => { if (!pill.classList.contains('used')) { kit.tone(1900, 0.02, 'square', 0.05); pill.classList.add('pop') } })
      kit.draggable(pill, {
        targets: () => cells,
        drop: t => place(pill, t as HTMLElement),
        tap: () => { if (over) return; sel?.classList.remove('sel'); sel = sel === pill ? null : pill; sel?.classList.add('sel'); kit.untip(); kit.unghost(); mark() },
      })
    })
    cells.forEach(c => c.onclick = () => { if (sel) place(sel, c); else if (!over && !c.classList.contains('shut')) kit.tip(bl, 'Сначала выдави таблетку', 'above') })
    mark()
    if (n === 0 && !lbl) kit.later(() => {
      const l = left(); if (over || !l || score) return
      kit.ghost(bl.querySelector(`.pd-pill[data-p="${l[0]}"]:not(.used)`), cellOf(l[1])); kit.tip(box, 'Выдави таблетку и положи в ячейку: утро, день, вечер', 'above')
    }, 900)
  }
  round()
}

export const MECHANICS: ModuleMechanics = { careLevel, pillboxLevel }

// Раунды для случайного повторения в следующих модулях и экзамене (recall.random): один ход родной механики.
export const RECALL: Record<string, (kit: Kit) => Part> = {
  care: kit => Object.assign((stage: HTMLElement, lbl: Lbl, done: () => void) => careLevel(kit)(stage, { rounds: 1, parts: 6, lbl }, done), { mech: 'careLevel' }),
  pillbox: kit => Object.assign((stage: HTMLElement, lbl: Lbl, done: () => void) => pillboxLevel(kit)(stage, { recipes: [{ pill: 'white', times: 3, n: 1 }], lbl }, done), { mech: 'pillboxLevel' }),
}
