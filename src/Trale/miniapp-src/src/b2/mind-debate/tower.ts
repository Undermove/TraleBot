// «Башня против лапы» (reasonTowerLevel): тащишь довод на башню, кот прицеливается и тычет в неё лапой. Верный довод качнётся
// и устоит, чужой лопнет — внутри сидел голубь, вывод раньше времени слетит коту на голову шапкой. Достроил — Бомбора прыгает
// по блокам на балкон, к хачапури. race — кот строит свою башню рядом; arms — весы «с одной стороны / с другой стороны».
import type { Kit } from '../../lessonkit/types'
import { createYard, type TowerBlock } from './yard'
import { ARMS, ROLE_ASK, TOWERS, blocksOf, check, connOf, whyArm, whyNot, type Piece } from './towers'
import type { TowerOpts } from './mechanics'
import './mind-debate.css'

export const reasonTowerLevel = (kit: Kit) => (stage: HTMLElement, o: TowerOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic } = kit
  let alive = true
  kit.onReset(() => { alive = false })
  const mode = o.mode, arms = mode === 'arms', race = mode === 'race', shape = mode === 'shape'
  const W = (k: string) => kit.W(k)
  const all = Object.keys(arms ? ARMS : TOWERS), pool = (o.pool ?? all).filter((k) => all.includes(k)), deck = kit.deck(pool)
  const list = pool.length === o.towers ? [...pool] : Array.from({ length: o.towers }, () => deck())

  kit.fill(stage)
  const root = $(`<div class="db-tw m-${mode}"><div class="round db-head"></div><div class="db-scene"><button class="db-flip" hidden>Переверни!</button></div><div class="db-ask"></div><div class="db-tray"></div></div>`)
  stage.replaceChildren(root)
  const q = (x: string) => root.querySelector<HTMLElement>(x)!
  const head = q('.db-head'), host = q('.db-scene'), ask = q('.db-ask'), tray = q('.db-tray'), flip = q('.db-flip') as HTMLButtonElement
  const yard = createYard(host, { lesson: kit.lessonNo(), reduced: kit.reduced(), fx, race, arms })
  kit.onReset(() => yard.destroy())

  let r = 0, streak = 0, moves = 0, busy = true, first = !o.lbl && !!o.hint, lastX: number | null = null, placed: string[] = [], bitten = 0, turnedDone = false
  const total = list.length
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}${arms ? 'Весы ровно' : 'До балкона'}: <b>${r}</b> из ${total}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const combo = () => { if (streak && streak % 3 === 0) { yard.wave(); [660, 784, 988, 1319].forEach((f, i) => later(() => kit.tone(f, 0.15, 'triangle', 0.045), i * 100)) } }
  // куда бросили блок: по пальцу; нажал — кладём почти ровно
  root.addEventListener('pointermove', (e) => { lastX = e.clientX })
  root.addEventListener('pointerdown', () => { lastX = null })
  const up1 = (s: string) => s[0].toUpperCase() + s.slice(1)
  /** Долгое нажатие на плитку — перевод. */
  const peek = (el: HTMLElement, ru: string) => { let t = 0; const off = () => clearTimeout(t); el.addEventListener('pointerdown', () => { t = window.setTimeout(() => { if (alive) tip(el, up1(ru), 'above') }, 480) }); el.addEventListener('pointerup', off); el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off); el.addEventListener('pointermove', (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 3) off() }) }
  const drag = (el: HTMLElement, put: (x: number | null) => void) => kit.draggable(el, { targets: () => [host], drop: () => put(lastX), tap: () => put(null) })

  /* ───────── башня ───────── */
  function tower() {
    const id = list[r], T = TOWERS[id], blocks = blocksOf(id, o.parts), spies = shape && !r && !o.lbl ? [] : T.spies.slice(0, mode === 'words' || shape ? 1 : 2)
    placed = []
    let queue = kit.shuffle([...blocks.map((b) => b.key), ...spies.map((x) => x.key)]), shown: string[] = []
    const label = (key: string): TowerBlock => { const b = blocks.find((x) => x.key === key); return b ? { role: b.role, label: connOf(key), pic: b.pic } : { role: key.endsWith('so') ? 'so' : 'one', label: connOf(key).length > 14 ? W(key).ka.split(' ')[0] : connOf(key) } }
    const ok = (k: string) => check(blocks, placed, k).ok
    const say = () => {
      const left = blocks.filter((b) => !placed.includes(b.key)), next = left.find((b) => ok(b.key))
      ask.innerHTML = shape && next ? `<span class="db-pic">${kit.IC('ep_' + (next.role === 'o' ? 'balloon' : next.role === 'ex' ? 'photo' : next.role === 'so' ? 'roof' : next.role === 'plus' ? 'plus' : 'brick'))}</span><b>${ROLE_ASK[next.role]}</b>` : `<b>${T.goal}</b>`
    }
    const deal = () => {
      shown = shown.filter((k) => !placed.includes(k) && queue.includes(k))
      for (const k of queue) if (shown.length < 3 && !shown.includes(k)) shown.push(k)
      if (!shown.some(ok)) { const g = queue.find(ok); if (g) shown[shown.length - 1] = g }
      const roleOf = (k: string) => (shape ? blocks.find((b) => b.key === k)?.role ?? 'one' : '')
      tray.replaceChildren(...shown.map((k) => {
        const b = $(`<button class="db-tile ${roleOf(k) ? 'r-' + roleOf(k) : ''}" data-k="${k}"><b lang="ka">${W(k).ka}</b>${o.ru ? `<small>${W(k).ru}</small>` : ''}</button>`)
        if (spies.some((x) => x.key === k)) b.dataset.w = '1'
        peek(b, W(k).ru); drag(b, (x) => void put(k, b, x))
        return b
      }))
      const go = [...tray.children].find((x) => ok((x as HTMLElement).dataset.k!)) as HTMLElement | undefined
      if (go) go.dataset.go = '1'
      if (first && go && !placed.length) later(() => { if (alive && go.isConnected && !busy) { ghost(go, host); tip(go, 'Тащи на башню. Можно просто нажать', 'above') } }, 500)
      say()
    }
    async function put(k: string, el: HTMLElement, x: number | null) {
      if (busy || !el.isConnected) return
      busy = true; untip(); unghost(); moves++
      const res = check(blocks, placed, k)
      el.classList.add('gone'); delete el.dataset.go
      fx.drop(); haptic('snap'); kit.tone(180 + placed.length * 40, 0.12, 'triangle', 0.06)
      const dx = await yard.put(label(k), x)
      if (!alive) return
      if (res.ok) {
        kit.say(k)
        later(() => { if (alive) { kit.tone(150, 0.1, 'sine', 0.07); haptic('tap') } }, race ? 30 : 440)
        await yard.paw('good')
        if (!alive) return
        placed.push(k); queue = queue.filter((y) => y !== k); streak++; score(); combo(); fx.ok()
        if (dx === 0 && x != null) { burst(host, 5) }
        if (placed.length === blocks.length) { await finishTower(id); return }
      } else {
        streak = 0; score()
        const kind = res.miss === 'spy' ? (race ? 'gift' : 'pop') : res.miss === 'roof' ? 'hat' : 'back'
        later(() => { if (alive) { fx.bad(); haptic('bad'); if (kind === 'pop') { kit.tone(900, 0.07, 'square', 0.05, 200); later(() => kit.tone(520, 0.25, 'sine', 0.05, 760), 180) } else kit.tone(kind === 'hat' ? 300 : 480, 0.3, 'triangle', 0.05, kind === 'hat' ? 120 : 900) } }, race ? 60 : 460)
        await yard.paw(kind)
        if (!alive) return
        if (res.miss === 'spy') { queue = queue.filter((y) => y !== k); if (race) rivalAdd(connOf(k)) }
        busy = false; deal()
        tip(tray, whyNot(id, k, res.miss), 'above')
        return
      }
      busy = false; deal()
    }
    /* ── кот строит рядом ── */
    let timer = 0, tries = 0
    const LABEL = ['მაგრამ', 'მოკლედ', 'მაგალითად', 'რატომ?', 'ასე რომ']
    const rivalAdd = (label: string) => {
      const n = yard.rival(label); kit.tone(260 + n * 30, 0.06, 'square', 0.02)
      if (n >= (tries ? 5 : 3)) later(() => {
        if (!alive) return
        // первую башню кот сбивает сам, хвостом; вторая дотягивается до балкона — и он откусывает хачапури
        if (n >= 5) { bitten = yard.bite(); fx.bad(); score() }
        tries++; yard.topple(); kit.tone(500, 0.35, 'sawtooth', 0.02, 140)
      }, 500)
    }
    if (race) { later(() => { if (alive && timer) rivalAdd(LABEL[0]) }, 1600); timer = kit.every(() => { if (alive && !document.hidden && timer) rivalAdd(LABEL[Math.floor(Math.random() * LABEL.length)]) }, 4600); stopRival = () => { clearInterval(timer); timer = 0 } }

    yard.start(blocks.length, T.base ? 'რატომ?' : '')
    placed = []; score()
    if (o.flip && !turnedDone) {
      turnedDone = true
      // кот начал с вывода: башня стоит на крыше
      yard.upside([...blocks].reverse().map((b) => label(b.key)))
      ask.innerHTML = '<b>Кот начал с вывода. Башня стоит вверх ногами!</b>'; tray.replaceChildren()
      flip.hidden = false; flip.dataset.go = '1'
      flip.onclick = async () => { flip.hidden = true; delete flip.dataset.go; fx.pick(); kit.tone(300, 0.6, 'triangle', 0.05, 900); await yard.flip(); if (alive) { busy = false; deal() } }
    } else { busy = false; deal() }
  }
  let stopRival = () => {}
  async function finishTower(id: string) {
    stopRival()
    r++; score(); first = false
    const last = placed[placed.length - 1]
    ask.innerHTML = `<b lang="ka">${W(last).ka}</b>`; tray.innerHTML = `<div class="db-tr"><b>${up1(W(last).ru)}</b><small>${cyr(W(last).ka)}</small></div>`
    void id
    fx.level(); haptic('good')
    await yard.climb()
    if (alive) next()
  }

  /* ───────── весы ───────── */
  function scales() {
    const A = ARMS[list[r]], full = W(A.key), samag = A.glue === 'samag'
    yard.start(1); yard.arms({ pic: A.pic, left: samag ? '' : 'ერთი მხრივ', right: samag ? 'სამაგიეროდ' : 'მეორე მხრივ' })
    let side: 'con' | 'pro' = 'con'
    let left: Piece[] = kit.shuffle([A.con, A.pro, ...A.spies])
    const line = () => { const c = side === 'pro' ? A.con.ka : '<i>?</i>', p = '<i>?</i>'; ask.innerHTML = `<span><small>${A.goal}: ${side === 'con' ? 'сначала минус' : 'теперь плюс'}</small><b lang="ka">${samag ? `${c}, სამაგიეროდ ${p}` : `ერთი მხრივ, ${c}, მეორე მხრივ, ${p}`}</b></span>` }
    const deal = () => {
      line()
      tray.replaceChildren(...left.map((x) => {
        const b = $(`<button class="db-tile half" data-k="${x.ka}"><b lang="ka">${x.ka}</b>${o.ru ? `<small>${x.ru}</small>` : ''}</button>`)
        if (x === A[side]) b.dataset.go = '1'; else b.dataset.w = '1'
        peek(b, x.ru); drag(b, () => void put(x, b))
        return b
      }))
      if (first && side === 'con') { const g = tray.querySelector<HTMLElement>('[data-go]'); later(() => { if (alive && g?.isConnected && !busy) { ghost(g, host); tip(g, 'Под тучу — минус, под солнце — плюс', 'above') } }, 500) }
    }
    async function put(x: Piece, el: HTMLElement) {
      if (busy || !el.isConnected) return
      busy = true; untip(); unghost(); moves++; el.classList.add('gone'); delete el.dataset.go; fx.drop(); haptic('snap')
      const good = x === A[side], own = x === A.con || x === A.pro
      const i = side === 'con' ? 0 : 1
      if (!good) { streak = 0; score(); later(() => { if (alive) { fx.bad(); haptic('bad'); if (own) kit.tone(260, 0.6, 'triangle', 0.05, 1300); else kit.tone(900, 0.07, 'square', 0.05, 200) } }, 240) }
      else later(() => { if (alive) { kit.tone(side === 'con' ? 170 : 520, 0.2, 'triangle', 0.06); haptic('good') } }, 220)
      await yard.load(i as 0 | 1, x.ka, good ? 'ok' : own ? 'up' : 'off')
      if (!alive) return
      if (!good) { if (!own) left = left.filter((y) => y !== x); busy = false; deal(); tip(tray, whyArm(A, side, x), 'above'); return }
      streak++; fx.ok(); combo(); left = left.filter((y) => y !== x)
      if (side === 'con') { side = 'pro'; score(); busy = false; deal(); return }
      r++; score(); first = false; kit.say(A.key)
      ask.innerHTML = `<b lang="ka">${full.ka}</b>`; tray.innerHTML = `<div class="db-tr"><b>${up1(full.ru)}</b></div>`
      fx.level(); await yard.level()
      if (alive) { await kit.wait(700); if (alive) next() }
    }
    busy = false; score(); deal()
  }

  function next() {
    if (r < total) { busy = true; if (arms) scales(); else tower(); return }
    tray.innerHTML = ''; ask.innerHTML = `<b class="db-fin">${race ? (bitten ? 'Успел! Кот откусил край, но хачапури твой' : 'Успел! Хачапури целый') : arms ? 'Обе стороны взвешены!' : 'Башня стоит!'}</b>`
    yard.party(); fx.win()
    later(() => { if (alive) done() }, o.lbl ? 700 : 1400)
  }
  ;(window as unknown as Record<string, unknown>).__tower = { state: () => ({ r, placed: [...placed], busy, moves, streak }), yard }
  void shake
  // холст готов — первый раунд
  requestAnimationFrame(() => { if (alive) next() })
}
