// @ts-nocheck — холст рисует сам, типы сцены — в lessonkit/scene/types.
// Фирменная сцена модуля «Наш двор»: двор-колодец с балконами (makeYard, холст) и вид двора сверху-спереди для пряток
// (yardSvg + placesOf, SVG). Грузится только ленивым import('./scene') — в общий бандл не попадает.
// Двор живёт вместе с модулем: с каждым уроком прибавляются цветы на балконах, с 5-го урока стоит стол, с 6-го вечереет,
// с 10-го горят гирлянды, в финале — праздник. Неподвижное рисуется один раз в слой; в кадре — бельё, пар, волны голоса.
import { createScene } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { kitty } from './art'

const INK = '#2A1F18'
export interface Rect { x: number; y: number; w: number; h: number }
export interface Yard {
  /** Проёмы балконов (CSS-пиксели хоста): сюда встают кнопки с соседями. */
  cells(): Rect[]
  ground(): number
  /** Волна голоса от точки; ok — золотая, нет — серая и дрожит. */
  wave(x: number, y: number, ok?: boolean): void
  /** Окно балкона зажглось. */
  light(i: number): void
  /** Чайник: 0 — холодный, 1 — кипит. */
  boil(p: number): void
  bloom(i: number): void
  party(): Promise<void>
  state(): { lesson: number; lit: number; waves: number; boil: number; size: [number, number]; party: boolean }
  destroy(): void
}
const SKY = [['#8FCBF0', '#E6F6FF'], ['#F2A65A', '#FFE3B0'], ['#1E2A5A', '#6A4E8C']]
const WALL = [['#F6D9A6', '#E3B06E'], ['#F1C184', '#D08F4E'], ['#B98254', '#7E5232']]

export function makeYard(host: HTMLElement, o: { lesson: number; rows?: number; cols?: number; reduced?: boolean; bare?: boolean; tone?: any }): Yard {
  const lesson = Math.max(1, Math.min(15, o.lesson || 1)), t = lesson <= 5 ? 0 : lesson <= 10 ? 1 : 2
  const rows = o.rows ?? 2, cols = o.cols ?? 3
  let G = null, scene = null, R = null, waves = [], boil = 0, boilTo = 0, partying = false
  const lit = new Set<number>()
  function geo(W, H) {
    const ground = H - Math.max(64, Math.min(150, H * 0.27)), roof = Math.max(16, Math.min(38, H * 0.07))
    const cw = W / cols, ch = (ground - roof - 6) / rows
    const w = Math.min(cw * 0.7, ch * 0.92, 128), h = Math.min(ch * 0.84, w * 1.24)
    const cells = Array.from({ length: rows * cols }, (_, i) => {
      const c = i % cols, r = Math.floor(i / cols)
      return { x: cw * (c + 0.5) - w / 2, y: roof + ch * (r + 1) - h - 5, w, h }
    })
    return { W, H, ground, roof, cells, w, h }
  }
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h) }
  function paint(g, { W, H }) {
    G = geo(W, H)
    const { ground, roof, cells } = G
    const sky = g.createLinearGradient(0, 0, 0, roof * 2); SKY[t].forEach((c, i) => sky.addColorStop(i, c)); g.fillStyle = sky; g.fillRect(0, 0, W, H)
    const wall = g.createLinearGradient(0, roof, 0, ground); WALL[t].forEach((c, i) => wall.addColorStop(i, c)); g.fillStyle = wall; g.fillRect(0, roof, W, ground - roof)
    // кирпичи, проступившие из-под штукатурки
    g.strokeStyle = t === 2 ? '#5E3A1E' : '#C08A4C'; g.lineWidth = 1.6; g.globalAlpha = 0.6; g.beginPath()
    for (let i = 0; i < 26; i++) { const x = (i * 97 + 13) % W, y = roof + 12 + ((i * 61) % Math.max(20, ground - roof - 20)); g.moveTo(x, y); g.lineTo(x + 13, y); g.moveTo(x + 7, y + 6); g.lineTo(x + 20, y + 6) }
    g.stroke(); g.globalAlpha = 1
    // крыша
    g.fillStyle = '#B4412E'; g.fillRect(0, roof - 12, W, 14); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(-2, roof - 12, W + 4, 14)
    g.strokeStyle = '#7E2417'; g.lineWidth = 1.5; g.beginPath(); for (let x = 6; x < W; x += 13) { g.moveTo(x, roof - 11); g.lineTo(x, roof + 1) } g.stroke()
    // проёмы и плиты балконов
    cells.forEach((c, i) => {
      const on = lit.has(i) || partying || t === 2 && i % 2 === 0
      const f = g.createLinearGradient(0, c.y, 0, c.y + c.h); f.addColorStop(0, on ? '#FFE9A0' : '#6F97B4'); f.addColorStop(1, on ? '#F7B84E' : '#3F627E')
      g.fillStyle = f; g.strokeStyle = INK; g.lineWidth = 2.6
      g.beginPath(); g.moveTo(c.x, c.y + c.h); g.lineTo(c.x, c.y + c.w * 0.3); g.quadraticCurveTo(c.x, c.y, c.x + c.w / 2, c.y); g.quadraticCurveTo(c.x + c.w, c.y, c.x + c.w, c.y + c.w * 0.3); g.lineTo(c.x + c.w, c.y + c.h); g.closePath(); g.fill(); g.stroke()
      // ставни
      const s = Math.max(6, c.w * 0.13); g.fillStyle = ['#2E7F8C', '#3E7A4C', '#8A4B2A'][i % 3]
      for (const x of [c.x - s - 2, c.x + c.w + 2]) { g.fillRect(x, c.y + c.w * 0.24, s, c.h - c.w * 0.24 - 2); g.strokeRect(x, c.y + c.w * 0.24, s, c.h - c.w * 0.24 - 2) }
    })
    // земля
    g.fillStyle = ['#CBBFA8', '#C2A885', '#6D6472'][t]; g.fillRect(0, ground, W, H - ground); g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, ground); g.lineTo(W, ground); g.stroke()
    g.strokeStyle = ['#A99B80', '#9F8562', '#524A58'][t]; g.lineWidth = 2
    g.beginPath(); for (let y = ground + 13, k = 0; y < H; y += 15, k++) for (let x = (k % 2) * 17 - 6; x < W; x += 34) { g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 5, x + 21, y) } g.stroke()
    // виноградная лоза вьётся по краю
    g.strokeStyle = '#4C6B2E'; g.lineWidth = 3; g.beginPath(); g.moveTo(5, ground); for (let y = ground; y > roof + 6; y -= 14) g.lineTo(5 + Math.sin(y * 0.11) * 4, y); g.stroke()
    const leaves = Math.min(16, 4 + lesson)
    for (let i = 0; i < leaves; i++) { const y = ground - 10 - i * ((ground - roof - 20) / 16), x = 6 + (i % 2 ? 6 : -2); g.fillStyle = i % 3 ? '#5C9A3E' : '#3E7A34'; g.beginPath(); g.ellipse(x, y, 7, 5, i, 0, 7); g.fill() }
  }
  // цветы на перилах — по одному горшку за урок; гирлянды с 10-го
  function flowers(g) {
    const n = Math.min(lesson, G.cells.length * 2)
    for (let i = 0; i < n; i++) { const c = G.cells[i % G.cells.length], x = i < G.cells.length ? c.x - 4 : c.x + c.w + 4, y = c.y + c.h + 1
      g.fillStyle = '#B4632E'; g.fillRect(x - 5, y - 8, 10, 8); g.fillStyle = '#3E8A3E'; g.beginPath(); g.arc(x, y - 11, 6, 0, 7); g.fill()
      g.fillStyle = ['#E01A3C', '#F5B820', '#F0F0F5'][i % 3]; for (const [dx, dy] of [[-3, -13], [3, -14], [0, -10]]) { g.beginPath(); g.arc(x + dx, y + dy, 2.2, 0, 7); g.fill() } }
  }
  function bulbs(g, time) {
    if (lesson < 10 && !partying) return
    const y0 = G.roof + 4
    for (let r = 0; r < rows; r++) {
      const y = y0 + r * (G.cells[Math.min(cols * r, G.cells.length - 1)].y - y0 + G.h + 8) * (r ? 1 : 0)
      g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(G.W / 2, y + 16, G.W, y); g.stroke()
      const n = Math.round(G.W / 26)
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = u * G.W, yy = y + 2 * u * (1 - u) * 16 + 3; const a = 0.55 + 0.45 * Math.sin(time * 2.2 + i * 1.7)
        const col = ['#F5B820', '#F0506C', '#7FD0F0', '#8BD17C'][i % 4]; g.globalAlpha = 0.28 * a; g.fillStyle = col; g.beginPath(); g.arc(x, yy, 7, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(x, yy, 2.8, 0, 7); g.fill() }
    }
  }
  function kettle(g, time) {
    if (o.bare) return
    const x = G.W - Math.max(44, G.W * 0.14), y = G.H - 12, s = Math.min(1, (G.H - G.ground) / 96)
    boil += (boilTo - boil) * 0.08
    const j = boil > 0.72 ? Math.sin(time * 46) * (boil - 0.7) * 5 : 0
    g.save(); g.translate(x + j, y); g.scale(s, s); g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'
    // столик под чайником
    g.fillStyle = '#C98B4A'; rr(g, -36, -30, 72, 8, 3); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-26, -22); g.lineTo(-29, 0); g.moveTo(26, -22); g.lineTo(29, 0); g.stroke()
    // чайник краснеет, пока греется
    const c = Math.round(boil * 90); g.fillStyle = `rgb(${120 + c + 20}, ${150 - c * 0.7}, ${165 - c})`
    g.beginPath(); g.moveTo(-20, -30); g.quadraticCurveTo(-26, -62, 0, -63); g.quadraticCurveTo(26, -62, 20, -30); g.closePath(); g.fill(); g.stroke()
    g.beginPath(); g.moveTo(-21, -42); g.quadraticCurveTo(-34, -46, -36, -60); g.stroke(); g.beginPath(); g.arc(0, -62, 17, Math.PI * 1.1, Math.PI * 1.9); g.stroke()
    g.fillStyle = '#F5B820'; g.beginPath(); g.arc(0, -65 - (boil > 0.8 ? Math.abs(Math.sin(time * 16)) * 7 : 0), 4, 0, 7); g.fill(); g.stroke()
    // пар
    const n = Math.round(1 + boil * 5)
    for (let i = 0; i < n; i++) { const u = (time * (0.5 + boil) + i / n) % 1; g.globalAlpha = (1 - u) * (0.25 + boil * 0.5); g.fillStyle = '#fff'; g.beginPath(); g.arc(-38 - u * 14 + Math.sin(u * 7 + i) * 4, -64 - u * 44, 4 + u * 9, 0, 7); g.fill() }
    g.restore(); g.globalAlpha = 1
  }
  function laundry(g, time) {
    const y = G.ground - 3, W = G.W
    if (G.H < 230) return
    const x0 = W * 0.36, x1 = W * 0.66, Y = Math.min(G.H - 60, G.ground + 8)
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, Y + 40); g.lineTo(x0, Y - 8); g.moveTo(x1, Y + 40); g.lineTo(x1, Y - 8); g.stroke()
    g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0, Y - 5); g.quadraticCurveTo((x0 + x1) / 2, Y + 3, x1, Y - 5); g.stroke()
    ;['#58A6D0', '#E8792B', '#FFFDF6'].forEach((c, i) => { const x = x0 + 8 + i * (x1 - x0 - 12) / 3, w = (x1 - x0) / 3 - 9, a = Math.sin(time * 1.5 + i) * 3
      g.fillStyle = c; g.beginPath(); g.moveTo(x, Y - 2); g.lineTo(x + w, Y - 2); g.lineTo(x + w + a, Y + 22); g.lineTo(x + a, Y + 22 + (i % 2) * 5); g.closePath(); g.fill(); g.lineWidth = 1.8; g.stroke() })
  }
  function frame(g, dt, time) {
    if (!G) return false
    flowers(g); laundry(g, time); bulbs(g, time); kettle(g, time)
    waves = waves.filter(w => (w.t += dt * 1.15) < 1)
    for (const w of waves) for (let k = 0; k < 4; k++) {
      const u = w.t - k * 0.13; if (u <= 0) continue
      const r = u * w.max; g.globalAlpha = (1 - u) * 0.95; g.strokeStyle = w.ok ? '#FFFDF6' : '#8C8C90'; g.lineWidth = 9 * (1 - u) + 3
      const wob = w.ok ? 0 : Math.sin(time * 40 + k) * 4
      g.beginPath(); g.arc(w.x + wob, w.y, r, -Math.PI * 0.92, -Math.PI * 0.08); g.stroke()
      g.strokeStyle = w.ok ? ['#F5B820', '#E01A3C'][k % 2] : '#5C5C62'; g.lineWidth = 5 * (1 - u) + 1; g.stroke()
    }
    g.globalAlpha = 1
    return true
  }
  scene = createScene(host, { paint, frame, reduced: o.reduced })
  R = makeRewards(scene, {})
  return {
    cells: () => G?.cells ?? [], ground: () => G?.ground ?? 0,
    wave(x, y, ok = true) { if (!o.reduced) waves.push({ x, y, ok, t: 0, max: Math.max(G.W, G.H) * (ok ? 1 : 0.45) }); scene.touch() },
    light(i) { lit.add(i); scene.repaint() },
    boil(p) { boilTo = Math.max(0, Math.min(1, p)); if (o.reduced) boil = boilTo; scene.touch() },
    bloom(i) { const c = G?.cells[i]; if (c) R.bloom(c.x + c.w / 2, c.y + c.h / 2) },
    async party() {
      partying = true; scene.repaint(); R.confettiOver()
      for (let i = 0; i < 4 && !scene.reduced; i++) { await new Promise(r => setTimeout(r, window.__fast ? 90 : 320)); if (!host.isConnected) return; R.fireworks(G.W * (0.16 + 0.23 * i), G.roof + 30 + (i % 2) * 40) }
    },
    state: () => ({ lesson, lit: lit.size, waves: waves.length, boil: Math.round(boil * 100) / 100, size: [scene.size.W, scene.size.H], party: partying }),
    destroy: () => scene.destroy(),
  }
}

/* ───────── Двор для пряток: SVG во весь хост, предметы стоят по глубине ───────── */
const S = (w = 2.6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
/** Место: где сидит кот (низ), масштаб кота, что закрывает его спереди. */
export interface Spot { x: number; y: number; k: number }
/** Предмет: куда бежит кот и какую область нажимают. */
export interface Target { x: number; y: number; w: number; h: number }
export function layoutOf(W: number, H: number) {
  const s = Math.min(W / 360, H / 262), VW = W / s, VH = H / s, off = (VW - 360) / 2
  const y0 = Math.max(118, VH * 0.42) // линия стены и земли
  const d = VH - y0, treeY = y0 + d * 0.16, carY = y0 + d * 0.5, tabY = VH - 14, chY = VH - 10
  const spots: Record<string, Spot> = {
    stairsUnder: { x: 30, y: y0 + 3, k: 0.78 }, doorOver: { x: 82, y: y0 - 68, k: 0.72 }, windowOver: { x: 143, y: y0 - 80, k: 0.72 },
    treeHouse: { x: 201, y: treeY - 2, k: 0.8 }, treeUnder: { x: 246, y: treeY + 7, k: 0.78 }, trees: { x: 291, y: treeY, k: 0.8 },
    carUnder: { x: 300, y: carY + 7, k: 0.62 }, tableOver: { x: 92, y: tabY - 98, k: 0.62 }, tableUnder: { x: 92, y: tabY, k: 0.82 },
    chairs: { x: 236, y: chY, k: 0.9 }, chairUnder: { x: 286, y: chY, k: 0.74 },
  }
  const targets: Record<string, Target> = {
    toHouse: { x: 112, y: y0 - 112, w: 96, h: 44 }, toDoor: { x: 82, y: y0 - 28, w: 46, h: 62 }, toStairs: { x: 28, y: y0 - 26, w: 52, h: 70 },
    toTree: { x: 246, y: treeY - 66, w: 74, h: 62 }, toCar: { x: 300, y: carY - 18, w: 96, h: 50 }, toTable: { x: 92, y: tabY - 38, w: 104, h: 48 },
  }
  return { s, VW, VH, off, y0, treeY, carY, tabY, chY, spots, targets, px: (x: number, y: number): [number, number] => [(x + off) * s, y * s] }
}
const tree = (x, y, i) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="26" ry="5" fill="${INK}" opacity=".16"/><path d="M-8 2Q-3-22-8-46H8Q4-22 9 2Z" fill="#8C5A31" ${S()}/><g class="yd-sway"><path d="M0-108Q30-108 32-84Q46-70 30-54Q16-42 0-50Q-16-42-30-54Q-46-70-32-84Q-30-108 0-108Z" fill="${i ? '#4E9F3D' : '#5CAB45'}" ${S()}/><path d="M-20-88q10-12 22-10" fill="none" stroke="#B5DE8E" stroke-width="4" stroke-linecap="round"/>${[[-18, -66], [12, -86], [20, -64], [-4, -74], [2, -58]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="${i ? '#F5B820' : '#E01A3C'}" ${S(1.4)}/>`).join('')}</g></g>`
const chair = (x, y, f = 1) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-17 0V-66M17 0V-34" ${S(8)}/><path d="M-17 0V-66M17 0V-34" stroke="#C98B4A" stroke-width="4" stroke-linecap="round"/><path d="M-22-38H22V-30H-22Z" fill="#E0A45C" ${S()}/><path d="M-17-62H-9V-42H-17" fill="#E0A45C" ${S(2)}/></g>`
/** Двор: фон и предметы. Кот и «кто-то ещё» вставляются между слоями: at — содержимое места по ключу. */
export function yardSvg(W: number, H: number, o: { lesson?: number; at?: Record<string, string>; bare?: boolean } = {}) {
  const Y = layoutOf(W, H), { VW, VH, off, y0, treeY, carY, tabY, chY, spots } = Y, L = o.lesson ?? 8, eve = L > 10
  const put = (k) => { const p = spots[k]; return o.at?.[k] ? `<g transform="translate(${p.x} ${p.y}) scale(${p.k})">${o.at[k]}</g>` : '' }
  const wall = eve ? '#C08A58' : '#F3D09A'
  const top = Math.min(0, y0 - 150)
  return `<svg class="yd-svg" viewBox="${-off} 0 ${VW} ${VH}" width="100%" height="100%" aria-hidden="true">
    <defs><linearGradient id="yd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${eve ? '#3A3F7E' : '#8FCBF0'}"/><stop offset="1" stop-color="${eve ? '#F0A070' : '#EAF7FF'}"/></linearGradient>
      <linearGradient id="yd-gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${eve ? '#8B8468' : '#A9CC82'}"/><stop offset=".22" stop-color="${eve ? '#A08E6E' : '#D9CFA6'}"/><stop offset="1" stop-color="${eve ? '#8C7A62' : '#D3BD93'}"/></linearGradient></defs>
    <rect x="${-off}" width="${VW}" height="${y0 + 2}" fill="url(#yd-sky)"/>
    <g fill="#fff" opacity="${eve ? 0.35 : 0.9}"><path d="M214 ${y0 * 0.24}q2-10 14-8 6-10 18-3 12-2 11 11zM306 ${y0 * 0.12 + 6}q2-8 11-6 5-8 14-2 9-2 9 8z"/></g>
    <path d="M178 ${y0}V${y0 - 40}h34v-14h30v20h40v-10h36v16h60V${y0}z" fill="${eve ? '#6A5A86' : '#BCD3DE'}"/>
    <rect x="${-off}" y="${y0}" width="${VW}" height="${VH - y0}" fill="url(#yd-gr)"/><path d="M${-off} ${y0}H${VW - off}" ${S()}/>
    <g stroke="${eve ? '#77684F' : '#BBA67C'}" stroke-width="2" stroke-linecap="round">${Array.from({ length: 14 }, (_, i) => `<path d="M${(i * 83) % 350 + 4} ${y0 + 26 + ((i * 47) % Math.max(20, VH - y0 - 34))}q8-4 16 0"/>`).join('')}</g>
    <path d="M${-off - 4} ${y0 + 2}V${y0 - 88}H174V${y0 + 2}Z" fill="${wall}" ${S()}/><path d="M${-off - 6} ${y0 - 86}L${-off - 6} ${Math.max(top, y0 - 126)}H164L186 ${y0 - 86}Z" fill="#C9402F" ${S()}/><path d="${Array.from({ length: 12 }, (_, i) => `M${-6 + i * 15} ${y0 - 124}l6 36`).join('')}" stroke="#8E2417" stroke-width="2"/>
    <g stroke="${eve ? '#8A5C34' : '#CF9C58'}" stroke-width="2"><path d="M60 ${y0 - 74}h13M116 ${y0 - 12}h14M156 ${y0 - 16}h12M104 ${y0 - 30}h9M8 ${y0 - 66}h12"/></g>
    <path d="M62 ${y0 + 2}V${y0 - 58}H102V${y0 + 2}Z" fill="#2E7F8C" ${S()}/><path d="M68 ${y0 - 52}h12v20H68zM84 ${y0 - 52}h12v20H84zM68 ${y0 - 26}h12v22H68zM84 ${y0 - 26}h12v22H84z" fill="#4FA6B3" ${S(1.6)}/><circle cx="82" cy="${y0 - 29}" r="2.400" fill="#F5B820"/>
    ${put('doorOver')}<path d="M54 ${y0 - 58}L60 ${y0 - 70}H104L110 ${y0 - 58}Z" fill="#F5B820" ${S()}/>
    <path d="M124 ${y0 - 22}V${y0 - 68}H162V${y0 - 22}Z" fill="${eve ? '#FFE08A' : '#A9DCF2'}" ${S()}/><path d="M143 ${y0 - 68}V${y0 - 22}M124 ${y0 - 45}H162" ${S(2)}/><path d="M124 ${y0 - 68}q8 20 0 34M162 ${y0 - 68}q-8 20 0 34" fill="#fff" ${S(1.6)}/><path d="M120 ${y0 - 21}H166" ${S(6)}/>
    ${put('windowOver')}<path d="M118 ${y0 - 68}V${y0 - 76}H168V${y0 - 68}Z" fill="#B4632E" ${S()}/><path d="M120 ${y0 - 26}h46v8h-46z" fill="#8C5A31" ${S(2)}/>${[128, 143, 158].map((x, i) => `<circle cx="${x}" cy="${y0 - 30}" r="5" fill="${['#E01A3C', '#F7F2E6', '#F0506C'][i]}" ${S(1.5)}/>`).join('')}
    <path d="M2 ${y0 + 4}V${y0 - 60}H14V${y0 - 46}H26V${y0 - 32}H38V${y0 - 18}H50V${y0 + 4}Z" fill="none"/><path d="M0 ${y0 - 50}H13V${y0 - 36}H26V${y0 - 22}H39V${y0 - 8}H52V${y0 + 4}" fill="none" ${S(9)}/><path d="M0 ${y0 - 50}H13V${y0 - 36}H26V${y0 - 22}H39V${y0 - 8}H52V${y0 + 4}" fill="none" stroke="#D9A35A" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M1 ${y0 - 40}V${y0 + 3}H46V${y0 - 1}H33V${y0 - 15}H20V${y0 - 29}H8V${y0 - 40}Z" fill="#4A3426" opacity=".75"/>${put('stairsUnder')}<path d="M2 ${y0 - 46}V${y0 + 4}" ${S(5)}/>
    ${tree(332, treeY - 2, 1)}${put('treeHouse')}${put('trees')}${tree(246, treeY, 0)}${put('treeUnder')}
    <g transform="translate(300 ${carY})"><ellipse cx="0" cy="8" rx="56" ry="7" fill="${INK}" opacity=".3"/>${o.at?.carUnder ? `<g transform="translate(0 9) scale(.62)">${o.at.carUnder}</g>` : ''}<path d="M-50-6V-22Q-50-28-43-29L-30-46Q-27-50-21-50H16Q22-50 26-46L38-30Q50-28 50-20V-6Z" fill="#E8792B" ${S()}/><path d="M-32-30L-22-43H-4V-30ZM2-43H15L27-30H2Z" fill="#CFEAF5" ${S(2)}/><path d="M-1-30V-8M8-24h7" ${S(2)}/><circle cx="-29" cy="-1" r="11" fill="#33291F" ${S()}/><circle cx="29" cy="-1" r="11" fill="#33291F" ${S()}/><circle cx="-29" cy="-1" r="4" fill="#D9D4C8"/><circle cx="29" cy="-1" r="4" fill="#D9D4C8"/><circle cx="46" cy="-20" r="3.500" fill="#FFE27A" ${S(1.5)}/></g>
    <path d="M92 ${tabY - 128}V${tabY - 98}" ${S(2)}/>${put('tableOver')}<path d="M74 ${tabY - 82}Q76 ${tabY - 98} 92 ${tabY - 98}Q108 ${tabY - 98} 110 ${tabY - 82}Z" fill="#F5B820" ${S()}/><circle cx="92" cy="${tabY - 80}" r="4.500" fill="#FFF7C8" ${S(1.6)}/><path d="M${-off} ${tabY - 128}Q92 ${tabY - 124} 178 ${tabY - 134}" fill="none" ${S(1.8)}/>
    <ellipse cx="92" cy="${tabY + 1}" rx="58" ry="7" fill="${INK}" opacity=".2"/><path d="M46 ${tabY - 44}V${tabY}M138 ${tabY - 44}V${tabY}" ${S(9)}/><path d="M46 ${tabY - 44}V${tabY}M138 ${tabY - 44}V${tabY}" stroke="#A8662E" stroke-width="4.500" stroke-linecap="round"/>${put('tableUnder')}
    <path d="M34 ${tabY - 54}H150V${tabY - 42}H34Z" fill="#fff" ${S()}/><path d="M34 ${tabY - 46}l9.700 9 9.700-9 9.700 9 9.700-9 9.700 9 9.700-9 9.700 9 9.700-9 9.700 9 9.700-9 9.700 9 9.300-9" fill="#fff" stroke="#1B5FB0" stroke-width="2.200" stroke-linejoin="round"/>
    ${o.at?.tableOn ?? `<g transform="translate(120 ${tabY - 55})"><path d="M-9 0Q-11-13 0-14Q11-13 9 0Z" fill="#E01A3C" ${S(2)}/><circle cy="-16" r="2.500" fill="#F5B820" ${S(1.4)}/></g><circle cx="62" cy="${tabY - 60}" r="6" fill="#F5B820" ${S(1.8)}/><circle cx="73" cy="${tabY - 60}" r="6" fill="#E01A3C" ${S(1.8)}/>`}
    ${o.bare ? '' : `${put('chairs')}${put('chairUnder')}${chair(190, chY)}${chair(284, chY, -1)}`}
  </svg>`.replace(/(\d*\.\d)00(?=\D)/g, '$1')
}
/** Кто сидит в месте: глаза из темноты, кот, курица, голубь, ёж. */
export const CRITTER = {
  eyes: `<g class="yd-eyes"><ellipse cx="0" cy="-15" rx="17" ry="14" fill="#1E1712" opacity=".82"/><ellipse cx="-6.500" cy="-16" rx="4.600" ry="5.600" fill="#FFF7C8"/><ellipse cx="6.500" cy="-16" rx="4.600" ry="5.600" fill="#FFF7C8"/><circle class="yd-pup" cx="-5.500" cy="-15.500" r="2.300" fill="${INK}"/><circle class="yd-pup" cx="7.500" cy="-15.500" r="2.300" fill="${INK}"/></g>`,
  cat: `<g class="yd-hop">${kitty(0, 0, 1.15)}</g>`,
  hen: `<g class="yd-hop"><path d="M-16-14Q-26-30-12-26Q0-30 6-30Q8-42 16-40Q24-38 20-26Q22-2 2-2Q-14-2-16-14Z" fill="#fff" ${S(2.2)}/><path d="M12-41q0-6 4-4 2-5 5 0 4 0 1 5" fill="#E01A3C" ${S(1.6)}/><path d="M21-33l8 2-8 4z" fill="#F5B820" ${S(1.6)}/><circle cx="16" cy="-33" r="1.900" fill="${INK}"/><path d="M-6-16q8 8 14-2" fill="none" ${S(1.8)}/><path d="M-2-2v5M5-2v5" ${S(2.2)}/></g>`,
  pigeon: `<g class="yd-hop"><path d="M-22-8Q-10-10-6-20Q-2-34 10-32Q20-30 16-18Q12-2-4-3Z" fill="#8FA3BC" ${S(2.2)}/><path d="M17-26l8 2-8 3z" fill="#E8792B" ${S(1.5)}/><circle cx="11" cy="-26" r="1.900" fill="${INK}"/><path d="M-10-10Q0-8 4-18" fill="none" ${S(1.8)}/><path d="M4-18q6 3 11 0" stroke="#5FAE8C" stroke-width="3.500"/></g>`,
  hedgehog: `<g class="yd-hop"><path d="M-20-2L-24-10-17-12-20-21-12-20-10-29-3-24 3-31 7-22 14-24 14-14Q24-10 26-4L20 0Z" fill="#7A5636" ${S(2.2)}/><path d="M8-16Q20-16 26-4L20 0H4Q2-12 8-16Z" fill="#F0D2AA" ${S(1.8)}/><circle cx="26" cy="-4" r="2.600" fill="${INK}"/><circle cx="14" cy="-9" r="1.900" fill="${INK}"/></g>`,
}
for (const k of Object.keys(CRITTER)) CRITTER[k] = CRITTER[k].replace(/(\d*\.\d)00(?=\D)/g, '$1')
