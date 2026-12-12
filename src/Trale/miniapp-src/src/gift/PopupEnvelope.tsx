import React, { useEffect, useMemo, useRef } from 'react'
import { body, bomboraSvg, ease, lerp, loop, range, reducedMotion, rig, snow, sparks, spring, type Body } from './giftMotion'

// Концепт «03 — конверт с книжкой-раскладушкой» из motion-lab (lab/tralebot/gift/03-popup-envelope): рубиновый
// конверт падает и покачивается, печать пульсирует; тап — печать трескается, клапан откидывается, открытка выезжает,
// раскрывается книжкой, из сгиба встают слои (холм с крепостью, дома с балконами, чичилаки, Бомбора машет), флажки
// переворачиваются в «გილოცავთ ახალ წელს!», сыплется конфетти, снизу выезжает карточка подарка.

export const PHRASE = ['გილოცავთ', 'ახალ წელს!']

const CSS = `
.gift-stage { --ink:#15100A; --cream:#FBF6EC; --ruby:#E01A3C; --ruby-deep:#A61026; --gold-light:#FCD76D; --gold-wash:#F9EAC1;
  --ink-mid:#5A4735; --ink-soft:#3A2B1F; --ink-hint:#7A6B52; --navy:#1B5FB0; --navy-deep:#0E3F7D; --cream-edge:#E8DEC5;
  --font-ui:'Manrope','Noto Sans Georgian',-apple-system,system-ui,sans-serif; --font-ka:'Noto Sans Georgian','Manrope',sans-serif; --font-accent:'Fraunces',Georgia,serif;
  position: fixed; inset: 0; overflow: hidden; font-family: var(--font-ui); color: var(--ink); z-index: 30;
  background: radial-gradient(120% 80% at 50% 30%, #1B5FB0 0%, #0E3F7D 55%, #0A2A57 100%); touch-action: manipulation; }
.gift-stage .layer { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.gift-stage .layer.tap { pointer-events: auto; }
.gift-stage .scene3d { position: absolute; left: 0; top: 0; width: 100%; height: 100%; perspective: 1100px; perspective-origin: 50% 30%; }
.gift-stage .g-env { position: absolute; width: 340px; height: 226px; left: 50%; margin-left: -170px; top: 0; transform-style: preserve-3d; will-change: transform; transform: translateY(-600px); }
.gift-stage .env-back { position: absolute; inset: 0; background: #A61026; border-radius: 14px; border: 3px solid var(--ink); }
.gift-stage .env-front { position: absolute; inset: 0; transform: translateZ(2px); pointer-events: none; }
.gift-stage .env-front svg { width: 100%; height: 100%; display: block; overflow: visible; }
.gift-stage .g-flap { position: absolute; left: 0; top: 0; width: 340px; height: 150px; transform-origin: 50% 0; transform-style: preserve-3d; transform: translateZ(3px); }
.gift-stage .g-flap svg { width: 100%; height: 100%; display: block; overflow: visible; backface-visibility: hidden; }
.gift-stage .g-flap .in { position: absolute; inset: 0; transform: rotateX(180deg); backface-visibility: hidden; }
.gift-stage .seal { position: absolute; width: 64px; height: 64px; left: 50%; top: 120px; margin-left: -32px; transform: translateZ(5px); }
.gift-stage .seal .half { position: absolute; top: 0; width: 32px; height: 64px; overflow: hidden; will-change: transform; }
.gift-stage .seal .half.r { left: 32px; } .gift-stage .seal .half svg { width: 64px; height: 64px; display: block; }
.gift-stage .seal .half.r svg { margin-left: -32px; }
.gift-stage .env-to { position: absolute; left: 0; right: 0; bottom: 30px; text-align: center; font: italic 700 26px/1 var(--font-accent); color: var(--gold-light); transform: translateZ(4px); text-shadow: 0 2px 0 rgba(0,0,0,.3); }
.gift-stage .g-card { position: absolute; width: 340px; height: 480px; left: 50%; margin-left: -170px; top: 0; transform-style: preserve-3d; will-change: transform; transform: translateY(-2000px); }
.gift-stage .half-front { position: absolute; left: 0; top: 240px; width: 340px; height: 240px; background: var(--cream); border: 3px solid var(--ink); border-top-width: 1.5px; border-radius: 0 0 16px 16px;
  display: flex; flex-direction: column; align-items: center; justify-content: center; padding-bottom: 6px; gap: 6px; box-shadow: inset 0 14px 18px -14px rgba(21,16,10,.35); box-sizing: border-box; }
.gift-stage .half-front b { font: 800 19px/1.2 var(--font-ui); color: var(--ink); }
.gift-stage .half-front i { font: italic 700 22px/1.2 var(--font-accent); color: var(--ruby); }
.gift-stage .half-front small { font: 600 12px/1.2 var(--font-ui); color: var(--ink-hint); letter-spacing: .04em; }
.gift-stage .g-back { position: absolute; left: 0; top: 0; width: 340px; height: 240px; transform-origin: 50% 100%; transform-style: preserve-3d; }
.gift-stage .g-back .face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; border: 3px solid var(--ink); border-bottom-width: 1.5px; border-radius: 16px 16px 0 0; overflow: hidden; }
.gift-stage .g-back .inside { background: linear-gradient(180deg, #0A2A57 0%, #1B5FB0 100%); }
.gift-stage .g-back .cover { transform: rotateX(180deg); background: var(--ruby); border-radius: 0 0 16px 16px; display: grid; place-items: center; }
.gift-stage .cover-ttl { text-align: center; color: var(--cream); font: italic 700 30px/1.1 var(--font-accent); }
.gift-stage .cover-ttl small { display: block; font: 800 12px/1 var(--font-ui); letter-spacing: .18em; color: var(--gold-light); margin-bottom: 10px; font-style: normal; }
.gift-stage .pop { position: absolute; left: 0; width: 340px; bottom: 240px; transform-origin: 50% 100%; will-change: transform; pointer-events: none; opacity: 0; }
.gift-stage .pop svg { width: 100%; height: 100%; display: block; overflow: visible; }
.gift-stage .pop-bob { width: 92px; height: 138px; left: 236px; filter: drop-shadow(2px 0 0 #FDFAEF) drop-shadow(-2px 0 0 #FDFAEF) drop-shadow(0 -2px 0 #FDFAEF) drop-shadow(0 4px 4px rgba(0,0,0,.3)); }
.gift-stage .pop-chi { width: 62px; height: 92px; left: 24px; }
.gift-stage .g-flags { position: absolute; left: 0; right: 0; top: 8px; height: 130px; }
.gift-stage .g-flags svg.cord { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.gift-stage .flag { position: absolute; top: 0; width: 34px; height: 44px; margin-left: -17px; transform-origin: 50% 0; will-change: transform; transform: rotateX(90deg); }
.gift-stage .flag span { position: absolute; inset: 0; background: var(--cream); clip-path: polygon(0 0,100% 0,100% 78%,50% 100%,0 78%); display: grid; place-items: center; padding-bottom: 8px;
  font: 800 20px/1 var(--font-ka); color: var(--ink); }
.gift-stage .flag.r2 span { background: var(--gold-light); color: var(--ruby-deep); }
.gift-stage .hint { position: absolute; left: 0; right: 0; text-align: center; font: 700 15px/1 var(--font-ui); color: var(--cream); opacity: 0; transition: opacity .4s; pointer-events: none; text-shadow: 0 2px 0 rgba(21,16,10,.6); z-index: 6; }
.gift-stage .hint.in { opacity: 1; }
.gift-stage .hint span { display: inline-block; background: rgba(21,16,10,.45); padding: 8px 14px; border-radius: 999px; }
.gift-stage .gift-sheet { position: absolute; left: 10px; right: 10px; bottom: calc(10px + var(--safe-b, 0px)); padding: 22px 22px 18px; max-width: 460px; margin: 0 auto; z-index: 7;
  background: var(--cream); border-radius: 28px; box-shadow: 0 3px 0 var(--cream-edge), 0 -10px 40px -10px rgba(0,0,0,.45);
  transform: translateY(130%) rotate(4deg); transition: transform .85s cubic-bezier(.3,1.35,.5,1); pointer-events: auto; }
.gift-stage .gift-sheet.in { transform: none; }
.gift-stage .gs-from { display: flex; align-items: center; gap: 10px; font: 700 14px/1.2 var(--font-ui); color: var(--ink-mid); }
.gift-stage .gs-ava { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--navy); color: var(--cream); font: 800 15px/1 var(--font-ui); box-shadow: 0 2px 0 var(--navy-deep); flex: none; }
.gift-stage .gs-title { margin: 12px 0 0; font: 800 27px/1.12 var(--font-ui); letter-spacing: -.01em; color: var(--ink); }
.gift-stage .gs-title .accent { color: var(--ruby); font-weight: 700; }
.gift-stage .gs-wish { margin: 12px 0 0; padding: 12px 14px; background: var(--gold-wash); border-radius: 16px; font: 500 15px/1.4 var(--font-ui); color: var(--ink-soft); position: relative; overflow-wrap: anywhere; }
.gift-stage .gs-wish::before { content: ''; position: absolute; left: 22px; top: -8px; border: 8px solid transparent; border-top: 0; border-bottom-color: var(--gold-wash); }
.gift-stage .gs-cta { display: block; width: 100%; margin-top: 16px; padding: 17px 0; min-height: 52px; border-radius: 18px; background: var(--ruby); color: #fff; border: 0;
  font: 800 17px/1 var(--font-ui); box-shadow: 0 4px 0 var(--ruby-deep); cursor: pointer; }
.gift-stage .gs-cta:active { transform: translateY(3px); box-shadow: 0 1px 0 var(--ruby-deep); }
.gift-stage .gs-sub { margin-top: 10px; text-align: center; font: 600 12px/1.2 var(--font-ui); color: var(--ink-hint); }
@media (prefers-reduced-motion: reduce) { .gift-stage .gift-sheet, .gift-stage .hint { transition: none !important; } }
`

const SEAL_ART = `<path d="M32 3 C40 6 46 2 52 9 C58 16 62 22 60 32 C62 42 56 48 52 55 C46 62 38 60 32 61 C24 62 18 60 12 55 C6 49 2 42 4 32 C2 22 6 15 12 9 C18 3 26 6 32 3Z" fill="#F5B820" stroke="#15100A" stroke-width="3"/>
  <circle cx="32" cy="32" r="18" fill="none" stroke="#C68F10" stroke-width="3"/>
  <path d="M32 18 L35 29 L46 32 L35 35 L32 46 L29 35 L18 32 L29 29Z" fill="#C68F10"/>`

function housesSvg(): string {
  const C = ['#F5EFE0', '#E3A55A', '#3A7FCC', '#F0506C', '#F9EAC1', '#C9DBF0']
  let s = '<g stroke="#15100A" stroke-width="2.2" stroke-linejoin="round">'
  const hs = [[0, 56, 70], [52, 62, 88], [110, 58, 64], [164, 66, 96], [226, 56, 74], [278, 64, 84]]
  hs.forEach(([x, w, h], i) => {
    const top = 108 - h
    s += `<path d="M${x} 108 V${top + 14} L${x + w / 2} ${top} L${x + w} ${top + 14} V108Z" fill="${C[i % C.length]}"/>`
    s += `<path d="M${x - 2} ${top + 15} L${x + w / 2} ${top - 1} L${x + w + 2} ${top + 15}" fill="none" stroke="#FDFAEF" stroke-width="5" stroke-linecap="round"/>`
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      const wx = x + 10 + c * (w - 30), wy = top + 26 + r * 28
      if (wy + 14 < 104) s += `<rect x="${wx}" y="${wy}" width="10" height="14" rx="5" fill="#FCD76D" stroke-width="1.6"/>`
    }
    const by = top + 48
    if (by < 96) s += `<rect x="${x + 4}" y="${by}" width="${w - 8}" height="8" fill="#8A5A2A"/><path d="M${x + 8} ${by} v8 M${x + 16} ${by} v8 M${x + w - 16} ${by} v8 M${x + w - 8} ${by} v8" stroke-width="1.4"/>`
  })
  return s + '</g>'
}

function chichilakiCurls(): string {
  let c = ''
  for (let r = 0; r < 6; r++) {
    const y = 12 + r * 11, h = 5 + r * 3.4
    c += `<path d="M31 ${y} Q${31 - h} ${y + 2} ${31 - h} ${y + 9} Q${31 - h / 2} ${y + 6} 31 ${y + 5}Z"/><path d="M31 ${y} Q${31 + h} ${y + 2} ${31 + h} ${y + 9} Q${31 + h / 2} ${y + 6} 31 ${y + 5}Z"/>`
  }
  return c
}

/** Две верёвки флажков, по букве на флажке. */
function flagsHtml(): { html: string; cords: string[] } {
  const rows = [{ chars: [...PHRASE[0]], y0: 6, sag: 18 }, { chars: [...PHRASE[1]], y0: 56, sag: 16 }]
  let html = ''
  const cords: string[] = []
  let i = 0
  rows.forEach((R, ri) => {
    const n = R.chars.length, step = 316 / n, pts: string[] = []
    for (let k = 0; k <= 20; k++) { const x = 12 + 316 * k / 20, u = k / 20; pts.push(`${k ? 'L' : 'M'}${x} ${R.y0 + 4 * u * (1 - u) * R.sag}`) }
    cords.push(pts.join(''))
    R.chars.forEach((ch, k) => {
      if (ch === ' ') return
      const x = 12 + step * (k + 0.5), u = (x - 12) / 316
      html += `<div class="flag r${ri + 1}" data-i="${i++}" style="left:${x}px;top:${R.y0 + 4 * u * (1 - u) * R.sag}px"><span>${ch}</span></div>`
    })
  })
  return { html, cords }
}

function sceneHtml(): string {
  const { html: flags, cords } = flagsHtml()
  return `
  <canvas class="layer g-snow"></canvas>
  <div class="scene3d">
    <div class="g-card">
      <div class="half-front"><small>ТАК ЭТО ЗВУЧИТ</small><b>гилоцавт ахал целс!</b><i>С Новым годом!</i></div>
      <div class="pop g-popHill" style="height:128px"><svg viewBox="0 0 340 150"><g stroke="#15100A" stroke-width="2.5" stroke-linejoin="round">
        <path d="M-2 150 V96 Q60 70 120 76 Q170 40 230 52 Q290 62 342 86 V150Z" fill="#0E3F7D"/>
        <path d="M150 60 V30 h10 v-6 h8 v6 h12 v-6 h8 v6 h10 v28 Q175 52 150 60Z" fill="#C68F10"/>
        <path d="M196 34 V12 h12 v22Z M196 12 l6 -10 l6 10Z" fill="#C68F10"/>
        <path d="M60 86 V72 h14 v12Z M64 72 l3 -8 l3 8Z" fill="#E3A55A"/></g>
        <g fill="#FCD76D" stroke="none"><rect x="164" y="40" width="4" height="6"/><rect x="182" y="40" width="4" height="6"/><rect x="200" y="20" width="4" height="6"/></g>
        <path d="M-2 98 Q60 72 120 78 Q170 42 230 54 Q290 64 342 88" fill="none" stroke="#FDFAEF" stroke-width="5" stroke-linecap="round" opacity=".9"/></svg></div>
      <div class="pop g-popHouses" style="height:84px"><svg viewBox="0 0 340 108">${housesSvg()}</svg></div>
      <div class="pop pop-chi g-popChi"><svg viewBox="0 0 62 92"><g stroke="#15100A" stroke-width="2" stroke-linejoin="round">
        <ellipse cx="31" cy="88" rx="16" ry="4" fill="#8A5A2A"/><path d="M29 88 V8 h4 V88Z" fill="#B07A44"/><g fill="#FDFAEF">${chichilakiCurls()}</g></g></svg></div>
      <div class="pop pop-bob g-popBob">${bomboraSvg()}</div>
      <div class="g-back">
        <div class="face inside">
          <svg width="340" height="240" style="position:absolute;inset:0"><g fill="#FDFAEF"><circle cx="292" cy="96" r="16" fill="#FCD76D"/><circle cx="284" cy="90" r="14" fill="#0E3F7D"/>
            <circle cx="40" cy="110" r="1.6"/><circle cx="80" cy="150" r="1.2"/><circle cx="250" cy="140" r="1.4"/><circle cx="130" cy="120" r="1.2"/><circle cx="210" cy="104" r="1.6"/><circle cx="320" cy="150" r="1.2"/></g></svg>
          <div class="g-flags"><svg class="cord"><path d="${cords[0]}" fill="none" stroke="#FDFAEF" stroke-width="2"/><path d="${cords[1]}" fill="none" stroke="#FDFAEF" stroke-width="2"/></svg>${flags}</div>
        </div>
        <div class="face cover"><div class="cover-ttl"><small>ТЕБЕ ОТКРЫТКА</small>С Новым<br>годом!</div></div>
      </div>
    </div>
    <div class="g-env">
      <div class="env-back"></div>
      <div class="env-front"><svg viewBox="0 0 340 226"><g stroke="#15100A" stroke-width="3" stroke-linejoin="round">
        <path d="M4 40 L170 150 L336 40 V210 Q336 222 324 222 H16 Q4 222 4 210Z" fill="#E01A3C"/>
        <path d="M4 222 L150 128 M336 222 L190 128" fill="none" stroke-width="2.5" opacity=".6"/></g></svg>
        <div class="env-to">Тебе</div></div>
      <div class="g-flap"><svg viewBox="0 0 340 150"><path d="M4 12 Q4 2 16 2 H324 Q336 2 336 12 L182 140 Q170 150 158 140Z" fill="#F0506C" stroke="#15100A" stroke-width="3" stroke-linejoin="round"/></svg>
        <div class="in"><svg viewBox="0 0 340 150"><path d="M4 12 Q4 2 16 2 H324 Q336 2 336 12 L182 140 Q170 150 158 140Z" fill="#A61026" stroke="#15100A" stroke-width="3" stroke-linejoin="round"/></svg></div></div>
      <div class="seal">
        <div class="half l g-sealL"><svg viewBox="0 0 64 64">${SEAL_ART}</svg></div>
        <div class="half r g-sealR"><svg viewBox="0 0 64 64">${SEAL_ART}</svg></div>
      </div>
    </div>
  </div>
  <canvas class="layer g-fx"></canvas>`
}

interface Props {
  /** Запечатан до Нового года: конверт лежит и покачивается, печать не открывается. */
  locked: boolean
  /** Подсказка под конвертом, пока его не открыли. */
  hint: string
  /** Карточка подарка, что выезжает снизу после открытки. */
  sheet: React.ReactNode
  /** Конверт открыли — для аналитики. */
  onOpened?: () => void
}

/** Сцена «конверт с книжкой-раскладушкой». Без движения (prefers-reduced-motion) — сразу конечный кадр. */
export default function PopupEnvelope({ locked, hint, sheet, onOpened }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const lockedRef = useRef(locked)
  lockedRef.current = locked
  const tapRef = useRef<() => void>(() => {})
  const openedRef = useRef(onOpened)
  openedRef.current = onOpened
  const scene = useMemo(() => ({ __html: sceneHtml() }), [])

  useEffect(() => {
    const root = host.current!
    const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector(sel) as unknown as T
    const W = root.clientWidth || window.innerWidth, H = root.clientHeight || window.innerHeight
    const REDUCED = reducedMotion()
    const bob = rig($<SVGSVGElement>('.g-popBob svg'))
    const snowStep = snow($<HTMLCanvasElement>('.g-snow'), { count: 60, wind: 6, color: '253,250,239' })
    const fx = sparks($<HTMLCanvasElement>('.g-fx'))
    const flags = Array.from(root.querySelectorAll<HTMLElement>('.flag')).map((el, i) => ({ el, i }))
    const env = $('.g-env'), card = $('.g-card'), back = $('.g-back'), flap = $('.g-flap'), front = $('.half-front')
    const sl = $('.g-sealL'), sr = $('.g-sealR')
    const pops: Array<[HTMLElement, number, number]> = [[$('.g-popHill'), 1.85, 14], [$('.g-popHouses'), 2.0, 30], [$('.g-popChi'), 2.15, 46], [$('.g-popBob'), 2.25, 56]]

    let T0: number | null = null
    const state: { t: number; tapAt: number | null; seal: Body[] | null; burst: boolean; landed: boolean; forceT: number | null } =
      { t: 0, tapAt: null, seal: null, burst: false, landed: false, forceT: null }
    const bobble = spring(0, { stiffness: 160, damping: 7 })
    tapRef.current = () => {
      if (lockedRef.current) return
      if (state.tapAt == null && state.t > 0.9) { state.tapAt = state.t; openedRef.current?.() }
    }

    const ENV_Y = H * 0.36, CARD_Y = H * 0.2
    function frame(dt: number) {
      T0 ??= performance.now()
      const t = (state.t = state.forceT ?? (performance.now() - T0) / 1000)
      const d = state.tapAt == null ? -1 : t - state.tapAt
      snowStep(dt, d > 0 ? 10 : 0)
      bobble.step(dt)

      // конверт падает сверху, шлёпается и дышит; после тапа уходит вниз
      const inU = range(t, 0, 0.7)
      let ey = lerp(-400, ENV_Y, ease.outBounce(inU)), eRot = (1 - inU) * -14, esx = 1, esy = 1
      if (inU >= 1 && !state.landed) { state.landed = true; bobble.value = 0.12 }
      if (inU >= 1) { esy = 1 - bobble.value; esx = 1 + bobble.value * 0.7; ey += Math.sin(t * 2.2) * 4; eRot = Math.sin(t * 1.4) * 1.5 }
      if (d > 1.05) { const f = range(d, 1.05, 1.7); ey += ease.inOutCubic(f) * (H - ENV_Y + 360); eRot += f * 9 }
      env.style.transform = `translateY(${ey}px) rotate(${eRot}deg) scale(${esx}, ${esy})`

      // печать пульсирует; от тапа сплющивается, трескается, половинки улетают кувырком
      if (d < 0) {
        const p = 1 + Math.max(0, Math.sin(t * 4)) * (lockedRef.current ? 0.04 : 0.08)
        sl.style.transform = sr.style.transform = `scale(${p})`
        sl.style.transformOrigin = '100% 50%'; sr.style.transformOrigin = '0 50%'
      } else if (d < 0.18) {
        const e = ease.outCubic(d / 0.18)
        sl.style.transform = sr.style.transform = `scale(${1 + e * 0.15}, ${1 - e * 0.2})`
      } else {
        if (!state.seal) {
          state.seal = [body({ vx: -260, vy: -520, spin: -9, gravity: 1800 }), body({ vx: 260, vy: -480, spin: 10, gravity: 1800 })]
          fx.burst(W / 2, ENV_Y + 150, 26, { speed: 380, up: 0.6, kind: 'star' })
        }
        state.seal.forEach((b) => b.step(dt))
        sl.style.transform = `translate(${state.seal[0].x}px, ${state.seal[0].y}px) rotate(${state.seal[0].angle}rad)`
        sr.style.transform = `translate(${state.seal[1].x}px, ${state.seal[1].y}px) rotate(${state.seal[1].angle}rad)`
      }
      const fl = ease.outBack(range(d, 0.15, 0.6), 1.4)
      flap.style.transform = `translateZ(3px) rotateX(${d < 0 ? 0 : fl * 178}deg)`
      flap.style.zIndex = d > 0.35 ? '-1' : ''

      // открытка: выезжает из конверта, плывёт в середину, раскрывается книжкой, потом приподнимается
      const out = ease.outBack(range(d, 0.5, 1.05), 1.2)
      const mid = ease.inOutCubic(range(d, 1.05, 1.6))
      const lift = ease.inOutCubic(range(d, 4.3, 5.0))
      let top = ENV_Y + 14 - 240 - out * 200
      top = lerp(top, CARD_Y, mid)
      top = lerp(top, 18, lift)
      const cs = lerp(1, 0.8, lift)
      const open = d < 0 ? 0 : ease.outBack(range(d, 1.55, 2.35), 1.3)
      card.style.transform = d < 0 ? 'translateY(-2000px)' : `translateY(${top}px) scale(${cs}) rotateX(${6 * mid * (1 - lift)}deg)`
      card.style.zIndex = '2'
      card.style.clipPath = d >= 0 && d < 1.1 ? `inset(0 0 ${Math.max(0, 480 - (ENV_Y + 46 - top))}px 0)` : 'none'
      back.style.transform = `rotateX(${-180 + open * 180}deg)`
      front.style.opacity = open > 0.02 ? '1' : '0'

      // слои встают из сгиба по очереди и пружинят, как плотная бумага
      for (const [el, s, z] of pops) {
        const u = d < 0 ? 0 : range(d, s, s + 0.55)
        el.style.transform = `translateZ(${z}px) rotateX(${-90 + ease.outBack(u, 2.4) * 90}deg)`
        el.style.opacity = u > 0 ? '1' : '0'
      }
      // флажки переворачиваются на верёвке по одному
      for (const f of flags) {
        const u = d < 0 ? 0 : range(d, 2.5 + f.i * 0.06, 2.95 + f.i * 0.06)
        const sw = u >= 1 ? Math.sin((t - f.i * 0.2) * 2.2) * 4 : 0
        f.el.style.transform = `rotateX(${(1 - ease.outBack(u, 2)) * 90}deg) rotate(${sw}deg)`
      }
      if (d > 3.6 && !state.burst) { state.burst = true; fx.burst(W / 2, CARD_Y + 60, 80, { speed: 600, up: 1, kind: 'paper' }) }
      bob.set(d > 2.8 ? { aL: 6, bL: -12, aR: -122, bR: -40 + Math.sin(t * 9) * 26, head: 5, face: 'cheer', tail: Math.sin(t * 8) * 16 } : {})

      hintRef.current?.classList.toggle('in', d < 0 && t > 1.0)
      if (hintRef.current) hintRef.current.style.top = `${Math.min(ENV_Y + 250, H - 120)}px`
      if (d > 4.4) sheetRef.current?.classList.add('in')
      fx.step(dt)
    }

    if (REDUCED) {
      // Без движения: конверт уже открыт, открытка раскрыта, карточка подарка на месте — если подарок не запечатан.
      if (!lockedRef.current) {
        state.forceT = 9; state.tapAt = 0.01; state.burst = true
        state.seal = [body({ x: -500, y: -500, gravity: 0 }), body({ x: 500, y: -500, gravity: 0 })]
      } else {
        state.forceT = 2
      }
      frame(0)
      // Запечатанный подарок могут открыть позже, не уходя с экрана: тогда снова один конечный кадр.
      tapRef.current = () => {}
      const unlockCheck = setInterval(() => {
        if (!lockedRef.current && state.tapAt == null) {
          state.forceT = 9; state.tapAt = 0.01; state.burst = true
          state.seal = [body({ x: -500, y: -500, gravity: 0 }), body({ x: 500, y: -500, gravity: 0 })]
          frame(0)
        }
      }, 500)
      return () => clearInterval(unlockCheck)
    }
    let stop = () => {}
    let cancelled = false
    ;(document as any).fonts?.ready?.then(() => { if (!cancelled) stop = loop(frame) }) ?? (stop = loop(frame))
    ;(window as any).__giftScene = state
    return () => { cancelled = true; stop() }
  }, [])

  return (
    <div className="gift-stage" data-testid="gift-stage">
      <style>{CSS}</style>
      <div ref={host} className="layer" style={{ pointerEvents: 'none' }} dangerouslySetInnerHTML={scene} />
      <div ref={hintRef} className="hint" data-testid="gift-hint"><span>{hint}</span></div>
      <div className="layer tap" data-testid="gift-tap" onPointerDown={() => tapRef.current()} />
      <div ref={sheetRef} className="gift-sheet" data-testid="gift-sheet">{sheet}</div>
    </div>
  )
}
