// Плеер длинной записи для «Историй на слух» и голосовых (план B1, раздел 4.1): одна запись — вся история,
// играем её целиком или кусок (реплику, кадр) с нужной скоростью и знаем, на какой миллисекунде сейчас.
// Один общий <audio> (iOS даёт звук элементу после первого касания, как в макете). Если звука нет — выключен звук
// в мини-аппе, браузер не дал играть, файла нет или идёт тест (window.__fast) — время идёт «на часах»: история всё
// равно проходит, караоке подсвечивается, кадры листаются. Доигравшая запись отпускает файл (плеер iOS уходит с экрана).
import { isMuted, registerAudioContext, releaseAudio } from '../alphabet/games/fx'

export interface PlayOpts {
  /** С какой миллисекунды и до какой (по умолчанию — вся запись). */
  from?: number
  to?: number
  rate?: number
  /** Длина записи, если её знает тайминг: нужна «часам» без звука. */
  dur?: number
  onTick?: (ms: number) => void
  onEnd?: () => void
}

const fast = () => typeof window !== 'undefined' && (window as any).__fast
let shared: HTMLAudioElement | null = null
const el = () => {
  if (!shared) { shared = new Audio(); shared.preload = 'auto'; shared.setAttribute('playsinline', '') }
  return shared
}

let run = 0
let cur: { url: string; t0: number; from: number; rate: number; real: boolean; to: number } | null = null
let raf = 0
let stopFn: (() => void) | null = null

/** Сейчас играет запись url (или любая — без параметра). */
export const isPlaying = (url?: string) => !!cur && (!url || cur.url === url)

/** Где сейчас запись, мс (без звука — по часам). */
export function playTime(): number {
  if (!cur) return 0
  if (cur.real) return (el().currentTime ?? 0) * 1000
  return cur.from + (performance.now() - cur.t0) * cur.rate
}

/** Остановить. Обещание play() при этом выполняется (onEnd зовётся). */
export function stopPlay() { stopFn?.() }

/** Сыграть запись url (кусок from–to). Обещание выполняется, когда кусок доиграл или его остановили. */
export function play(url: string, o: PlayOpts = {}): Promise<void> {
  stopPlay()
  const my = ++run
  const from = Math.max(0, o.from ?? 0), rate = o.rate ?? 1
  try { const said = (window as any).__lkSaid; if (said) said.push(url) } catch { /* нет окна */ }
  return new Promise<void>((resolve) => {
    const a = el()
    // без звука и в тестах — «часы»; в тестах время идёт вчетверо быстрее
    const silent = isMuted() || !!fast()
    cur = { url, t0: performance.now(), from, rate: silent && fast() ? rate * 4 : rate, real: false, to: o.to ?? o.dur ?? Infinity }
    let over = false, ticking = false
    const end = () => {
      if (over) return
      over = true; cancelAnimationFrame(raf)
      if (cur?.real) { try { a.pause() } catch { /* уже */ } }
      if (my === run) { cur = null; stopFn = null }
      o.onEnd?.(); resolve()
    }
    stopFn = end
    const tick = () => {
      ticking = true
      if (over || my !== run) return
      const t = playTime()
      o.onTick?.(t)
      // «ended» приходит не всегда (склеенная запись может замереть на последней доле секунды) — конец ловим и по времени
      const lim = Math.min(cur!.to, cur!.real && a.duration ? a.duration * 1000 - 60 : Infinity)
      if (t >= lim || (!cur!.real && t >= (o.dur ?? Infinity))) { end(); return }
      raf = requestAnimationFrame(tick)
    }
    const goSilent = () => {
      if (over || my !== run) return
      cur = { ...cur!, t0: performance.now(), real: false }
      if (!isFinite(cur.to) && !o.dur) { end(); return } // ни звука, ни длины — играть нечего
      if (!ticking) tick()
    }
    if (silent) { tick(); return }
    try {
      if (!a.src.endsWith(url)) a.src = url
      a.defaultPlaybackRate = rate; a.playbackRate = rate
      ;(a as any).preservesPitch = true
      const seek = () => { try { a.currentTime = from / 1000 } catch { /* ещё не загрузилась */ } }
      if (a.readyState >= 1) seek(); else a.addEventListener('loadedmetadata', seek, { once: true })
      a.onended = () => end()
      a.onerror = () => goSilent()
      a.play().then(() => { if (over || my !== run) return; cur = { ...cur!, real: true }; if (!ticking) tick() }).catch(goSilent)
      // если звук так и не пошёл (нет файла, сеть) — через секунду переходим на часы
      setTimeout(() => { if (!over && my === run && !cur?.real) goSilent() }, 1200)
    } catch { goSilent() }
  })
}

/** Отпустить файл: для iOS это конец воспроизведения. */
export function releasePlayer() { stopPlay(); if (shared) releaseAudio(shared) }

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') stopPlay() })
}

// ───────── волна голосового: 48 столбиков громкости (RMS) из самой записи ─────────
const peaksCache = new Map<string, Promise<{ peaks: number[]; dur: number } | null>>()
/** Столбики волны (0…1) и длина записи, мс. Нет файла или не декодируется — null (волна рисуется «по ритму»). */
export function peaksOf(url: string, n = 48): Promise<{ peaks: number[]; dur: number } | null> {
  const key = `${url}|${n}`
  if (!peaksCache.has(key)) {
    peaksCache.set(key, (async () => {
      try {
        const res = await fetch(url); if (!res.ok) return null
        const ab = await res.arrayBuffer()
        const C = (window as any).OfflineAudioContext || (window as any).webkitOfflineAudioContext
        if (!C) return null
        const ctx = new C(1, 1, 44100)
        const buf: AudioBuffer = await new Promise((ok, bad) => { const p = ctx.decodeAudioData(ab, ok, bad); if (p?.then) p.then(ok, bad) })
        const data = buf.getChannelData(0), step = Math.max(1, Math.floor(data.length / n))
        const rms = Array.from({ length: n }, (_, i) => {
          let s = 0; const a = i * step, b = Math.min(data.length, a + step)
          for (let j = a; j < b; j++) s += data[j] * data[j]
          return Math.sqrt(s / Math.max(1, b - a))
        })
        const max = Math.max(...rms, 1e-6)
        return { peaks: rms.map((v) => Math.max(0.08, v / max)), dur: buf.duration * 1000 }
      } catch { return null }
    })())
  }
  return peaksCache.get(key)!
}

/** Ровная «волна по ритму», пока настоящей нет (или если файла нет): та же, что в макете. */
export const fakePeaks = (n = 48) => Array.from({ length: n }, (_, i) => Math.min(1, 0.28 + Math.abs(Math.sin(i * 1.7) * 0.45 + Math.sin(i * 0.43) * 0.3)))

export { registerAudioContext }
