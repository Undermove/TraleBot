// @ts-nocheck
// Основа объёмных сцен уроков: камера, пружина, случайность с зерном, оттенки, внеэкранные холсты, порядок по глубине
// (всё — из диорамы такси, city/diorama.ts) и общий цикл сцены createScene: один холст, неподвижное рисуется один раз
// в слой, кадр идёт только пока что-то движется («грязный флаг»), devicePixelRatio не больше 2, замер кадра для тестов
// в window.__sceneStats. Правила сцен — раздел 2 плана A2.
import { B, HW, SW, camera, mulberry, spring, shade, newCanvas, frameOf, sortDepth } from '../../city/diorama'
import type { Scene, SceneOpts, SceneSize, SceneStats } from './types'

export { B, HW, SW, camera, mulberry, spring, shade, newCanvas, frameOf, sortDepth }
export type * from './types'

const A = Math.SQRT1_2
/** Камера для своей сцены (комната, кухня, дом): мир w×d (и up в высоту) целиком влезает в W×H.
 *  sin — наклон: 0.58 изометрия, 0.78 почти сверху; у комнат берут поменьше (0.5), чтобы были видны стены. */
export function isoCamera(W, H, { w, d, up = 0, sin = 0.58, pad = 6 }) {
  const cos = Math.sqrt(1 - sin * sin)
  const s = Math.min((W - 2 * pad) / ((w + d) * A), (H - 2 * pad) / ((w + d) * A * sin + up * cos))
  const ox = W / 2 + (d - w) * A * s / 2, oy = (H - ((w + d) * A * sin + up * cos) * s) / 2 + up * cos * s
  const P = (x, y, z = 0) => [ox + (x - y) * A * s, oy + ((x + y) * A * sin - z * cos) * s]
  const inv = (X, Y) => { const u = (X - ox) / (A * s), v = (Y - oy) / (A * sin * s); return [(u + v) / 2, (v - u) / 2] }
  return { W, H, s, ox, oy, P, inv, SIN: sin, COS: cos }
}

/** Тесты ускоряют сцены втрое вместе с таймерами набора (window.__fast). */
export const sceneSpeed = () => (typeof window !== 'undefined' && window.__fast ? 3 : 1)

// Замер кадра: последние 240 кадров всех сцен страницы
function stats(): SceneStats {
  if (typeof window === 'undefined') return null
  // другая сцена (маршрутка «Выходных», дом, кабинет) кладёт сюда свой замер без push — тогда заводим свой
  if (typeof window.__sceneStats?.push !== 'function') {
    const ms = []
    const st = {
      frames: 0, avg: 0, p95: 0,
      push(v) { ms.push(v); if (ms.length > 240) ms.shift(); st.frames++; const a = [...ms].sort((x, y) => x - y); st.avg = ms.reduce((x, y) => x + y, 0) / ms.length; st.p95 = a[Math.min(a.length - 1, Math.floor(a.length * 0.95))] },
      reset() { ms.length = 0; st.frames = 0; st.avg = 0; st.p95 = 0 },
    }
    window.__sceneStats = st
  }
  return window.__sceneStats
}

/** Сцена на одном холсте. host — блок с размерами (position: relative); поверх холста клади невидимые кнопки. */
export function createScene(host: HTMLElement, o: SceneOpts): Scene {
  const cv = document.createElement('canvas'); cv.className = 'lk-scene' + (o.className ? ' ' + o.className : ''); cv.setAttribute('aria-hidden', 'true')
  host.prepend(cv)
  const g = cv.getContext('2d')
  const size: SceneSize = { W: 0, H: 0, dpr: 1 }
  const overlays = []
  let layer = null, raf = 0, last = 0, time = 0, alive = true, dirty = false
  const st = stats()

  function layout() {
    const w = Math.round(host.clientWidth), h = Math.round(host.clientHeight)
    if (!w || !h || (w === size.W && h === size.H)) return false
    size.W = w; size.H = h; size.dpr = Math.min(o.dprMax ?? 2, window.devicePixelRatio || 1)
    cv.width = Math.round(w * size.dpr); cv.height = Math.round(h * size.dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'
    o.layout?.(size)
    repaint()
    return true
  }
  // неподвижное — один раз во внеэкранный слой
  function repaint() {
    if (!size.W) return
    if (o.paint) {
      layer = newCanvas(size.W * size.dpr, size.H * size.dpr)
      const lg = layer.getContext('2d')
      if (lg) { lg.setTransform(size.dpr, 0, 0, size.dpr, 0, 0); o.paint(lg, size) }
    }
    touch()
  }
  function draw(dt) {
    if (!g || !size.W) return false
    const t0 = performance.now()
    time += dt
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height)
    if (layer) g.drawImage(layer, 0, 0)
    g.setTransform(size.dpr, 0, 0, size.dpr, 0, 0)
    let moving = o.frame?.(g, dt, time, size) === true
    for (const f of overlays) moving = f(g, dt, time, size) === true || moving
    st?.push(performance.now() - t0)
    return moving
  }
  const tick = t => {
    raf = 0
    if (!alive) return
    if (!cv.isConnected) { if (time > 0.5) { destroy(); return } }
    const dt = last ? Math.min((t - last) / 1000, 1 / 20) : 1 / 60; last = t
    dirty = false
    const moving = draw(dt * sceneSpeed())
    if (moving || dirty) raf = requestAnimationFrame(tick); else last = 0
  }
  /** Что-то изменилось — нужен кадр. Пока ничего не движется, цикл стоит. */
  function touch() {
    if (!alive) return
    dirty = true
    if (o.reduced) { draw(0); dirty = false; return }
    if (!raf) raf = requestAnimationFrame(tick)
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => layout()) : null
  ro?.observe(host)
  function destroy() { if (!alive) return; alive = false; cancelAnimationFrame(raf); ro?.disconnect(); o.destroy?.() }
  layout()
  return { el: host, canvas: cv, size, overlays, touch, repaint, layout, destroy, time: () => time, reduced: !!o.reduced }
}
