// «Голосовое как в Telegram» (план B1, раздел 4.1): сначала «записывает голосовое…», потом пузырь с кнопкой ▶/❚❚,
// волной из самой записи (48 столбиков RMS), длительностью «0:42» и скоростью 1× / 0,8×. Волну можно мотать пальцем.
// Значки — SVG, без эмодзи. Нужна механике storyListen (ступень 5) и экзамену («Слушаю»).
import { fakePeaks, isPlaying, peaksOf, play, playTime, stopPlay } from './player'

export const ICON_PLAY = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5l12 7-12 7z" fill="currentColor"/></svg>`
export const ICON_PAUSE = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor"/></svg>`

export interface VoiceOpts {
  url: string
  /** Длина записи, мс (из тайминга): пока волна не посчитана и если звука нет. */
  dur: number
  /** Кто прислал: имя и кружок (SVG или буква). */
  who: string
  ava: string
  /** Сколько раз можно включить (план: до трёх). 0 — без предела. */
  plays?: number
  /** «Записывает голосовое…» перед пузырём, мс. 0 — сразу пузырь. */
  typing?: number
  onTime?: (ms: number) => void
  onEnd?: (heard: boolean) => void
  /** Кнопку ▶ надо нажать (автоигрок): ставит data-go, пока голосовое не дослушано. */
  go?: boolean
  later: (fn: () => void, ms: number) => void
  tick?: () => void
}
export interface VoiceApi { el: HTMLElement; play(from?: number, to?: number): Promise<void>; stop(): void; heard(): boolean; left(): number; setGo(on: boolean): void }

const fmt = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }

export function voiceMsg(host: HTMLElement, o: VoiceOpts): VoiceApi {
  const N = 48
  const root = document.createElement('div')
  root.className = 'lk-vm-wrap'
  root.innerHTML = `<div class="lk-vm-typing"><span class="lk-vm-ava">${o.ava}</span><span>${o.who} записывает голосовое</span><b><i></i><i></i><i></i></b></div>
    <div class="lk-vm-msg" hidden><span class="lk-vm-ava big">${o.ava}</span>
      <div class="lk-vm"><div class="lk-vm-who">${o.who}</div>
        <div class="lk-vm-row"><button type="button" class="lk-vm-play" aria-label="Слушать">${ICON_PLAY}</button>
          <div class="lk-vm-wave" role="slider" aria-label="Перемотка" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">${Array.from({ length: N }, () => '<i></i>').join('')}</div></div>
        <div class="lk-vm-meta"><span class="lk-vm-t">${fmt(o.dur)}</span><span class="lk-vm-left"></span><button type="button" class="lk-vm-rate">1×</button></div></div></div>`
  host.append(root)
  const typingEl = root.querySelector<HTMLElement>('.lk-vm-typing')!, msg = root.querySelector<HTMLElement>('.lk-vm-msg')!
  const btn = root.querySelector<HTMLButtonElement>('.lk-vm-play')!, wave = root.querySelector<HTMLElement>('.lk-vm-wave')!
  const bars = [...wave.children] as HTMLElement[], tEl = root.querySelector<HTMLElement>('.lk-vm-t')!
  const rateBtn = root.querySelector<HTMLButtonElement>('.lk-vm-rate')!, leftEl = root.querySelector<HTMLElement>('.lk-vm-left')!
  let dur = o.dur, rate = 1, plays = 0, heard = false, pos = 0, wantGo = !!o.go
  const limit = o.plays ?? 0
  const drawPeaks = (p: number[]) => bars.forEach((b, i) => { b.style.height = `${Math.round(p[i] * 100)}%` })
  drawPeaks(fakePeaks(N))
  void peaksOf(o.url, N).then((r) => { if (r) { drawPeaks(r.peaks); if (!o.dur) dur = r.dur } })
  const draw = (ms: number, on: boolean) => {
    const pr = Math.min(1, ms / Math.max(1, dur))
    bars.forEach((b, i) => { const x = (i + 0.5) / N; b.classList.toggle('lit', x <= pr); b.classList.toggle('hot', on && Math.abs(x - pr) < 0.04) })
    tEl.textContent = fmt(on ? ms : dur)
    wave.setAttribute('aria-valuenow', String(Math.round(pr * 100)))
  }
  const showLeft = () => { leftEl.textContent = limit ? (limit - plays > 0 ? `ещё ${limit - plays}` : 'больше нельзя') : '' }
  const setBtn = (on: boolean) => { btn.innerHTML = on ? ICON_PAUSE : ICON_PLAY; btn.setAttribute('aria-label', on ? 'Пауза' : 'Слушать'); root.classList.toggle('on', on) }
  const syncGo = () => { if (wantGo && !heard && !isPlaying(o.url) && (!limit || plays < limit)) btn.dataset.go = '1'; else delete btn.dataset.go }
  const start = async (from = 0, to?: number, count = true) => {
    if (count) { if (limit && plays >= limit) return; plays++; showLeft() }
    setBtn(true); syncGo()
    let reached = 0
    await play(o.url, { from, to, rate, dur, onTick: (ms) => { pos = ms; reached = Math.max(reached, ms); draw(ms, true); o.onTime?.(ms) } })
    setBtn(false)
    // дослушал до конца (или почти) — голосовое «услышано»
    const full = !to && reached >= dur - 400
    if (full) { heard = true; pos = 0 }
    draw(full ? 0 : pos, false); syncGo()
    o.onEnd?.(full)
  }
  btn.onclick = () => { o.tick?.(); if (isPlaying(o.url)) { stopPlay(); return } void start(pos > 0 && pos < dur - 300 ? pos : 0) }
  rateBtn.onclick = () => { o.tick?.(); rate = rate === 1 ? 0.8 : 1; rateBtn.textContent = rate === 1 ? '1×' : '0,8×'; if (isPlaying(o.url)) { const t = playTime(); void start(t, undefined, false) } }
  // перемотка пальцем по волне: ведёшь — время следует за пальцем; отпустил — играет с этого места
  let drag = false
  const at = (e: PointerEvent) => { const r = wave.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * dur }
  wave.addEventListener('pointerdown', (e) => { drag = true; try { wave.setPointerCapture(e.pointerId) } catch { /* */ } pos = at(e); draw(pos, true); if (isPlaying(o.url)) stopPlay() })
  wave.addEventListener('pointermove', (e) => { if (!drag) return; pos = at(e); draw(pos, true); o.onTime?.(pos) })
  // перемотка — не новое включение: счёт «ещё 2» не тратится
  const up = () => { if (!drag) return; drag = false; o.tick?.(); if (plays > 0 || heard) void start(pos, undefined, false) }
  wave.addEventListener('pointerup', up); wave.addEventListener('pointercancel', up)
  showLeft()
  const arrive = () => { typingEl.hidden = true; msg.hidden = false; msg.classList.add('in'); syncGo() }
  if (o.typing) o.later(arrive, o.typing); else arrive()
  return {
    el: root,
    play: (from = 0, to?: number) => start(from, to, false),
    stop: () => stopPlay(),
    heard: () => heard,
    left: () => (limit ? Math.max(0, limit - plays) : Infinity),
    setGo: (on) => { wantGo = on; syncGo() },
  }
}
