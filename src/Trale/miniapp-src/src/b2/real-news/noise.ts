// Шум эфира: розоватый шум WebAudio, чья громкость зависит от того, насколько далеко стрелка от станции.
// Файлов нет; при выключенном звуке, в тестах и без WebAudio просто молчит.
import { isMuted, registerAudioContext } from '../../alphabet/games/fx'

export interface Noise { level(k: number): void; stop(): void }
let ctx: AudioContext | null = null
export function createNoise(): Noise {
  const silent: Noise = { level: () => {}, stop: () => {} }
  try {
    if (isMuted() || (window as unknown as { __fast?: boolean }).__fast) return silent
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!C) return silent
    if (!ctx) { ctx = new C(); registerAudioContext(ctx) }
    const a = ctx
    const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = last * 0.86 + w * 0.14; d[i] = last * 2.4 * (Math.random() < 0.0006 ? 3 : 1) }
    const src = a.createBufferSource(), band = a.createBiquadFilter(), g = a.createGain()
    src.buffer = buf; src.loop = true; band.type = 'bandpass'; band.frequency.value = 1800; band.Q.value = 0.5; g.gain.value = 0
    src.connect(band).connect(g).connect(a.destination); src.start()
    const wake = () => { if (a.state === 'suspended') void a.resume().catch(() => {}) }
    window.addEventListener('pointerdown', wake)
    return {
      level(k) { g.gain.setTargetAtTime(isMuted() ? 0 : Math.max(0, Math.min(1, k)) * 0.05, a.currentTime, 0.05); band.frequency.setTargetAtTime(900 + k * 1800, a.currentTime, 0.08) },
      stop() { window.removeEventListener('pointerdown', wake); try { src.stop(); g.disconnect() } catch { /* уже остановлен */ } },
    }
  } catch { return silent }
}
