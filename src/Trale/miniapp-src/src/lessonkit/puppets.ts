// @ts-nocheck
// Куклы для мультиков и сцен: Бомбора целиком и кот — те же, что в «Моём дне» (myday/puppets.ts).
// Маленький изометрический Бомбора для объёмных сцен (спрайт: 4 направления × 2 кадра шага) — isoBombora.
import type { IsoBombora } from './scene/types'
export { bomboraBody, bomboraHead, bomboraRig, catBody } from '../myday/puppets'

const INK = '#2A1F18', FUR = '#E6AE78', FUR_DARK = '#C98B4A', CREAM = '#FDF6EA', CORAL = '#E01A3C'
const W = 30, H = 44, SCALE = 3 // спрайт рисуется втрое крупнее и уменьшается при отрисовке — чёткий при dpr 2

// Один кадр: вид спереди (лицо) или со спины (хвост), смотрит вправо; влево — зеркало. Ноги — два положения шага.
function paint(c, back, step) {
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK
  const E = (x, y, rx, ry, fill, lw = 1.6) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.stroke() } }
  // тень
  c.globalAlpha = 0.22; E(15, 42, 9, 2.6, '#0E2850', 0); c.globalAlpha = 1
  // ноги: одна впереди, другая сзади
  const d = step ? 2.4 : -2.4
  c.lineWidth = 5.6; c.strokeStyle = INK
  c.beginPath(); c.moveTo(11.5, 31); c.lineTo(11.5 + d, 40.5); c.moveTo(18.5, 31); c.lineTo(18.5 - d, 40.5); c.stroke()
  c.lineWidth = 3; c.strokeStyle = FUR
  c.beginPath(); c.moveTo(11.5, 31); c.lineTo(11.5 + d, 40.5); c.moveTo(18.5, 31); c.lineTo(18.5 - d, 40.5); c.stroke()
  c.strokeStyle = INK
  // хвост — виден со спины
  if (back) { c.lineWidth = 4.6; c.beginPath(); c.moveTo(20, 31); c.quadraticCurveTo(27, 31, 26.5, 24); c.stroke(); c.lineWidth = 2; c.strokeStyle = FUR; c.stroke(); c.strokeStyle = INK }
  // туловище: плечи шириной с шарф, к бёдрам уже
  c.beginPath(); c.moveTo(8.5, 22); c.quadraticCurveTo(9, 30, 11, 34); c.quadraticCurveTo(15, 36, 19, 34); c.quadraticCurveTo(21, 30, 21.5, 22); c.closePath()
  c.fillStyle = FUR; c.fill(); c.lineWidth = 1.6; c.stroke()
  // руки качаются в противоход ногам
  c.lineWidth = 4.6; c.beginPath(); c.moveTo(9, 24); c.lineTo(7.5 - d * 0.5, 31); c.moveTo(21, 24); c.lineTo(22.5 + d * 0.5, 31); c.stroke()
  c.lineWidth = 2.2; c.strokeStyle = FUR; c.beginPath(); c.moveTo(9, 24); c.lineTo(7.5 - d * 0.5, 31); c.moveTo(21, 24); c.lineTo(22.5 + d * 0.5, 31); c.stroke(); c.strokeStyle = INK
  // уши и голова
  E(7.5, 7.5, 3.4, 3.4, back ? FUR : FUR_DARK); E(22.5, 7.5, 3.4, 3.4, back ? FUR : FUR_DARK)
  E(15, 13.5, 10.5, 9.5, FUR)
  if (!back) {
    // мордочка смотрит чуть вправо
    E(16.5, 16.5, 5.2, 4, CREAM, 0)
    c.fillStyle = INK; c.beginPath(); c.arc(12.6, 12.6, 1.25, 0, 7); c.arc(19.6, 12.6, 1.25, 0, 7); c.fill()
    c.beginPath(); c.ellipse(16.5, 15.4, 1.5, 1.05, 0, 0, 7); c.fill()
    c.lineWidth = 1; c.beginPath(); c.arc(16.5, 16.6, 1.9, 0.25, Math.PI - 0.25); c.stroke()
  }
  // шарф лентой на шее, узелок — на груди (спереди) или концы на спине
  c.beginPath(); c.moveTo(7.6, 20.4); c.quadraticCurveTo(15, 25.4, 22.4, 20.4); c.lineTo(22.8, 23.4); c.quadraticCurveTo(15, 28.6, 7.2, 23.4); c.closePath()
  c.fillStyle = CORAL; c.fill(); c.lineWidth = 1.4; c.stroke()
  c.beginPath(); if (back) { c.moveTo(13, 25.4); c.lineTo(12, 31); c.lineTo(15, 30.4); c.lineTo(15.6, 26) } else { c.moveTo(11, 24.8); c.lineTo(9.6, 30); c.lineTo(12.8, 29.6); c.lineTo(13.4, 25.6) }
  c.closePath(); c.fill(); c.stroke()
}

let made = null
/** Маленький Бомбора для изометрических сцен. Спрайты рисуются один раз и общие на всё приложение. */
export function isoBombora(): IsoBombora {
  if (!made) {
    const one = (back, step, flip) => {
      const cv = document.createElement('canvas'); cv.width = W * SCALE; cv.height = H * SCALE
      const c = cv.getContext('2d')
      if (c) { c.scale(SCALE, SCALE); if (flip) { c.translate(W, 0); c.scale(-1, 1) } paint(c, back, step) }
      return cv
    }
    // 0 — к зрителю вправо, 1 — к зрителю влево, 2 — от зрителя влево, 3 — от зрителя вправо
    const frames = [[false, false], [false, true], [true, true], [true, false]].map(([back, flip]) => [one(back, 0, flip), one(back, 1, flip)])
    made = {
      w: W, h: H,
      frame: (dir, step) => frames[((dir % 4) + 4) % 4][step ? 1 : 0],
      draw(g, X, Y, dir, step, k = 1) { g.drawImage(made.frame(dir, step), X - (W / 2) * k, Y - (H - 3) * k, W * k, H * k) },
    }
  }
  return made
}
/** Куда смотрит идущий по миру сцены: шаг (dx, dy) в мире → номер направления спрайта. */
export const isoDir = (dx: number, dy: number) => (Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 0 : 2) : dy >= 0 ? 1 : 3)
