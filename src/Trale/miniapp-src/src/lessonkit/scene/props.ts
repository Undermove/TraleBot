// @ts-nocheck
// Рисовалки для сцен. Объёмные вещи диорамы такси (дом-коробка, дерево, фонарь, зонт, прилавок, фонтан) —
// paintX(g, cam, …) рисуют в мир через камеру. Спрайты карты курса (coursemap/engine/art.js) — готовые
// внеэкранные холсты { img, w, h, ax, ay }: дом в 3/4, дерево, холм, хребет, достопримечательности, свечение.
export { paintBox, paintTree, paintLamp, paintUmb, paintStall, paintFountain, iconImage } from '../../city/diorama'
export { sprite, mirror, house, tree, lamp, umbrella, hill, ridge, landmarks, glow, CLAY, SPR } from '../../coursemap/engine/art.js'

/** Положить спрайт карты на холст сцены: (x, y) — его опорная точка (низ посередине), k — масштаб. */
export function drawSprite(g, sp, x, y, k = 1, alpha = 1) {
  if (!sp?.img) return
  const prev = g.globalAlpha
  g.globalAlpha = prev * alpha
  g.drawImage(sp.img, x - sp.ax * k, y - sp.ay * k, sp.w * k, sp.h * k)
  g.globalAlpha = prev
}
