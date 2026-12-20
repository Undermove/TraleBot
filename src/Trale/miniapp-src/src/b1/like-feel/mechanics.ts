// Новые механики модуля «Как ты?» (план B1, раздел 9.2): cozyLevel «Позаботься о Бомборе» и kindLevel «Ответь по-доброму».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её смогут запустить и другие модули (recall.use('like-feel.<имя>', opts)),
// и слова с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
// Сцена комнаты (scene.ts) грузится отдельным куском, когда «Позаботься» открывается.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'
import { bomboraBody, bomboraRig } from '../../lessonkit/puppets'
import type { Feel } from './data'
import './like-feel.css'

const ka = (s: string) => `<b lang="ka">${s}</b>`

/* ═════════ что нужно при каком ощущении ═════════ */
type Thing = 'blanket' | 'jacket' | 'tea' | 'water' | 'sandwich' | 'icecream' | 'pillow' | 'armchair' | 'window' | 'fan' | 'lamp'
/** Вещи на подносе (их тянут к Бомборе) и вещи комнаты (их нажимают прямо в сцене). */
const TRAY: Thing[] = ['blanket', 'jacket', 'tea', 'water', 'sandwich', 'icecream', 'pillow', 'armchair']
const ROOM: Thing[] = ['window', 'fan', 'lamp']
const THING_RU: Record<Thing, string> = { blanket: 'плед', jacket: 'куртка', tea: 'горячий чай', water: 'вода', sandwich: 'бутерброд', icecream: 'мороженое', pillow: 'подушка', armchair: 'кресло', window: 'окно', fan: 'вентилятор', lamp: 'лампа' }
export const NEED: Partial<Record<Feel, { fix: Thing[]; ru: string; why: string }>> = {
  cold: { fix: ['blanket', 'jacket', 'tea'], ru: 'ему холодно', why: 'Ему холодно — нужно тёплое: плед, куртку или горячий чай' },
  coldOut: { fix: ['window'], ru: 'холодно, из окна дует', why: 'Холодно, из окна дует — закрой окно' },
  hot: { fix: ['fan', 'icecream', 'window'], ru: 'ему жарко', why: 'Ему жарко — включи вентилятор, открой окно или дай мороженое' },
  hotOut: { fix: ['window', 'fan'], ru: 'в комнате жарко', why: 'В комнате жарко — открой окно или включи вентилятор' },
  hungry: { fix: ['sandwich'], ru: 'он голоден', why: 'Он голоден — дай бутерброд' },
  thirsty: { fix: ['water'], ru: 'он хочет пить', why: 'Он хочет пить — дай воды' },
  sleepy: { fix: ['pillow'], ru: 'ему хочется спать', why: 'Ему хочется спать — дай подушку' },
  tired: { fix: ['armchair'], ru: 'он устал', why: 'Он устал — пусть отдохнёт в кресле' },
  scared: { fix: ['lamp'], ru: 'ему страшно', why: 'Ему страшно в темноте — включи лампу' },
}
// «он» про Бомбору говорит кот; «ты» — Бомбора спрашивает тебя
const HE: Partial<Record<Feel, string>> = { cold: 'stsiva', hot: 'stskhela', hungry: 'shia', thirsty: 'stsquria', sleepy: 'edzineba', scared: 'eshinia' }
const YOU: Partial<Record<Feel, string>> = { cold: 'gtsiva', hungry: 'gshia', thirsty: 'gtsquria', sleepy: 'gedzineba' }
const ME: Partial<Record<Feel, string>> = { cold: 'mtsiva', hot: 'mtskhela', hungry: 'mshia', thirsty: 'mtsquria', sleepy: 'medzineba', scared: 'meshinia', tired: 'davighale' }
const YOU_PIC: Partial<Record<Feel, string>> = { cold: 'u_cold', hungry: 'u_hungry', thirsty: 'u_thirsty', sleepy: 'u_sleepy' }
const GIVE_TO_YOU: Partial<Record<Feel, Thing>> = { cold: 'blanket', hungry: 'sandwich', thirsty: 'water', sleepy: 'pillow' }
const WRAP: Thing[] = ['blanket', 'jacket']

/* ═════════ звуки (синтезом) ═════════ */
function melody(kit: Kit) { [523, 659, 784, 659, 880].forEach((f, i) => kit.later(() => kit.tone(f, 0.16, 'triangle', 0.05), i * 150)) }
function warm(kit: Kit) { kit.tone(660, 0.12, 'sine', 0.05); kit.later(() => kit.tone(990, 0.18, 'sine', 0.05), 90) }
function brr(kit: Kit) { for (let i = 0; i < 5; i++) kit.later(() => kit.tone(140 + (i % 2) * 30, 0.05, 'square', 0.03), i * 45) }

/* ═════════ «Позаботься о Бомборе» (cozyLevel) ═════════ */
export interface CozyOpts {
  /** Сколько желаний подряд. */
  needs: number
  /** me — Бомбора говорит сам (მცივა); he — кот говорит про него (სცივა); you — Бомбора спрашивает тебя (გცივა?); mix — вперемешку. */
  who?: 'me' | 'he' | 'you' | 'mix'
  /** На слух: в облачке только звук, текст — после хода. */
  ear?: boolean
  /** Фитиль: свеча догорает — успей до подсказки. */
  fuse?: boolean
  /** Какие ощущения (ключи слов с полем feel); по умолчанию — все. */
  pool?: string[]
  hint?: boolean
  lbl?: Lbl
}
const feelOf = (kit: Kit, k: string) => kit.W(k).feel as Feel | undefined

const cozyLevel = (kit: Kit) => (stage: HTMLElement, o: CozyOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, haptic } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  const offs: (() => void)[] = []
  kit.onReset(() => { alive = false; offs.forEach((f) => f()) })

  // колода желаний: соседние — разные ощущения
  const asked = new Set([...Object.values(HE), ...Object.values(YOU)])
  const all = Object.keys(kit.WORD).filter((k) => !k.includes(':') && NEED[feelOf(kit, k)!] && !asked.has(k))
  const pool = (o.pool ?? all).filter((k) => NEED[feelOf(kit, k)!])
  type Round = { k: string; feel: Feel; who: 'me' | 'he' | 'you' }
  const rounds: Round[] = []
  const d = kit.deck(pool)
  let prev: Feel | undefined
  for (let i = 0; i < o.needs; i++) {
    let k = d(); for (let t = 0; t < 4 && feelOf(kit, k) === prev && pool.length > 1; t++) k = d()
    const feel = feelOf(kit, k)!; prev = feel
    let who: Round['who'] = o.who === 'mix' ? (['me', 'he', 'you'] as const)[i % 3] : o.who ?? 'me'
    if (who === 'he' && !HE[feel]) who = 'me'
    if (who === 'you' && !YOU[feel]) who = HE[feel] && o.who === 'mix' ? 'he' : 'me'
    rounds.push({ k, feel, who })
  }
  // поднос: для каждого желания — одна верная вещь (если его не решают окно, вентилятор или лампа) + отвлекающие
  const roomOnly = (f: Feel) => f === 'coldOut' || f === 'hotOut' || f === 'scared'
  const must = new Set<Thing>()
  for (const r of rounds) if (r.who !== 'you' && !roomOnly(r.feel)) must.add(kit.shuffle(NEED[r.feel]!.fix.filter((t) => TRAY.includes(t)))[0])
  const others = kit.shuffle(TRAY.filter((t) => !must.has(t)))
  const tray = kit.shuffle([...must, ...others].slice(0, Math.min(6, Math.max(4, must.size + 2))))

  kit.fill(stage)
  stage.classList.add('lf-cz-stage')
  const head = $(`<div class="round lf-head"></div>`)
  const host = $(`<div class="lf-room"><div class="lf-fuse" hidden><i></i></div>
    <button class="lf-hit lf-hit-win" aria-label="Окно"></button><button class="lf-hit lf-hit-fan" aria-label="Вентилятор"></button><button class="lf-hit lf-hit-lamp" aria-label="Лампа"></button>
    <div class="lf-hit lf-hit-bom" aria-hidden="true"></div>
    <div class="lf-cloud" hidden><button class="lf-say" aria-label="Послушать">${kit.EAR}</button><div class="lf-cloud-t"></div></div></div>`)
  const bar = $(`<div class="lf-tray"></div>`)
  stage.replaceChildren(head, host, bar)
  const cloud = host.querySelector<HTMLElement>('.lf-cloud')!, cloudT = cloud.querySelector<HTMLElement>('.lf-cloud-t')!
  const hits = { window: host.querySelector<HTMLElement>('.lf-hit-win')!, fan: host.querySelector<HTMLElement>('.lf-hit-fan')!, lamp: host.querySelector<HTMLElement>('.lf-hit-lamp')! }
  const bom = host.querySelector<HTMLElement>('.lf-hit-bom')!, fuseEl = host.querySelector<HTMLElement>('.lf-fuse')!
  let n = 0, streak = 0, r = 0, busy = true, first = !o.lbl && !!o.hint, cur: Round | null = null, sayKey = ''
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Позаботился: <b>${n}</b> из ${rounds.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()
  ;(window as any).__cozy = { r: 0, feel: '' }
  cloud.querySelector<HTMLElement>('.lf-say')!.onclick = () => kit.say(sayKey)

  let sc: import('./scene').CozyScene | null = null
  import('./scene').then(({ makeCozyScene }) => {
    if (!alive) return
    sc = makeCozyScene(host, { lesson: kit.lessonNo() + 1, icons: Object.fromEntries([...TRAY, 'blanket'].map((t) => [t, kit.IC(t)])), reduced: kit.reduced(), wait: (ms) => kit.wait(ms) })
    offs.push(() => sc?.destroy())
    const ro = new ResizeObserver(() => requestAnimationFrame(lay)); ro.observe(host); offs.push(() => ro.disconnect())
    requestAnimationFrame(() => { lay(); round() })
  })
  const put = (el: HTMLElement, R: { x: number; y: number; w: number; h: number }) => { el.style.left = R.x + 'px'; el.style.top = R.y + 'px'; el.style.width = R.w + 'px'; el.style.height = R.h + 'px' }
  function lay() {
    if (!sc || !alive) return
    const R = sc.rects()
    put(hits.window, R.window); put(hits.fan, R.fan); put(hits.lamp, R.lamp); put(bom, R.bombora)
    placeCloud()
  }
  function placeCloud() {
    if (!sc || !cur) return
    const R = sc.rects(), at = cur.who === 'he' ? R.cat : R.bombora
    const hw = host.clientWidth, cw = Math.min(hw - 12, 220)
    cloud.style.width = cw + 'px'
    cloud.style.left = Math.max(6, Math.min(hw - cw - 6, at.x + at.w / 2 - cw / 2)) + 'px'
    cloud.style.top = Math.max(4, at.y - (cloud.offsetHeight || 56) - 4) + 'px'
    cloud.classList.toggle('cat', cur.who === 'he')
  }

  // поднос
  function drawTray() {
    bar.className = 'lf-tray'
    bar.innerHTML = tray.map((t) => `<button class="lf-thing" data-t="${t}" aria-label="${THING_RU[t]}">${kit.IC(t)}</button>`).join('')
    bar.querySelectorAll<HTMLElement>('.lf-thing').forEach((b) => kit.draggable(b, { targets: () => [bom], drop: () => give(b.dataset.t as Thing, b), tap: () => give(b.dataset.t as Thing, b) }))
  }
  if (o.who !== 'you') drawTray()
  ;(Object.keys(hits) as Thing[]).forEach((t) => { hits[t as 'window'].onclick = () => give(t, hits[t as 'window']) })

  let fuseT = 0, hinted = false
  function round() {
    if (!alive) return
    untip(); unghost()
    cur = rounds[r]
    ;(window as any).__cozy = { r, feel: cur.feel, who: cur.who }
    if (cur.who !== 'you' && (bar.classList.contains('you') || !bar.querySelector('.lf-thing'))) drawTray()
    hinted = false
    const k = cur.who === 'he' ? HE[cur.feel]! : cur.who === 'you' ? YOU[cur.feel]! : cur.k
    sayKey = k
    const w = W(k)
    cloud.hidden = false; cloud.classList.remove('pop'); void cloud.offsetWidth; cloud.classList.add('pop')
    cloudT.innerHTML = o.ear ? `<span class="hid">Слушай</span>` : `<b lang="ka">${w.ka}</b><small>${cyr(w.ka)}</small>`
    placeCloud()
    sc?.fan(false); sc?.lamp(false); sc?.dim(cur.feel === 'scared'); sc?.window(cur.feel === 'coldOut')
    sc?.feel(cur.feel === 'coldOut' ? 'coldOut' : null)
    sc?.mood(cur.who === 'you' ? 'happy' : 'think')
    if (cur.who === 'he') sc?.catHop()
    later(() => kit.say(k), 250)
    // кто что делает
    clearGo()
    if (cur.who === 'you') youRound(cur)
    else {
      const fix = NEED[cur.feel]!.fix
      const target = goTarget(fix)
      target?.setAttribute('data-go', '1')
      if (first) later(() => { if (alive && target) { ghost(target, target.classList.contains('lf-hit') ? null : bom); tip(cloud, cur!.feel === 'coldOut' ? 'Из окна дует — нажми на окно' : 'Пойми, что ему нужно, и дай это Бомборе', 'below') } first = false }, 900)
    }
    // фитиль; без фитиля — подсказка картинкой через 3 секунды
    if (o.fuse) { fuseEl.hidden = false; fuseT = 0; const i = fuseEl.querySelector('i') as HTMLElement; i.style.transition = 'none'; i.style.transform = 'scaleX(1)'; void i.offsetWidth; i.style.transition = ''; i.style.transform = 'scaleX(0)' }
    const my = r
    later(() => { if (alive && r === my && !busy) reveal(false) }, o.fuse ? 8000 : o.ear ? 6000 : 3200)
    busy = false
  }
  function goTarget(fix: Thing[]): HTMLElement | null {
    // в комнате окно — то, что нужно сейчас; иначе — первое нужное на подносе
    for (const t of fix) { const b = bar.querySelector<HTMLElement>(`.lf-thing[data-t="${t}"]`); if (b) return b }
    const t = fix.find((x) => ROOM.includes(x))
    return t ? hits[t as 'window'] : null
  }
  const clearGo = () => stage.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go'))
  // подсказка: Бомбора показывает, что с ним (иней, капли, Zz…), облачко — перевод
  function reveal(strong: boolean) {
    if (!cur || hinted && !strong) return
    hinted = true
    sc?.feel(cur.feel as import("./scene").SceneFeel, strong)
    const w = W(sayKey)
    if (o.ear) cloudT.innerHTML = `<b lang="ka">${w.ka}</b><small>${cyr(w.ka)}</small>`
    if (!cloudT.querySelector('.ru')) cloudT.insertAdjacentHTML('beforeend', `<span class="ru">${w.ru}</span>`)
    placeCloud()
    if (cur.feel === 'cold' || cur.feel === 'coldOut' || cur.feel === 'scared') brr(kit)
    if (o.fuse) streak = 0, score()
  }

  function give(t: Thing, el: HTMLElement) {
    if (busy || !alive || !cur || cur.who === 'you') return
    untip(); unghost()
    const need = NEED[cur.feel]!
    let ok = need.fix.includes(t)
    if (t === 'window' && ok) ok = cur.feel === 'coldOut' || cur.feel === 'hotOut' || cur.feel === 'hot'
    if (!ok) {
      fx.bad(); haptic('bad'); shake(el); streak = 0; score(); sc?.shake(); reveal(true)
      tip(el.classList.contains('lf-hit') ? cloud : el, `${ka(W(sayKey).ka)} — ${W(sayKey).ru}. ${need.why}`, el.classList.contains('lf-hit') ? 'below' : 'above')
      return
    }
    busy = true; clearGo()
    const w = W(sayKey)
    cloudT.innerHTML = `<b lang="ka">${w.ka}</b><small>${cyr(w.ka)}</small><span class="ru">${w.ru}</span>`
    placeCloud()
    if (t === 'window') sc?.window(cur.feel !== 'coldOut')
    else if (t === 'fan') sc?.fan(true)
    else if (t === 'lamp') sc?.lamp(true)
    if (!ROOM.includes(t)) fly(el, () => sc?.give(t, WRAP.includes(t) ? 'wrap' : 'hand'))
    else sc?.give(null)
    fx.ok(); haptic('good'); warm(kit)
    n++; streak++; score()
    later(() => kit.say('madloba'), 700)
    if (streak > 0 && streak % 3 === 0) later(() => { sc?.song(); melody(kit); head.classList.remove('hot'); void head.offsetWidth; head.classList.add('hot') }, 500)
    next()
  }
  function fly(el: HTMLElement, then: () => void) {
    const a = el.getBoundingClientRect(), b = bom.getBoundingClientRect()
    const c = $(`<div class="lf-fly">${el.innerHTML}</div>`)
    c.style.left = a.left + 'px'; c.style.top = a.top + 'px'; c.style.width = a.width + 'px'; c.style.height = a.height + 'px'
    document.body.append(c); offs.push(() => c.remove())
    requestAnimationFrame(() => { c.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height * 0.55 - a.top - a.height / 2}px) scale(.7)`; c.style.opacity = '.2' })
    later(() => { c.remove(); then() }, 380)
  }
  function next() {
    r++
    const go = () => { if (!alive) return; cloud.hidden = true; if (r < rounds.length) round(); else finale() }
    later(go, 1700)
  }

  // ── режим «тебя спрашивают»: ответ — как чувствуешь себя ты ──
  function youRound(c: Round) {
    const right = ME[c.feel]!
    const echo = YOU[c.feel]!
    const other = kit.shuffle(Object.keys(ME).filter((f) => f !== c.feel && YOU[f as Feel]))[0] as Feel
    const opts = kit.shuffle([right, echo, ME[other]!])
    bar.className = 'lf-tray you'
    bar.innerHTML = `<div class="lf-you"><span class="pic">${kit.IC(YOU_PIC[c.feel]!)}</span><span class="cap">это ты</span></div><div class="lf-chips">${opts.map((k) =>
      `<button class="lf-chip" data-k="${k}"${k === right ? ' data-go="1"' : ''}><b lang="ka">${W(k).ka.replace(/\?$/, '')}</b><small>${cyr(W(k).ka.replace(/\?$/, ''))}</small></button>`).join('')}</div>`
    const chips = [...bar.querySelectorAll<HTMLElement>('.lf-chip')]
    chips.forEach((b) => b.onclick = () => {
      if (busy || !alive) return
      const k = b.dataset.k!
      untip(); unghost()
      if (k !== right) {
        fx.bad(); haptic('bad'); shake(b); streak = 0; score(); reveal(true)
        tip(b, k === echo ? `${ka(W(echo).ka)} — это «тебе». Про себя — с ${ka('მ')}: ${ka(W(right).ka)}` : `Посмотри на картинку «это ты»: ${W(right).ru}`, 'above'); return
      }
      busy = true; clearGo(); kit.say(right)
      b.classList.add('ok'); fx.ok(); haptic('good'); warm(kit)
      const w = W(sayKey); cloudT.innerHTML = `<b lang="ka">${w.ka}</b><small>${cyr(w.ka)}</small><span class="ru">${w.ru}</span>`
      // Бомбора приносит тебе нужное
      const t = GIVE_TO_YOU[c.feel]!, you = bar.querySelector<HTMLElement>('.lf-you')!
      sc?.mood('cheer')
      later(() => {
        if (!alive) return
        const a = bom.getBoundingClientRect(), z = you.getBoundingClientRect()
        const f = $(`<div class="lf-fly">${kit.IC(t)}</div>`)
        f.style.left = a.left + a.width / 2 - 26 + 'px'; f.style.top = a.top + a.height * 0.4 + 'px'; f.style.width = '52px'; f.style.height = '52px'
        document.body.append(f); offs.push(() => f.remove())
        requestAnimationFrame(() => { f.style.transform = `translate(${z.left + z.width / 2 - (a.left + a.width / 2)}px, ${z.top - (a.top + a.height * 0.4)}px)` })
        later(() => { f.remove(); you.classList.add('warm'); kit.burst(you, 10); fx.drop() }, 400)
      }, 600)
      n++; streak++; score()
      if (streak > 0 && streak % 3 === 0) later(() => { sc?.song(); melody(kit) }, 900)
      next()
    })
    if (first) later(() => { const b = bar.querySelector<HTMLElement>('[data-go]'); if (alive && b) { ghost(b); tip(bar.querySelector('.lf-you'), 'Бомбора спрашивает тебя. Ответь, как ты: про себя — с მ', 'above') } first = false }, 900)
  }

  async function finale() {
    if (!alive) return
    untip(); unghost(); clearGo(); cloud.hidden = true; fuseEl.hidden = true
    bar.innerHTML = `<div class="lf-fin">Бомбора засыпает…</div>`
    head.classList.add('fin')
    if (sc) await sc.sleepEnd()
    if (!alive) return
    fx.level(); later(done, 500)
  }
}

/* ═════════ «Ответь по-доброму» (kindLevel) ═════════ */
export interface KindOpts {
  rounds: number
  /** pick — выбрать открытку-ответ из трёх; build — собрать ответ из плиток. */
  mode?: 'pick' | 'build'
  /** На слух: жалобу слышно, текст — после ответа. */
  ear?: boolean
  /** Какие жалобы (ключи из COMPLAINTS); по умолчанию — все, что есть в словах модуля. */
  pool?: string[]
  hint?: boolean
  lbl?: Lbl
}
interface Complaint { k: string; reply: string[]; traps: string[] }
/** Жалоба Бомборы → добрые ответы (ключи слов) и ответы не к месту (текст из материала). */
export const COMPLAINTS: Complaint[] = [
  { k: 'davighale', reply: ['p_if_tired'], traps: ['ნუ ჭამ!', 'ფანჯარა გააღე'] },
  { k: 'mshia', reply: ['p_if_hungry'], traps: ['ნუ ჭამ!', 'დაიძინე'] },
  { k: 'tsudad_var', reply: ['ar_inerviulo', 'qvelaperi'], traps: ['ნუ ჭამ!', 'ფანჯარა გააღე'] },
  { k: 'meshinia', reply: ['ar_inerviulo'], traps: ['წყალი დალიე', 'ჩაი გინდა?'] },
  { k: 'mtsquria', reply: ['p_drink', 'p_water_q'], traps: ['ნუ ჭამ!', 'ქურთუკი ჩაიცვი'] },
  { k: 'mtsiva', reply: ['p_jacket', 'p_close'], traps: ['ფანჯარა გააღე', 'წყალი დალიე'] },
  { k: 'dzalian_mtsiva', reply: ['p_jacket', 'p_close'], traps: ['ფანჯარა გააღე', 'წყალი დალიე'] },
  { k: 'tsiva', reply: ['p_jacket'], traps: ['ფანჯარა გააღე', 'ნუ ჭამ!'] },
  { k: 'mtskhela', reply: ['p_open'], traps: ['ქურთუკი ჩაიცვი', 'ჩაი გინდა?'] },
  { k: 'p_here_hot', reply: ['p_open'], traps: ['ქურთუკი ჩაიცვი', 'დაიძინე'] },
  { k: 'medzineba', reply: ['daidzine'], traps: ['ჩაი გინდა?', 'ჭამე'] },
  { k: 'mombezrda', reply: ['qvelaperi'], traps: ['ნუ ჭამ!', 'დაიძინე'] },
]
const TRAP_WHY: Record<string, string> = {
  'ნუ ჭამ!': `${ka('ნუ ჭამ!')} — «не ешь!». Это грубо и не к месту`,
  'ფანჯარა გააღე': `${ka('ფანჯარა გააღე')} — «открой окно». Это не про то, на что он жалуется`,
  'დაიძინე': `${ka('დაიძინე')} — «ложись спать». Он о другом`,
  'წყალი დალიე': `${ka('წყალი დალიე')} — «выпей воды». Не к месту`,
  'ჩაი გინდა?': `${ka('ჩაი გინდა?')} — «хочешь чаю?». Не к месту`,
  'ქურთუკი ჩაიცვი': `${ka('ქურთუკი ჩაიცვი')} — «надень куртку». Не к месту`,
  'ჭამე': `${ka('ჭამე')} — «поешь». Он о другом`,
}

const kindLevel = (kit: Kit) => (stage: HTMLElement, o: KindOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, haptic, burst } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  const offs: (() => void)[] = []
  kit.onReset(() => { alive = false; offs.forEach((f) => f()) })
  const mode = o.mode ?? 'pick'
  const avail = COMPLAINTS.filter((c) => c.k in kit.WORD && c.reply.every((r) => r in kit.WORD) && (!o.pool || o.pool.includes(c.k)))
  const deck = kit.deck(avail)
  const list: Complaint[] = []
  for (let i = 0; i < o.rounds; i++) { let c = deck(); if (list.length && c === list[list.length - 1] && avail.length > 1) c = deck(); list.push(c) }

  kit.fill(stage)
  stage.classList.add('lf-kd-stage', `m-${mode}`)
  const head = $(`<div class="round lf-head"></div>`)
  const sceneEl = $(`<div class="lf-kd">
    <div class="lf-kd-cards" aria-label="Открытки"></div>
    <div class="lf-kd-sky"><div class="lf-kd-cloud"><i></i><i></i><i></i><span class="rain"></span><span class="bolt"></span></div><div class="lf-kd-sun" aria-hidden="true"></div></div>
    <div class="lf-kd-pot" aria-hidden="true"><div class="stem"></div><div class="petals"></div><div class="pot"></div></div>
    <div class="lf-kd-pup"><div class="face">${bomboraBody('think')}</div></div>
    <div class="lf-kd-bub"><button class="lf-say" aria-label="Послушать">${kit.EAR}</button><div class="t"></div></div></div>`)
  const ctl = $(`<div class="lf-kd-ctl"></div>`)
  stage.replaceChildren(head, sceneEl, ctl)
  const cloud = sceneEl.querySelector<HTMLElement>('.lf-kd-cloud')!, sky = sceneEl.querySelector<HTMLElement>('.lf-kd-sky')!
  const pup = sceneEl.querySelector<HTMLElement>('.lf-kd-pup')!, bub = sceneEl.querySelector<HTMLElement>('.lf-kd-bub')!, bubT = bub.querySelector<HTMLElement>('.t')!
  const petals = sceneEl.querySelector<HTMLElement>('.petals')!, cards = sceneEl.querySelector<HTMLElement>('.lf-kd-cards')!
  let rig = bomboraRig(pup.querySelector('svg'))
  const setMood = (m: string) => { pup.querySelector('.face')!.innerHTML = bomboraBody(m); rig = bomboraRig(pup.querySelector('svg')) }
  let n = 0, streak = 0, i = 0, busy = true, first = !o.lbl && !!o.hint, cur: Complaint | null = null, t0 = 0, gifts = 0
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Добрых слов: <b>${n}</b> из ${list.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()
  bub.querySelector<HTMLElement>('.lf-say')!.onclick = () => cur && kit.say(cur.k)
  ;(window as any).__kind = { i: 0 }

  function round() {
    if (!alive) return
    untip(); unghost()
    cur = list[i]; (window as any).__kind = { i, k: cur.k }
    const w = W(cur.k)
    sky.classList.remove('sun'); cloud.classList.remove('gone'); sky.classList.add('rainy')
    setMood('think'); rig.pose('rest')
    bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop')
    bubT.innerHTML = o.ear ? `<span class="hid">Слушай, что он говорит</span>` : `<b lang="ka">${w.ka}</b><small>${cyr(w.ka)}</small>`
    later(() => kit.say(cur!.k), 250)
    t0 = performance.now()
    if (mode === 'pick') pick(); else build()
    busy = false
  }
  // ── выбрать открытку ──
  function pick() {
    const right = kit.shuffle(cur!.reply)[0]
    const traps = kit.shuffle(cur!.traps).slice(0, 2)
    const opts = kit.shuffle([{ ka: W(right).ka, ok: true, k: right }, ...traps.map((t) => ({ ka: t, ok: false, k: '' }))])
    ctl.innerHTML = `<div class="lf-kd-hint">Ответь Бомборе по-доброму: перетащи открытку к нему</div><div class="lf-kd-opts">${opts.map((x, j) =>
      `<button class="lf-card" data-j="${j}"${x.ok ? ' data-go="1"' : ''}><b lang="ka">${x.ka}</b><small>${cyr(x.ka)}</small></button>`).join('')}</div>`
    ctl.querySelectorAll<HTMLElement>('.lf-card').forEach((b) => {
      const x = opts[+b.dataset.j!]
      const act = () => answer(x.ok, b, x.ok ? x.k : x.ka)
      kit.draggable(b, { targets: () => [pup], drop: act, tap: act })
    })
    if (first) later(() => { const b = ctl.querySelector<HTMLElement>('[data-go]'); if (alive && b) { ghost(b, pup); tip(ctl, 'Выбери добрый ответ и отправь его Бомборе', 'above') } first = false }, 800)
  }
  // ── собрать ответ из плиток ──
  function build() {
    const right = kit.shuffle(cur!.reply)[0]
    const words = W(right).ka.replace(/,/g, '').split(' ')
    const trap = kit.shuffle(cur!.traps)[0].replace(/[!?]/g, '').split(' ')[0]
    const tiles = kit.shuffle([...words.map((t, j) => ({ t, j })), ...(words.includes(trap) ? [] : [{ t: trap, j: -1 }])])
    ctl.innerHTML = `<div class="lf-card build"><div class="line">${words.map(() => '<span class="slot"></span>').join('')}</div></div><div class="lf-kd-tiles">${tiles.map((x) => `<button class="lf-tile" lang="ka" data-w="${x.t}">${x.t}</button>`).join('')}</div>`
    const card = ctl.querySelector<HTMLElement>('.lf-card')!, slots = [...ctl.querySelectorAll<HTMLElement>('.slot')]
    let at = 0
    const mark = () => { ctl.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go')); const b = [...ctl.querySelectorAll<HTMLElement>('.lf-tile:not(.used)')].find((x) => x.dataset.w === words[at]); b?.setAttribute('data-go', '1'); return b }
    const b0 = mark()
    if (first && b0) { later(() => { if (alive) { ghost(b0, slots[0]); tip(ctl, 'Собери добрый ответ по порядку', 'above') } }, 700); first = false }
    ctl.querySelectorAll<HTMLElement>('.lf-tile').forEach((b) => b.onclick = () => {
      if (busy || !alive || b.classList.contains('used')) return
      untip(); unghost()
      if (b.dataset.w !== words[at]) {
        fx.bad(); haptic('bad'); shake(b); streak = 0; score(); thunder()
        tip(b, words.includes(b.dataset.w!) ? 'Не по порядку' : `${ka(b.dataset.w!)} — не отсюда. Добрый ответ: ${W(right).ru}`, 'above'); return
      }
      fx.tick(); b.classList.add('used'); b.removeAttribute('data-go'); slots[at].textContent = b.dataset.w!; slots[at].classList.add('got'); at++
      if (at < words.length) { mark(); return }
      later(() => answer(true, card, right), 250)
    })
  }
  function thunder() {
    sky.classList.remove('thunder'); void sky.offsetWidth; sky.classList.add('thunder')
    kit.tone(90, 0.35, 'sawtooth', 0.04, 60)
    setMood('think'); rig.pose('rest')
  }
  function answer(ok: boolean, el: HTMLElement, k: string) {
    if (busy || !alive) return
    untip(); unghost()
    if (!ok) {
      fx.bad(); haptic('bad'); shake(el); streak = 0; score(); thunder()
      tip(el, TRAP_WHY[k] ?? 'Не к месту', 'above'); return
    }
    busy = true
    ctl.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go'))
    // открытка летит к Бомборе, туча уходит, выходит солнце, в горшке — новый лепесток
    const a = el.getBoundingClientRect(), p = pup.getBoundingClientRect()
    el.style.transition = 'transform .38s cubic-bezier(.4,1.4,.6,1), opacity .38s'
    el.style.transform = `translate(${p.left + p.width / 2 - a.left - a.width / 2}px, ${p.top + p.height * 0.3 - a.top - a.height / 2}px) scale(.5) rotate(-8deg)`; el.style.opacity = '.3'
    kit.say(k)
    const fast = performance.now() - t0 < 5000
    later(() => {
      if (!alive) return
      const w = W(cur!.k); bubT.innerHTML = `<b lang="ka">${w.ka}</b><small>${cyr(w.ka)}</small><span class="ru">${w.ru}</span>`
      sky.classList.remove('rainy'); sky.classList.add('sun'); cloud.classList.add('gone')
      setMood('cheer'); rig.pose('jump'); fx.ok(); haptic('good'); warm(kit)
      petals.insertAdjacentHTML('beforeend', `<i style="--a:${(n * 47) % 360}deg"></i>`)
      burst(pup, fast ? 16 : 8)
      n++; streak++; score()
      if (streak > 0 && streak % 3 === 0) gift()
    }, 400)
    later(() => kit.say('madloba'), 1500)
    i++
    later(() => { if (!alive) return; if (i < list.length) round(); else finale() }, 2600)
  }
  // серия 3: Бомбора дарит открытку-рисунок
  function gift() {
    gifts++
    const c = $(`<div class="lf-post">${kit.IC(['rainbow', 'f_glad', 'lamp', 'icecream'][gifts % 4])}</div>`)
    cards.append(c); kit.burst(c, 10); melody(kit)
    head.classList.remove('hot'); void head.offsetWidth; head.classList.add('hot')
  }
  async function finale() {
    if (!alive) return
    untip(); unghost(); head.classList.add('fin'); bub.style.display = 'none'
    ctl.innerHTML = `<div class="lf-fin">Бомбора улыбается!</div>`
    setMood('cheer'); rig.pose('wave'); sky.classList.add('sun')
    fx.level(); kit.confetti()
    later(done, 1200)
  }
  round()
}

export const MECHANICS: ModuleMechanics = { cozyLevel, kindLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
export const RECALL: Record<string, (kit: Kit) => Part> = {
  cozy: (kit) => Object.assign((stage: HTMLElement, lbl: Lbl, done: () => void) => cozyLevel(kit)(stage, { needs: 2, lbl }, done), { mech: 'cozyLevel' }),
  kind: (kit) => Object.assign((stage: HTMLElement, lbl: Lbl, done: () => void) => kindLevel(kit)(stage, { rounds: 2, lbl }, done), { mech: 'kindLevel' }),
}
