// Sound of the map, synthesised with WebAudio (no files). The context is created only after the first gesture;
// where there is no audio (headless, old webviews) every call is a silent no-op.
export function createSound() {
  let ctx = null, master = null, hum = null, on = true, dead = false;
  const ensure = () => {
    if (ctx || dead) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { dead = true; return null; }
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = on ? 0.6 : 0; master.connect(ctx.destination);
      // the vehicle: brown-ish noise through a low-pass, its gain follows the speed
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let v = 0; for (let i = 0; i < len; i++) { v = (v + (Math.random() * 2 - 1) * 0.06) * 0.985; d[i] = v * 3; }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220;
      hum = ctx.createGain(); hum.gain.value = 0;
      src.connect(lp); lp.connect(hum); hum.connect(master); src.start();
    } catch (e) { ctx = null; dead = true; }
    return ctx;
  };
  const tone = (freq, { at = 0, vol = 0.1, dur = 1.1, type = 'sine', bend = 0 } = {}) => {
    if (!on || !ensure()) return;
    try {
      const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t); if (bend) o.frequency.exponentialRampToValueAtTime(freq * bend, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { /* silent */ }
  };
  // a small bell: the note and two inharmonic partials
  const bell = (freq, o = {}) => { const v = o.vol ?? 0.09; tone(freq, { ...o, vol: v }); tone(freq * 2.76, { ...o, vol: v * 0.3, dur: (o.dur ?? 1.1) * 0.5 }); tone(freq * 5.4, { ...o, vol: v * 0.12, dur: (o.dur ?? 1.1) * 0.25 }); };
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568, 1760];
  return {
    unlock() { if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {}); },
    get on() { return on; },
    setOn(v) { on = !!v; if (master) master.gain.value = on ? 0.6 : 0; },
    tone, bell,
    note(i, o = {}) { bell(PENTA[((i % PENTA.length) + PENTA.length) % PENTA.length], o); },
    // soft bells for something that blooms: n notes going up
    chime(n = 3, base = 0, gap = 0.09) { for (let i = 0; i < n; i++) bell(PENTA[(base + i * 2) % PENTA.length], { at: i * gap, vol: 0.06, dur: 0.9 }); },
    chord(at = 0) { [261.63, 329.63, 392, 523.25, 659.25].forEach((f, i) => bell(f, { at: at + i * 0.045, vol: 0.085, dur: 2.6 })); },
    peal(at = 0) { [7, 5, 6, 3, 4, 2, 5, 7, 9].forEach((k, i) => bell(PENTA[k], { at: at + i * 0.13, vol: 0.07, dur: 1.3 })); },
    pop() { tone(320, { vol: 0.09, dur: 0.16, bend: 2.4, type: 'triangle' }); },
    tick() { tone(140, { vol: 0.035, dur: 0.05, type: 'square' }); },
    horn() { tone(196, { vol: 0.06, dur: 0.5, type: 'sawtooth' }); tone(246.9, { vol: 0.05, dur: 0.5, type: 'sawtooth' }); },
    whoosh() { tone(180, { vol: 0.05, dur: 0.5, bend: 3, type: 'triangle' }); },
    // 0..1: how fast the vehicle goes; very quiet
    destroy() { dead = true; on = false; try { if (ctx) ctx.close(); } catch (e) { /* ignore */ } ctx = null; master = null; hum = null; },
    hum(k) { if (hum && ctx) { try { hum.gain.setTargetAtTime(on ? Math.min(1, k) * 0.05 : 0, ctx.currentTime, 0.12); } catch (e) { /* silent */ } } },
  };
}
