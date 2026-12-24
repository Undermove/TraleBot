// @ts-nocheck
// Комнаты ночного дома: кухня, коридор, кладовка — задник 300×190, рисуется один раз в растр (torchScene, cameraScene).
// Места улик (SPOTS) и чем притворяется кот (HIDE) — в тех же координатах.
import { FL, VH, VW } from './acts'
const INK = '#2A1F18'
const box = (g, x, y, w, h, c, r = 0, lw = 2.200) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); r ? g.roundRect?.(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); if (lw) g.stroke() }
const circ = (g, x, y, r, c, lw = 2) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (lw) g.stroke() }
export const SPOTS: Record<string, { win?: number[]; door?: number[]; free: number[][] }> = {
  kitchen: { win: [42, 74], free: [[112, 158], [168, 158], [226, 158], [138, 97], [186, 97], [262, 40]] },
  hall: { door: [252, 118], win: [42, 74], free: [[104, 158], [158, 158], [206, 158], [86, 96], [146, 98], [120, 44]] },
  pantry: { win: [42, 74], free: [[108, 158], [162, 158], [216, 158], [170, 92], [222, 92], [262, 92], [206, 44]] },
}
export const HIDE = { kitchen: [[272, 172, 'c_statue'], [92, 172, 'c_vase']], hall: [[182, 172, 'c_lamp'], [86, 172, 'c_vase']], pantry: [[268, 172, 'c_lamp'], [90, 172, 'c_statue']] }
function common(g, wall, dado) {
  g.fillStyle = wall; g.fillRect(0, -160, VW, VH + 160); g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 10; x < VW; x += 26) g.fillRect(x, -160, 9, 160 + FL - 34)
  g.fillStyle = dado; g.fillRect(0, FL - 36, VW, 24); g.strokeStyle = INK; g.lineWidth = 1.800; g.beginPath(); g.moveTo(0, FL - 36); g.lineTo(VW, FL - 36); g.stroke()
  g.fillStyle = '#C98B4A'; g.fillRect(0, FL - 12, VW, 60); g.beginPath(); g.moveTo(0, FL - 12); g.lineTo(VW, FL - 12); g.stroke(); g.strokeStyle = 'rgba(107,61,20,.5)'; g.lineWidth = 1.400
  for (let y = FL; y < FL + 40; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(VW, y); g.stroke() } for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(20 + i * 34, FL - 12 + (i % 2) * 12); g.lineTo(20 + i * 34, FL + (i % 2) * 12); g.stroke() }
}
function windowAt(g) { box(g, 14, 40, 56, 64, '#8A5424', 3); box(g, 19, 45, 46, 54, '#22306B', 0, 1.400); circ(g, 54, 58, 7, '#FFE48A', 0); g.fillStyle = '#fff'; for (const [x, y] of [[28, 54], [36, 70], [26, 84], [56, 82]]) g.fillRect(x, y, 2, 2); g.strokeStyle = '#8A5424'; g.lineWidth = 3.600; g.beginPath(); g.moveTo(42, 45); g.lineTo(42, 99); g.moveTo(19, 72); g.lineTo(65, 72); g.stroke(); box(g, 9, 102, 66, 7, '#D9A066', 2) }
export function paintRoom(g, room, o = {}) {
  if (room === 'kitchen') {
    common(g, '#F7DFA6', '#E9B95E'); windowAt(g)
    // стол, холодильник, полка с посудой, кастрюли
    box(g, 236, 60, 56, FL - 62, '#CFE3F5', 7); g.beginPath(); g.moveTo(236, 98); g.lineTo(292, 98); g.stroke(); box(g, 242, 78, 4, 14, '#8E9AA8', 2, 1.200); box(g, 242, 106, 4, 20, '#8E9AA8', 2, 1.200)
    box(g, 108, 28, 108, 6, '#A8692E'); for (const [x, c] of [[120, '#E01A3C'], [142, '#1B5FB0'], [164, '#F5B820'], [188, '#3E8E41']]) { box(g, x, 12, 15, 16, c, 3, 1.600); box(g, x + 3, 7, 9, 5, '#FFFDF6', 1, 1.200) }
    g.strokeStyle = INK; g.lineWidth = 2; for (const [x, r] of [[120, 9], [146, 12]]) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x, 44); g.stroke(); circ(g, x, 44 + r, r, '#D98A4A') }
    box(g, 104, 116, 116, 8, '#C4472C', 2); g.fillStyle = '#8A5424'; for (const x of [112, 206]) { g.fillRect(x, 124, 7, FL - 126); g.strokeRect(x, 124, 7, FL - 126) }
    g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 1.600; g.beginPath(); g.moveTo(104, 116); g.lineTo(220, 116); g.lineTo(220, 128); for (let i = 7; i >= 0; i--) g.quadraticCurveTo(111.500 + i * 14.500, 138, 104 + i * 14.500, 128); g.closePath(); g.fill(); g.stroke()
  } else if (room === 'hall') {
    common(g, '#BFD9F0', '#5E8FC4'); windowAt(g)
    box(g, 226, 56, 54, FL - 66, '#6B3D14', 3); box(g, 231, 61, 44, FL - 72, '#A8692E', 2); box(g, 237, 68, 32, 34, '#C98B4A', 2, 1.400); box(g, 237, 110, 32, 42, '#C98B4A', 2, 1.400); circ(g, 270, 112, 3.500, '#F5B820', 1.400)
    // вешалка, скамейка, картина
    box(g, 104, 60, 96, 8, '#A8692E', 3); for (const x of [116, 142, 166, 188]) { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 68); g.lineTo(x, 76); g.lineTo(x + 5, 76); g.stroke() }
    g.fillStyle = '#3E8E41'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(180, 74); g.lineTo(196, 74); g.lineTo(204, 122); g.lineTo(172, 122); g.closePath(); g.fill(); g.stroke()
    box(g, 74, 116, 90, 8, '#D9A066', 2); g.fillStyle = '#A8692E'; for (const x of [80, 150]) { g.fillRect(x, 124, 7, FL - 126); g.strokeRect(x, 124, 7, FL - 126) }
  } else {
    common(g, '#D9CDEB', '#9C86C9'); windowAt(g)
    // полки с банками, сундук, бочка
    for (const y of [112, 62]) box(g, 146, y, 140, 6, '#A8692E')
    const jar = (x, y, c, h = 22) => { box(g, x, y - h, 17, h, c, 4, 1.600); box(g, x + 2, y - h - 5, 13, 5, '#F5B820', 1, 1.200) }
    jar(150, 62, '#C4472C'); jar(172, 62, '#7CCB7F', 26); jar(232, 62, '#F28A1E'); jar(254, 62, '#B0102C', 26); jar(196, 112, '#7CCB7F', 18); jar(242, 112, '#C4472C', 18)
    g.strokeStyle = '#6B3D14'; g.lineWidth = 3; g.beginPath(); g.moveTo(148, 4); g.lineTo(286, 4); g.stroke(); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#fff' : '#E01A3C'; g.strokeStyle = INK; g.lineWidth = 1.300; g.beginPath(); g.ellipse(156 + i * 20, 14, 5, 9, 0, 0, 7); g.fill(); g.stroke() }
    box(g, 84, 130, 48, 32, '#8A5424', 4); g.fillStyle = '#F5B820'; g.fillRect(84, 143, 48, 4); circ(g, 108, 146, 4, '#F5B820', 1.400)
  }
  // лампа под потолком: видна там, где сцена высокая
  { const x = room === 'pantry' ? 112 : 226; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x, -160); g.lineTo(x, -34); g.stroke(); circ(g, x, -14, 7, '#FFF6D2', 1.6); g.fillStyle = room === 'hall' ? '#E01A3C' : room === 'kitchen' ? '#1B5FB0' : '#3E8E41'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 8, -36); g.lineTo(x + 8, -36); g.lineTo(x + 25, -14); g.quadraticCurveTo(x, -7, x - 25, -14); g.closePath(); g.fill(); g.stroke() }
  if (o.garland) { g.strokeStyle = INK; g.lineWidth = 1.500; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(VW / 2, 30, VW, 0); g.stroke(); const C = ['#E01A3C', '#F5B820', '#1B5FB0', '#3E8E41']; for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9; g.fillStyle = C[i % 4]; g.beginPath(); const x = t * VW, y = 60 * t * (1 - t) + 2; g.moveTo(x - 8, y); g.lineTo(x + 8, y); g.lineTo(x, y + 14); g.closePath(); g.fill(); g.lineWidth = 1; g.stroke() } }
}
