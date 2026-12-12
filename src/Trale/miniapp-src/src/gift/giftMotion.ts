// Движение экрана подарка: порт лаборатории motion-lab (lab/_kit/kit.js, lab/tralebot/gift/_shared/*.js).
// Всё рисуется через transform/opacity и холсты — без перекладки страницы на каждом кадре.

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** p в [a, b] → 0..1: «этот такт идёт с a по b секунду». */
export const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a))

export const ease = {
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  outCubic: (t: number) => 1 - (1 - t) ** 3,
  outBack: (t: number, s = 1.70158) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2,
  outBounce: (t: number) => {
    const n = 7.5625, d = 2.75
    if (t < 1 / d) return n * t * t
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375
    return n * (t -= 2.625 / d) * t + 0.984375
  },
}

export function spring(value = 0, { stiffness = 170, damping = 18, mass = 1 } = {}) {
  return {
    value, target: value, velocity: 0,
    step(dt: number) {
      const n = Math.max(1, Math.ceil(dt / (1 / 120)))
      const h = dt / n
      for (let i = 0; i < n; i++) {
        const a = (-stiffness * (this.value - this.target) - damping * this.velocity) / mass
        this.velocity += a * h
        this.value += this.velocity * h
      }
      return this.value
    },
  }
}

export interface Body { x: number; y: number; vx: number; vy: number; angle: number; spin: number; gravity: number; step(dt: number): Body }
export function body({ x = 0, y = 0, vx = 0, vy = 0, spin = 0, gravity = 2400 } = {}): Body {
  return {
    x, y, vx, vy, angle: 0, spin, gravity,
    step(dt) { this.vy += this.gravity * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.angle += this.spin * dt; return this },
  }
}

/** rAF с dt в секундах; dt ограничен, чтобы после фона пружины не взрывались. Возвращает «стоп». */
export function loop(fn: (dt: number) => void) {
  let last = 0, on = true
  const tick = (t: number) => {
    if (!on) return
    const dt = last ? Math.min((t - last) / 1000, 1 / 20) : 1 / 60
    last = t
    fn(dt)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  return () => { on = false }
}

export const reducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function sizeCanvas(canvas: HTMLCanvasElement) {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const W = canvas.clientWidth, H = canvas.clientHeight
  canvas.width = W * dpr; canvas.height = H * dpr
  const g = canvas.getContext('2d')
  g?.scale(dpr, dpr)
  return { g, W, H }
}

/** Падающий снег на холсте: несколько глубин, у каждой снежинки свой снос. */
export function snow(canvas: HTMLCanvasElement, { count = 60, color = '253,250,239', wind = 6 } = {}) {
  const { g, W, H } = sizeCanvas(canvas)
  const flakes = Array.from({ length: count }, () => {
    const z = Math.random()
    return { x: Math.random() * W, y: Math.random() * H, r: 1 + z * 2.6, v: 22 + z * 48, a: 0.35 + z * 0.6, ph: Math.random() * 6.28 }
  })
  let t = 0
  return (dt: number, gust = 0) => {
    if (!g) return
    t += dt
    g.clearRect(0, 0, W, H)
    for (const f of flakes) {
      f.y += f.v * dt; f.x += (wind + gust) * dt * (0.5 + f.r / 3) + Math.sin(t * 1.3 + f.ph) * 0.3
      if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W }
      if (f.x > W + 4) f.x = -4
      if (f.x < -4) f.x = W + 4
      g.globalAlpha = f.a; g.fillStyle = `rgb(${color})`
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.283); g.fill()
    }
  }
}

/** Искры и конфетти на холсте. */
export function sparks(canvas: HTMLCanvasElement) {
  const { g, W, H } = sizeCanvas(canvas)
  const COLORS = ['#F5B820', '#FCD76D', '#E01A3C', '#F0506C', '#3A7FCC', '#FBF6EC']
  const ps: Array<{ x: number; y: number; vx: number; vy: number; g: number; life: number; age: number; rot: number; spin: number; c: string; kind: string; s: number }> = []
  return {
    burst(x: number, y: number, n = 40, { speed = 520, up = 0.8, gravity = 900, kind = 'mix' } = {}) {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 2 * up
        const v = speed * (0.4 + Math.random() * 0.8)
        ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: gravity, life: 1.6 + Math.random(), age: 0,
          rot: Math.random() * 6, spin: (Math.random() - 0.5) * 14, c: COLORS[(Math.random() * COLORS.length) | 0],
          kind: kind === 'mix' ? (Math.random() < 0.45 ? 'star' : 'paper') : kind, s: 4 + Math.random() * 5 })
      }
    },
    step(dt: number) {
      if (!g) return
      g.clearRect(0, 0, W, H)
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]
        p.age += dt
        if (p.age > p.life) { ps.splice(i, 1); continue }
        p.vy += p.g * dt; p.vx *= 0.985; p.vy *= p.kind === 'paper' ? 0.97 : 0.99
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = Math.min(1, (p.life - p.age) * 2)
        g.fillStyle = p.c
        if (p.kind === 'star') {
          g.beginPath()
          for (let k = 0; k < 8; k++) { const r = k % 2 ? p.s * 0.4 : p.s; g.lineTo(Math.cos(k * Math.PI / 4) * r, Math.sin(k * Math.PI / 4) * r) }
          g.closePath(); g.fill()
        } else { g.scale(1, Math.cos(p.rot * 1.7)); g.fillRect(-p.s / 2, -p.s * 0.35, p.s, p.s * 0.7) }
        g.restore()
      }
    },
    get count() { return ps.length },
  }
}

// ── Бомбора целиком (порт bombora.js: голова маскота + тело из myday/puppets.ts) ──────────────────────────────
// Правила продукта: тело растёт из-под головы одним силуэтом, плечи шириной с шарф, узел шарфа на груди, без живота,
// длинные ноги с пальцами, руки-резинки из трёх звеньев, без швов.

const INK = '#2A1F18', FUR = '#E6AE78', FUR_DARK = '#C98B4A', CREAM = '#FDF6EA', CORAL = '#E01A3C', CORAL_DEEP = '#A61026'
const line = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`

const HEAD = `
  <path d="M28 56 Q22 20 58 36 L66 66 Z" fill="${FUR_DARK}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M172 56 Q178 20 142 36 L134 66 Z" fill="${FUR_DARK}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <ellipse cx="100" cy="108" rx="66" ry="60" fill="${FUR}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 118 Q42 142 58 152 Q72 160 86 154 Q94 148 100 148 Q106 148 114 154 Q128 160 142 152 Q158 142 150 118 Q138 108 122 114 Q110 120 100 120 Q90 120 78 114 Q62 108 50 118 Z" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M38 52 Q34 32 54 42 L58 62 Z" fill="${CREAM}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M162 52 Q166 32 146 42 L142 62 Z" fill="${CREAM}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M70 86 L82 84M118 84 L130 86" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <g class="pb-eyes-open" fill="${INK}"><circle cx="80" cy="100" r="5.5"/><circle cx="122" cy="100" r="5.5"/>
    <circle cx="82" cy="98" r="1.8" fill="#fff"/><circle cx="124" cy="98" r="1.8" fill="#fff"/></g>
  <g class="pb-eyes-joy" style="display:none" stroke="${INK}" stroke-width="3" stroke-linecap="round" fill="none">
    <path d="M72 102 Q80 94 88 102"/><path d="M114 102 Q122 94 130 102"/></g>
  <path d="M100 118 L100 122" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
  <ellipse cx="100" cy="116" rx="6" ry="4.5" fill="${INK}"/><ellipse cx="98" cy="114.5" rx="1.3" ry="1" fill="#fff"/>
  <path class="pb-mouth-smile" d="M90 120 Q101 128 112 120" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
  <g class="pb-mouth-cheer" style="display:none"><path d="M88 122 Q101 138 114 122 Q101 128 88 122 Z" fill="${CORAL_DEEP}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M93 128 Q101 133 109 128" stroke="${CORAL}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
  <circle cx="56" cy="132" r="5" fill="${CORAL}" opacity=".35"/><circle cx="144" cy="132" r="5" fill="${CORAL}" opacity=".35"/>`

const BODY = 'M46 152 Q48 176 60 196 Q66 214 68 228 Q76 240 100 240 Q124 240 132 228 Q134 214 140 196 Q152 176 154 152Z'
type P = [number, number]
const seg = (a: P, b: P, w?: boolean) =>
  `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${w ? FUR : INK}" stroke-width="${w ? 18 : 25}" stroke-linecap="round"/>`
const arm = (side: string, [p0, p1, p2, p3]: P[], fingers: string) => `<g class="pb-arm${side}" style="transform-origin:${p0[0]}px ${p0[1]}px">
    ${seg(p0, p1)}<g class="pb-mid${side}" style="transform-origin:${p1[0]}px ${p1[1]}px">
      ${seg(p1, p2)}<g class="pb-fore${side}" style="transform-origin:${p2[0]}px ${p2[1]}px">
        ${seg(p2, p3)}<circle cx="${p3[0]}" cy="${p3[1] + 2}" r="14" fill="${INK}"/>
        ${seg(p2, p3, true)}<circle cx="${p3[0]}" cy="${p3[1] + 2}" r="10.5" fill="${FUR}"/>
        <path d="${fingers}" ${line} stroke-width="2"/>
      </g>${seg(p1, p2, true)}
    </g>${seg(p0, p1, true)}
  </g>`

export function bomboraSvg(): string {
  return `<svg class="pb" viewBox="0 0 200 300" aria-hidden="true" overflow="visible" style="width:100%;height:100%;display:block">
  <g class="pb-all" style="transform-origin:100px 292px">
    <path class="pb-tail" style="transform-origin:130px 226px" d="M130 226 q24 2 26 -22" fill="none" ${line} stroke-width="9"/>
    <path class="pb-tail" style="transform-origin:130px 226px" d="M130 226 q24 2 26 -22" fill="none" stroke="${FUR}" stroke-width="3" stroke-linecap="round"/>
    <path d="${BODY}" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
    <g><path d="M72 214 L71 276 q-8 2 -8 9 q0 7 9 7 h20 q5 0 5 -6 L96 214z" fill="${FUR}" ${line}/>
      <path d="M77 292 v-6M85 292 v-6" ${line} stroke-width="2.5"/></g>
    <g><path d="M128 214 L129 276 q8 2 8 9 q0 7 -9 7 h-20 q-5 0 -5 -6 L104 214z" fill="${FUR}" ${line}/>
      <path d="M123 292 v-6M115 292 v-6" ${line} stroke-width="2.5"/></g>
    <path d="${BODY}" fill="${FUR}"/>
    ${arm('l', [[56, 166], [51, 183], [47, 200], [45, 216]], 'M37 222 l2 5M45 225 v5')}
    ${arm('r', [[144, 166], [149, 183], [153, 200], [155, 216]], 'M163 222 l-2 5M155 225 v5')}
    <circle cx="56" cy="166" r="13" fill="${FUR}"/><circle cx="144" cy="166" r="13" fill="${FUR}"/>
    <g class="pb-head" style="transform-origin:100px 160px">${HEAD}
      <g>
        <path d="M46 146 Q100 184 154 146 L156 162 Q100 202 44 162Z" fill="${CORAL}" ${line}/>
        <path d="M78 174 q-12 18 -10 40 l15 -3 q-1 -18 5 -33z" fill="${CORAL}" ${line} stroke-width="3"/>
        <path d="M86 176 q-2 20 8 36 l12 -7 q-8 -12 -6 -28z" fill="${CORAL}" ${line} stroke-width="3"/>
        <path d="M74 168 q10 -6 18 2 q-2 10 -10 10 q-8 0 -8 -12z" fill="${CORAL}" ${line} stroke-width="3"/>
      </g>
    </g>
  </g>
</svg>`
}

export interface Pose { aL?: number; bL?: number; aR?: number; bR?: number; head?: number; tail?: number; face?: 'smile' | 'cheer' }

/** Позы Бомборы: углы в градусах; лицо smile/cheer. */
export function rig(svg: SVGSVGElement) {
  const q = (c: string) => svg.querySelector(c) as SVGElement
  const el = {
    aL: q('.pb-arml'), mL: q('.pb-midl'), fL: q('.pb-forel'), aR: q('.pb-armr'), mR: q('.pb-midr'), fR: q('.pb-forer'),
    head: q('.pb-head'), tails: svg.querySelectorAll<SVGElement>('.pb-tail'),
    eo: q('.pb-eyes-open'), ej: q('.pb-eyes-joy'), ms: q('.pb-mouth-smile'), mc: q('.pb-mouth-cheer'),
  }
  let face = ''
  return {
    set(p: Pose) {
      const P = { aL: 4, bL: -10, aR: -4, bR: 10, head: 0, tail: 0, face: 'smile', ...p }
      el.aL.style.transform = `rotate(${P.aL}deg)`
      el.mL.style.transform = el.fL.style.transform = `rotate(${P.bL / 2}deg)`
      el.aR.style.transform = `rotate(${P.aR}deg)`
      el.mR.style.transform = el.fR.style.transform = `rotate(${P.bR / 2}deg)`
      el.head.style.transform = `rotate(${P.head}deg)`
      el.tails.forEach((t) => (t.style.transform = `rotate(${P.tail}deg)`))
      if (P.face !== face) {
        face = P.face
        const joy = face === 'cheer'
        el.eo.style.display = joy ? 'none' : ''; el.ej.style.display = joy ? '' : 'none'
        el.ms.style.display = joy ? 'none' : ''; el.mc.style.display = joy ? '' : 'none'
      }
    },
  }
}
