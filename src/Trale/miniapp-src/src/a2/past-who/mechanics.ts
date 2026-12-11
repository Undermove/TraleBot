// @ts-nocheck — подписи механик заданы ниже (CaseOpts, ArrowOpts) и в lessonkit/types.ts (Mechanic).
// Новые механики модуля «Кто это сделал» (план, раздел 6.2): caseLevel и arrowLevel.
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её смогут запустить и другие модули (recall.use('past-who.<имя>', opts)),
// и слова с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
// Сцена квартиры (холст) грузится отдельным куском — только когда caseLevel начинается.
import type { Kit, Mechanic, ModuleMechanics, Part } from '../../lessonkit/types'
import { DATA, DID, WHO, caseKey } from './data'
import './past-who.css'

/** Дело: вещь (khach, cheese, bread, cup, key, bag, phone, window, door; «in» — коврик у двери: пришёл, «out» — дверь: ушёл),
 *  дело (ключ DID), кто (ключ WHO), запись фразы свидетеля. also — вещи-обманки, подсвеченные вместе с верной. */
export interface CaseDef { thing: string; verb: string; who: string; line: string; also?: string[] }
export interface CaseOpts {
  cases: CaseDef[]
  /** Сколько жетонов-подозреваемых. */
  suspects?: 2 | 3 | 4
  /** Только на слух: фраза свидетеля открывается после разгадки. */
  ear?: boolean
  /** Только чтение: фраза без записи и без перевода. */
  text?: boolean
  lbl?: () => string
  /** Добавлено к плану: показывать ли перевод сразу (по умолчанию — да, пока нет ear и text). */
  ru?: boolean
  /** Добавлено к плану: рука и строка-подсказка на первом деле. */
  guide?: boolean
  /** Добавлено к плану: два свидетеля сразу — жетоны ставятся на две вещи. */
  pair?: boolean
  /** Добавлено к плану: из кого выбирать жетоны (по умолчанию — кот, мама, Нино, мальчик). */
  pool?: string[]
  /** Добавлено к плану: в конце шага — застолье (финал модуля). */
  feast?: boolean
}
export interface ArrowPair { a: string; b: string; verb?: string }
export interface ArrowOpts {
  pairs: ArrowPair[]
  /** Тот, кто сделал, стоит во фразе то первым, то вторым. */
  swap?: boolean
  ear?: boolean
  lbl?: () => string
  /** Добавлено к плану: в скольких первых раундах значок подсвечен (по умолчанию 2; со swap и ear — 0). */
  mark?: number
}

const lineOf = k => DATA.WORDS[k] ?? DATA.PHRASES[k]
const spot = t => (t === 'out' ? 'door' : t)
const SUSPECTS = ['cat', 'mom', 'nino', 'boy']
const DEFAULT_CASES: CaseDef[] = [
  { thing: 'khach', verb: 'shechama', who: 'cat', line: caseKey('cat', 'shechama', 'khach') },
  { thing: 'bread', verb: 'iqida', who: 'mom', line: caseKey('mom', 'iqida', 'bread') },
  { thing: 'out', verb: 'tsavida', who: 'nino', line: caseKey('nino', 'tsavida') },
]
const DEFAULT_PAIRS: ArrowPair[] = [{ a: 'cat', b: 'boy', verb: 'dainakha' }, { a: 'mom', b: 'nino', verb: 'dainakha' }]
// Уют квартиры растёт с частями модуля; в чужом модуле квартира уже обжита
const cozyOf = (kit: Kit) => { if (kit.id !== 'past-who') return 3; const n = kit.lessonNo(); return n < 5 ? 0 : n < 10 ? 1 : n < 14 ? 2 : 3 }

/* ───────── caseLevel — «Кто это сделал»: жетон того, кто сделал, — на вещь ───────── */
const caseLevel: Mechanic<CaseOpts> = (kit: Kit) => (stage, o, done) => {
  const { $ } = kit
  const cases = o.cases?.length ? o.cases : DEFAULT_CASES, nSus = o.suspects ?? 3
  const showRu = o.ru ?? (!o.ear && !o.text)
  stage.replaceChildren(); kit.fill(stage)
  const head = $(`<div class="round pw-head"></div>`)
  const root = $(`<div class="pw-case"></div>`), room = $(`<div class="pw-room"><div class="pw-wait">Квартира Нино…</div></div>`), tray = $(`<div class="pw-tokens"></div>`)
  const cue = $(`<p class="pw-cue" hidden></p>`)
  const spk = [kit.speaker(1), ...(o.pair ? [kit.speaker(3)] : [])]
  root.append(...spk.map(s => s.el), room, cue, tray); stage.append(head, root)
  let scene = null, KIND = {}, i = 0, solved = 0, streak = 0, busy = false, sel = null, cur = [], pending = [], cands = []
  const paint = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Дел раскрыто: <b>${solved}</b><span class="pw-lamp${streak >= 3 ? ' on' : ''}">${[0, 1, 2].map(j => `<i class="${j < streak ? 'on' : ''}"></i>`).join('')}</span>` }
  const tokenOf = who => tray.querySelector(`.pw-token[data-who="${who}"]`)
  // для автоигрока: что нажать сейчас
  const setGo = () => {
    root.querySelectorAll('[data-go]').forEach(e => delete e.dataset.go)
    const c = pending[0]; if (!c || busy || !scene) return
    if (sel?.dataset.who === c.who && cands.length > 1) scene.btns[spot(c.thing)].dataset.go = '1'
    else { const t = tokenOf(c.who); if (t) t.dataset.go = '1' }
  }
  const reveal = () => cur.forEach((c, j) => { const L = lineOf(c.line); if (o.ear && spk[j].shown) spk[j].reveal(L.ka); if (spk[j].shown) spk[j].ru(L.ru) })
  const select = t => { sel = t; tray.querySelectorAll('.pw-token').forEach(x => x.classList.toggle('sel', x === t)); room.classList.toggle('aim', !!t); setGo() }

  function round() {
    cur = o.pair ? cases.slice(i, i + 2) : [cases[i]]; pending = [...cur]; sel = null; busy = false
    root.dataset.who = cur.map(c => c.who).join(','); root.dataset.thing = cur.map(c => c.thing).join(',')
    cands = [...new Set(cur.flatMap(c => [spot(c.thing), ...(c.also ?? []).map(spot)]))]
    scene.setup(cands.map(t => ({ thing: t, kind: KIND[(cur.find(c => spot(c.thing) === t) ?? cur[0]).verb] })))
    Object.values(scene.btns).forEach(b => { b.disabled = !cands.includes(b.dataset.thing); b.classList.remove('done') })
    room.classList.remove('aim')
    // свидетели: второй говорит после первого
    cur.forEach((c, j) => {
      const L = lineOf(c.line), s = spk[j]; s.shown = false; s.el.classList.remove('ok')
      const put = () => { if (cur[j] !== c) return; s.shown = true; s.set(L.ka, showRu ? L.ru : '', o.text ? null : c.line, { hide: !!o.ear }) }
      j ? (s.set('…', '', null), kit.later(put, 2000)) : put()
    })
    // жетоны: те, кто сделал, и невиновные
    const who = [...new Set(cur.map(c => c.who))]
    const list = kit.shuffle([...who, ...kit.shuffle((o.pool ?? SUSPECTS).filter(w => !who.includes(w))).slice(0, Math.max(1, nSus - who.length))])
    tray.replaceChildren(...list.map(w => {
      const t = $(`<button class="pw-token" data-who="${w}" aria-label="${WHO[w].ru}">${kit.IC(w)}<span class="pw-bub" lang="ka" hidden></span></button>`)
      kit.draggable(t, { targets: () => cands.map(k => scene.btns[k]), drop: b => place(t, b.dataset.thing), tap: () => { if (busy) return; kit.untip(); kit.unghost(); cands.length === 1 ? place(t, cands[0]) : select(sel === t ? null : t) } })
      return t
    }))
    paint(); setGo()
    cue.hidden = !(o.guide && i === 0); if (!cue.hidden) cue.textContent = cands.length > 1 ? 'Кто это сделал? Перетащи его жетон на вещь' : 'Кто это сделал? Перетащи его жетон к двери'
    if (i === 0 && !o.lbl) kit.later(() => {
      if (busy || solved) return
      kit.ghost(tokenOf(cur[0].who), scene.btns[spot(cur[0].thing)])
    }, 900)
  }

  function place(tok, thing) {
    if (busy || tok.classList.contains('used')) return
    kit.untip(); kit.unghost()
    const who = tok.dataset.who, c = pending.find(x => spot(x.thing) === thing && x.who === who)
    if (c) return right(c, tok)
    streak = 0; paint(); reveal(); select(null); kit.fx.bad()
    if (pending.some(x => spot(x.thing) === thing)) {
      // невиновный разводит руками: «не я!»
      const b = tok.querySelector('.pw-bub'); b.textContent = DATA.PHRASES.me_ara.ka; b.hidden = false
      tok.classList.remove('no'); void tok.offsetWidth; tok.classList.add('no'); kit.say('me_ara')
      kit.later(() => { b.hidden = true; tok.classList.remove('no') }, 1500)
    } else { kit.shake(tok); cue.textContent = 'Не та вещь. Перевод открыт — прочитай ещё раз'; cue.hidden = false }
  }
  async function right(c, tok) {
    cue.hidden = true
    pending.splice(pending.indexOf(c), 1); tok.classList.add('used'); select(null)
    kit.fx.drop(); kit.fx.ok(); kit.burst(scene.btns[spot(c.thing)], 10)
    const j = cur.indexOf(c), L = lineOf(c.line)
    if (o.ear) spk[j].reveal(L.ka); spk[j].ru(L.ru); spk[j].el.classList.add('ok')
    scene.btns[spot(c.thing)].classList.add('done')
    if (pending.length) { setGo(); return }
    busy = true; setGo(); tray.classList.add('lock'); Object.values(scene.btns).forEach(b => { b.disabled = true })
    // сцена проигрывает, что было на самом деле
    for (const cc of cur) await Promise.race([scene.replay({ thing: spot(cc.thing), kind: KIND[cc.verb], who: cc.who }), kit.wait(6000)])
    scene.settle(cands.filter(t => !cur.some(cc => spot(cc.thing) === t)))
    solved += cur.length; streak += cur.length; i += cur.length; paint(); scene.pin(solved)
    if (streak >= 3) scene.glow(true)
    tray.classList.remove('lock')
    if (i < cases.length) kit.later(round, 650); else finish()
  }
  async function finish() {
    tray.replaceChildren()
    const st = $(`<div class="pw-stamp">Дело закрыто</div>`); room.append(st)
    kit.tone(120, 0.12, 'sine', 0.25, 70); kit.haptic('snap'); scene.confetti()
    if (o.feast) { await Promise.race([scene.feast(), kit.wait(9000)]); await kit.wait(900) }
    kit.later(() => { kit.unfill(stage); done() }, o.lbl ? 900 : 1500)
  }

  import('./scene').then(m => {
    if (!room.isConnected) return
    room.replaceChildren(); KIND = m.KIND
    scene = m.makeRoom(room, { icon: k => kit.IC(k), cozy: cozyOf(kit), kit })
    Object.values(scene.btns).forEach(b => { b.onclick = () => { if (sel && !busy) place(sel, b.dataset.thing) } })
    kit.onReset(() => scene.destroy())
    kit.later(round, 120)
  })
  paint()
}

/* ───────── arrowLevel — «Кто кого»: стрелка от того, кто сделал, к другому ───────── */
const arrowLevel: Mechanic<ArrowOpts> = (kit: Kit) => (stage, o, done) => {
  const { $, cyr } = kit
  const pairs = o.pairs?.length ? o.pairs : DEFAULT_PAIRS
  const markN = o.mark ?? (o.swap || o.ear ? 0 : 2)
  const side = kit.deck(['a', 'b']), order = kit.deck([false, true])
  let r = 0, streak = 0
  const SAW = DID.dainakha[0]
  kit.fill(stage)
  function round() {
    stage.replaceChildren(); kit.untip()
    const p = pairs[r], from = side(), au = from === 'a' ? p.a : p.b, ot = from === 'a' ? p.b : p.a, rev = o.swap ? order() : false
    const A = WHO[au], O = WHO[ot], key = `${rev ? 'sawr' : 'saw'}_${au}_${ot}`, audio = DATA.PHRASES[key] ? key : null
    const sfx = A.m.endsWith('მა') ? 'მა' : 'მ'
    const who = `<span class="pw-w who" lang="ka"><span>${A.m.slice(0, -sfx.length)}<i class="mk">${sfx}</i></span><small>${cyr(A.m)}</small></span>`
    const verb = `<span class="pw-w" lang="ka">${SAW}<small>${cyr(SAW)}</small></span>`, obj = `<span class="pw-w" lang="ka">${O.ka}<small>${cyr(O.ka)}</small></span>`
    const ru = `${A.ru[0].toUpperCase() + A.ru.slice(1)} ${A.f ? DID.dainakha[2] : DID.dainakha[1]} ${O.ru === 'Нино' ? 'Нино' : ({ кот: 'кота', мальчик: 'мальчика', девочка: 'девочку', мама: 'маму', мужчина: 'мужчину', женщина: 'женщину' })[O.ru]}`
    const text = rev ? obj + verb + who : who + verb + obj
    const head = $(`<div class="round pw-head">${o.lbl ? o.lbl() + ' · ' : ''}Кто кого увидел? <span class="pw-streak">${[0, 1, 2, 3].map(j => `<i class="${j < streak % 4 || (streak && streak % 4 === 0) ? 'on' : ''}"></i>`).join('')}</span></div>`)
    const phrase = $(`<div class="pw-phrase${r < markN ? ' mk-on' : ''}${o.ear ? ' ear-only' : ''}"><div class="pw-words">${o.ear ? '<span class="hidden-txt">Слушай…</span>' : text}</div><button class="ear loud" aria-label="Послушать">${kit.EAR}</button></div>`)
    const tr = $(`<p class="pw-ru" hidden>${ru}</p>`)
    const hero = s => { const k = s === 'a' ? p.a : p.b, w = WHO[k]; return `<button class="pw-hero ${s}" data-side="${s}" aria-label="${w.ru}"><span class="pw-face">${kit.IC(k)}</span><b lang="ka">${w.ka}</b><small>${w.ru}</small></button>` }
    const duel = $(`<div class="pw-duel" data-from="${from}"><svg class="pw-arrow" aria-hidden="true"><defs><marker id="pw-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs><line marker-end="url(#pw-head)"/></svg>${hero('a')}<span class="pw-verb" hidden>${kit.IC('saw')}<b lang="ka">${SAW}</b></span>${hero('b')}</div>`)
    stage.append(head, phrase, tr, duel)
    const line = duel.querySelector('line'), hs = { a: duel.querySelector('.pw-hero.a'), b: duel.querySelector('.pw-hero.b') }
    hs[from].dataset.go = '1'
    phrase.querySelector('.ear').onclick = () => { kit.fx.pick(); kit.say(audio) }
    if (audio) kit.later(() => kit.say(audio), 250); else phrase.querySelector('.ear').hidden = true
    let over = false, pid = null, start = null, moved = false
    const mid = el => { const R = duel.getBoundingClientRect(), f = el.querySelector('.pw-face').getBoundingClientRect(); return [f.left - R.left + f.width / 2, f.top - R.top + f.height / 2] }
    const draw = ([x1, y1], [x2, y2]) => { line.setAttribute('x1', x1); line.setAttribute('y1', y1); line.setAttribute('x2', x2); line.setAttribute('y2', y2) }
    const edge = (f, t, pad = 40) => { const d = Math.hypot(t[0] - f[0], t[1] - f[1]) || 1; return [[f[0] + (t[0] - f[0]) / d * pad, f[1] + (t[1] - f[1]) / d * pad], [t[0] - (t[0] - f[0]) / d * pad, t[1] - (t[1] - f[1]) / d * pad]] }
    const full = s => { const [f, t] = edge(mid(hs[s]), mid(hs[s === 'a' ? 'b' : 'a'])); draw(f, t) }
    function decide(s) {
      if (over) return
      kit.untip(); kit.unghost(); duel.classList.remove('pull'); full(s)
      if (s === from) {
        over = true; delete hs[from].dataset.go; streak++
        kit.fx.ok(); kit.haptic('good'); duel.classList.add('ok'); hs[s].classList.add('wave'); hs[s === 'a' ? 'b' : 'a'].classList.add('seen'); kit.burst(hs[s === 'a' ? 'b' : 'a'].querySelector('.pw-face'), 12)
        phrase.classList.add('mk-on', 'got'); if (o.ear) { phrase.classList.remove('ear-only'); phrase.querySelector('.pw-words').innerHTML = text }
        tr.hidden = false; duel.querySelector('.pw-verb').hidden = false
        head.querySelectorAll('.pw-streak i').forEach((d, j) => d.classList.toggle('on', j < (streak % 4 || 4)))
        const hug = streak % 4 === 0
        if (hug) kit.later(() => { duel.classList.add('hug'); kit.fx.level(); kit.burst(duel, 22) }, 500) // четыре подряд — герои обнимаются
        r++; kit.later(r < pairs.length ? round : () => { kit.unfill(stage); done() }, hug ? 2300 : 1500)
      } else {
        streak = 0; kit.fx.bad(); duel.classList.add('snap'); head.querySelectorAll('.pw-streak i').forEach(d => d.classList.remove('on'))
        kit.later(() => { duel.classList.remove('snap'); draw([0, 0], [0, 0]) }, 380)
        if (o.ear) { phrase.classList.remove('ear-only'); phrase.querySelector('.pw-words').innerHTML = text }
        phrase.classList.add('mk-on'); phrase.classList.remove('blink'); void phrase.offsetWidth; phrase.classList.add('blink')
        kit.tip(phrase, `Значок <b lang="ka">${sfx}</b> — у того, кто сделал`, 'below')
      }
    }
    for (const s of ['a', 'b']) {
      const h = hs[s], other = hs[s === 'a' ? 'b' : 'a']
      h.onpointerdown = e => { if (over) return; pid = e.pointerId; start = s; moved = false; try { h.setPointerCapture(pid) } catch {} kit.fx.pick(); kit.unghost(); duel.classList.add('pull') }
      h.onpointermove = e => {
        if (e.pointerId !== pid || start !== s) return
        const R = duel.getBoundingClientRect(), f = mid(h), t = [e.clientX - R.left, e.clientY - R.top]
        if (Math.hypot(t[0] - f[0], t[1] - f[1]) > 14) moved = true
        if (moved) draw(edge(f, t, 36)[0], t)
        const o2 = other.getBoundingClientRect(), hit = e.clientX >= o2.left - 10 && e.clientX <= o2.right + 10 && e.clientY >= o2.top - 10 && e.clientY <= o2.bottom + 10
        if (hit && !other.classList.contains('aim')) kit.selection()
        other.classList.toggle('aim', hit)
      }
      h.onpointerup = h.onpointercancel = e => {
        if (e.pointerId !== pid || start !== s) return
        pid = null; const hit = other.classList.contains('aim'); other.classList.remove('aim')
        if (!moved || hit) decide(s)
        else { duel.classList.remove('pull'); duel.classList.add('snap'); kit.later(() => { duel.classList.remove('snap'); if (!over) draw([0, 0], [0, 0]) }, 300) }
      }
    }
    if (r === 0 && !o.lbl) kit.later(() => { if (over) return; kit.ghost(hs[from].querySelector('.pw-face'), hs[from === 'a' ? 'b' : 'a'].querySelector('.pw-face')); kit.tip(duel, 'Проведи стрелку от того, кто увидел', 'above') }, 800)
  }
  round()
}

export const MECHANICS: ModuleMechanics = { caseLevel, arrowLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
const part = (mech: string, run: Part): Part => Object.assign(run, { mech })
export const RECALL: Record<string, (kit: Kit) => Part> = {
  case: (kit) => part('caseLevel', (stage, lbl, done) => caseLevel(kit)(stage, { cases: [DEFAULT_CASES[Math.floor(Math.random() * DEFAULT_CASES.length)]], suspects: 3, lbl }, done)),
  arrow: (kit) => part('arrowLevel', (stage, lbl, done) => arrowLevel(kit)(stage, { pairs: [DEFAULT_PAIRS[Math.floor(Math.random() * DEFAULT_PAIRS.length)]], swap: true, lbl }, done)),
}
