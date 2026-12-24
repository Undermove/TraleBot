// @ts-nocheck
// Режим «Хозяин» в «Делах в городе» (errandLevel, owner: n): в пекарне что-то стряслось, снаружи копится очередь. Ученик снимает
// табличку с верёвки и вешает на дверь, а очередь ей верит буквально: заходит, уходит или крадётся на цыпочках. Не та табличка —
// толпа въезжает на мокрый пол или выходит в полоску. Пока думаешь, очередь растёт и стучит; проиграть нельзя.
import type { Kit } from '../../lessonkit/types'
import { CASES, EFFECT, lineOf } from './data'
import { s, at, man, catG, bomG, oven, loaf, khach, khinkali, bucket, ladder, shelf, phone, blob, spark, cloud } from './art'

const shelves = (full) => `${shelf(74, 62, 128)}${shelf(74, 104, 128)}${full ? [90, 124, 158, 188].map((x, i) => `${loaf(x, 54, 0.56)}${khach(x, 96, 0.5)}`).join('') : `<path d="M78 62 q14 -6 20 -26 M78 54 q8 -4 12 -14" fill="none" stroke="#8A8490" stroke-width="1.8"/><circle cx="150" cy="60" r="1.8" fill="#E8A24A"/><circle cx="160" cy="102" r="1.6" fill="#E8A24A"/>`}`
const tower = (ok) => ok ? [0, 1, 2, 3, 4].map((i) => khach(150, 158 - i * 14, 0.9 - i * 0.12)).join('') + spark(178, 96, 1.4) : [[104, 200], [140, 206], [170, 198], [196, 208], [122, 212]].map(([x, y]) => khach(x, y, 0.5)).join('')
/** Что внутри: картинка случая; bad — после нашествия. */
const INSIDE = {
  gone: () => `${shelves(false)}${bomG(44, 212, 0.42, 'think')}${catG(180, 212, 0.34, 'happy')}`,
  baking: (bad) => `${oven(150, 212, 1.15, { food: loaf(0, -16, 0.6, '#F6D69A') })}${bomG(46, 212, 0.42, bad ? 'think' : 'happy')}${blob(94, 204, 0.5)}`,
  wet: () => `${shelves(true)}<path d="M64 206 q10 -12 40 -8 q30 -8 54 2 q42 -4 50 8 q-10 12 -50 8 q-40 8 -60 0 q-30 2 -34 -10z" fill="#8FD0F2" ${s(2)}/><path d="M92 206 h18 M146 210 h22" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${bomG(38, 212, 0.42, 'happy')}${bucket(80, 200, 0.8)}`,
  fresh: () => `${shelves(true)}${bomG(44, 212, 0.42, 'cheer')}<path d="M108 34 q-6 -7 0 -14 M142 34 q-6 -7 0 -14 M174 34 q-6 -7 0 -14" fill="none" stroke="#D98A3A" stroke-width="3.4" stroke-linecap="round"/>`,
  repair: () => `<path d="M60 -60 h140 v96 q-30 -14 -48 6 q-40 12 -60 -8 q-20 6 -32 -8z" fill="#C9705A"/>${ladder(154, 212, 1.6)}${bucket(98, 210, 1)}${bucket(190, 212, 0.8, '#fff')}${bomG(46, 212, 0.42, 'happy')}${at(46, 122, 0.62, '<path d="M-30 0 L0 -30 L30 0 q-30 8 -60 0z" fill="#F4F0E4" ' + s(3) + '/>')}`,
  lunch: () => `${shelves(true)}${bomG(112, 214, 0.44, 'cheer')}<rect x="58" y="176" width="110" height="38" fill="#B9773A" ${s(3)}/><ellipse cx="112" cy="176" rx="40" ry="7" fill="#fff" ${s(2.2)}/>${khinkali(92, 169, 0.9)}${khinkali(114, 171, 1)}${khinkali(134, 169, 0.9)}`,
  paint: () => `<rect x="62" y="-70" width="150" height="220" fill="#E8596F"/><path d="M62 150 H212 M78 150 v12 M104 150 v8 M136 150 v15 M168 150 v9 M194 150 v13" stroke="#E8596F" stroke-width="7" stroke-linecap="round"/>${bomG(40, 212, 0.42, 'cheer')}${bucket(92, 212, 1, '#E8596F')}`,
  phone: () => `${shelves(true)}${bomG(44, 212, 0.42, 'think')}<path d="M112 168 h64 v44 h-64z" fill="#B9773A" ${s(3)}/>${phone(144, 140, 1, { smoke: true })}`,
  cake: (bad) => `${bomG(44, 212, 0.42, bad ? 'think' : 'cheer')}${bad ? '' : `<path d="M112 170 h76 v42 h-76z" fill="#fff" ${s(3)}/>`}${tower(!bad)}`,
}
const YES = { gone: 'Прочитали, вздохнули и пошли за сыром', baking: 'Подождут на лавочке: пахнет-то уже', wet: 'На цыпочках — и никто не упал', fresh: 'Хлеб разобрали за минуту', repair: 'Никто не вошёл, все пожелали удачи', lunch: 'Бомбора доел хинкали в полной тишине', paint: 'Обошли стену бочком. Ни одной полоски', phone: 'Никто не звонит: пришли ногами', cake: 'Любуются издалека, башня цела' }
const AFTER = { wet: 'fall', paint: 'stripe', repair: 'snow', baking: 'eat', cake: 'eat', lunch: 'wow', gone: 'sad', phone: 'wow' }
const CAST = ['w', 'gp', 'b', 'gm', 'm', 'nino']
const mod = (m) => m === 'stripe' ? `<path d="M-17 -58 h34 M-18 -46 h36 M-19 -34 h38 M-14 -88 h28" stroke="#E8596F" stroke-width="5" stroke-linecap="round"/>` : m === 'snow' ? cloud(0, -98, 0.8) + cloud(-3, -56, 0.8) : m === 'eat' ? at(20, -66, 0.5, khach(0, 0, 0.8)) : ''
const FACE = { stripe: 'wow', snow: 'wow', eat: 'eat', wow: 'wow', sad: 'sad', fall: 'wow', yes: 'laugh', wait: 'happy' }
const crowd = (n, m) => CAST.slice(0, n).map((k, i) => `<g class="p p${i}${m === 'fall' ? ' fall' : ''}" style="--i:${i}">${at(284 + i * 24, 212 + (i % 2) * 4, 0.78, man(k, { face: FACE[m] ?? 'happy', arms: m === 'stripe' || m === 'snow' ? [[-28, -66, -30, -84], [28, -66, 30, -84]] : undefined }) + mod(m))}</g>`).join('')

export const ownerLevel = (kit: Kit) => (stage: HTMLElement, o, done: () => void) => {
  const { $, fx, later, untip, ghost, unghost, haptic } = kit
  let alive = true, timer = 0
  kit.onReset(() => { alive = false; clearInterval(timer); (window as any).__errand = null })
  kit.fill(stage); stage.classList.add('sg-ow')
  const head = $('<div class="round sg-head"></div>'), view = $('<div class="sg-shop"><div class="art"></div><div class="hook" aria-hidden="true"></div><div class="cap" hidden></div></div>'), rack = $('<div class="sg-rack"></div>')
  stage.replaceChildren(head, view, rack)
  const art = view.querySelector('.art'), hook = view.querySelector('.hook'), cap = view.querySelector('.cap')
  const lvl = o.level ?? 14
  // сначала случаи последнего урока, потом знакомые
  const pool = kit.shuffle(CASES.filter((c) => c.lvl <= lvl)).sort((a, b) => (lvl >= 13 ? b.lvl - a.lvl : 0)).slice(0, o.owner)
  const list = lvl >= 13 ? kit.shuffle(pool) : pool
  let r = 0, good = 0, busy = false, queue = 3, clean = true, wrong = new Set()
  const publish = (c, k) => { (window as any).__errand = { mode: 'owner', case: c?.id, want: k } }
  const setHead = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Табличек к месту: <b>${good}</b> из ${list.length}` }
  const paint = (c, o2 = {}) => { art.innerHTML = `<svg viewBox="0 -58 360 290" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect x="-80" y="-80" width="520" height="312" fill="#CFEAF8"/>${cloud(318, 26, 1.1)}<rect x="-80" y="212" width="520" height="30" fill="#C9B08A"/><rect x="-80" y="-80" width="308" height="294" fill="#F6DDB4"/><rect x="-80" y="212" width="308" height="30" fill="#C98B4A"/><path d="M-80 212 H440" ${s(2.6)}/>${INSIDE[c.id](o2.bad)}<rect x="222" y="-80" width="14" height="192" fill="#A85A3A" ${s(2.6)}/><path class="leaf" d="M222 112 h14 v100 h-14z" fill="#3F8F7A" ${s(2.6)}/><g class="crowd ${o2.go ?? ''}">${crowd(o2.n ?? queue, o2.m ?? 'wait')}</g></svg>` }
  round()

  function round() {
    if (!alive) return
    const c = list[r]; busy = false; clean = true; queue = 3; wrong = new Set()
    const ok = kit.shuffle(c.ok)[0], signs = kit.shuffle([ok, ...c.no])
    setHead(); paint(c); hook.innerHTML = '<i></i>'; view.className = 'sg-shop'
    cap.hidden = false; cap.innerHTML = `<b>${c.ru}</b>`
    draw(c, ok, signs)
    if (o.hint && r === 0) later(() => alive && !busy && ghost(rack.querySelector(`[data-s="${ok}"]`), hook), 700)
    clearInterval(timer)
    // очередь растёт и стучит, пока думаешь
    timer = kit.every(() => { if (!alive || busy || queue >= 6) return; queue++; paint(c); view.classList.remove('knock'); void view.offsetWidth; view.classList.add('knock'); [0, 130, 260].forEach((d) => later(() => kit.tone(130, 0.05, 'square', 0.04), d)) }, 6500)
  }
  function draw(c, ok, signs) {
    publish(c, ok)
    rack.innerHTML = signs.map((k) => { const l = lineOf(k); return `<button class="sg-sign" data-s="${k}"${k === ok ? ' data-go="1"' : ''}${wrong.has(k) ? ' disabled' : ''}><b lang="ka">${l.ka}</b>${wrong.has(k) || o.ru ? `<small>${l.ru}</small>` : ''}</button>` }).join('')
    rack.querySelectorAll('.sg-sign').forEach((b) => { const put = () => hang(b, c, ok, signs); kit.draggable(b, { targets: () => [view], drop: put, tap: put }) })
  }
  async function hang(b, c, ok, signs) {
    if (busy) return
    busy = true; unghost(); untip()
    const k = b.dataset.s, l = lineOf(k), right = c.ok.includes(k)
    rack.querySelectorAll('[data-go]').forEach((x) => x.removeAttribute('data-go')); b.classList.add('gone')
    hook.innerHTML = `<span class="pl"><b lang="ka" class="${l.ka.length > 18 ? 'sm' : ''}">${l.ka}</b></span>`
    haptic('snap'); fx.drop(); kit.say(k); cap.hidden = true
    await kit.wait(950); if (!alive) return
    const e = EFFECT[k] ?? 'in'
    paint(c, { go: 'go-' + e }); view.classList.add('open')
    for (let i = 0; i < 6; i++) later(() => alive && kit.tone(e === 'tip' ? 420 : 170 + (i % 2) * 30, 0.05, 'triangle', e === 'tip' ? 0.015 : 0.035), i * 130)
    await kit.wait(1000); if (!alive) return
    cap.hidden = false
    if (right) {
      paint(c, { go: 'at-' + e, m: 'yes' }); good++; setHead(); fx.ok(); haptic('good'); kit.burst(hook, 9)
      cap.innerHTML = `<b>${YES[c.id]}</b><small>${l.ru}</small>`; view.classList.add('yay')
      await kit.wait(clean ? 1700 : 2100); if (!alive) return
      r++; if (r < list.length) round(); else fin()
      return
    }
    clean = false; wrong.add(k)
    const m = e === 'out' ? 'sad' : AFTER[c.id] ?? 'wow'
    paint(c, { go: 'at-' + e, m, bad: e !== 'out' }); fx.bad(); haptic('bad'); view.classList.add('oops')
    if (c.id === 'wet' && e === 'in') kit.tone(900, 0.5, 'sine', 0.04, 200)
    cap.innerHTML = `<small>На табличке: «${l.ru}»</small><b>${c.oops[e] || c.oops.in || 'Не та табличка'}</b>`
    rack.innerHTML = '<button class="sg-go" data-go="1">Снять и повесить другую</button>'
    rack.querySelector('.sg-go').onclick = () => { fx.tick(); busy = false; queue = 3; paint(c); hook.innerHTML = '<i></i>'; view.className = 'sg-shop'; cap.innerHTML = `<b>${c.ru}</b>`; draw(c, ok, signs) }
  }
  async function fin() {
    clearInterval(timer); (window as any).__errand = null; rack.innerHTML = '<div class="sg-wait">Очередь довольна. Кот просит табличку «начальник»</div>'
    fx.level(); await kit.wait(900); if (alive) done()
  }

}
