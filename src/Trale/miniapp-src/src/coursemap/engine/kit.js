// The lab's motion vocabulary: small pieces every concept reuses instead of re-inventing.
// Import from a concept:  import { spring, loop, sceneProgress, range, ease } from '../../_kit/kit.js';
// Nothing here touches the DOM at import time, so the math is unit-tested in node (tests/node/kit.test.mjs).

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
// Maps p in [a, b] to 0..1 (clamped): "this beat happens between 20% and 45% of the scene".
export const range = (p, a, b) => clamp((p - a) / (b - a));

export const ease = {
  linear: (t) => t,
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  outCubic: (t) => 1 - (1 - t) ** 3,
  // overshoots a little and settles: things that land with weight
  outBack: (t, s = 1.70158) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2,
  // drops and bounces on the floor
  outBounce: (t) => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  },
};

// A damped spring. s.target = x; call s.step(dt) every frame; read s.value.
// Low damping wobbles (jelly), high damping glides (heavy drawer).
export function spring(value = 0, { stiffness = 170, damping = 18, mass = 1 } = {}) {
  return {
    value, target: value, velocity: 0, stiffness, damping, mass,
    step(dt) {
      // fixed sub-steps keep a stiff spring stable when a frame is long
      const n = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / n;
      for (let i = 0; i < n; i++) {
        const a = (-this.stiffness * (this.value - this.target) - this.damping * this.velocity) / this.mass;
        this.velocity += a * h;
        this.value += this.velocity * h;
      }
      return this.value;
    },
    get resting() { return Math.abs(this.value - this.target) < 1e-3 && Math.abs(this.velocity) < 1e-3; },
  };
}

// Simple ballistics for things thrown off screen: position, velocity, gravity, spin.
export function body({ x = 0, y = 0, vx = 0, vy = 0, spin = 0, gravity = 2400 } = {}) {
  return {
    x, y, vx, vy, angle: 0, spin, gravity,
    step(dt) { this.vy += this.gravity * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.angle += this.spin * dt; return this; },
  };
}

// rAF loop with dt in seconds, clamped so a background tab doesn't explode the springs.
export function loop(fn, raf = globalThis.requestAnimationFrame) {
  let last = 0, on = true;
  const tick = (t) => {
    if (!on) return;
    const dt = last ? Math.min((t - last) / 1000, 1 / 20) : 1 / 60;
    last = t;
    fn(dt, t);
    raf(tick);
  };
  raf(tick);
  return () => { on = false; };
}

// Progress 0..1 of a pinned scene: a tall section whose child is position: sticky.
// 0 when the section's top reaches the scroller's top, 1 when its bottom reaches the scroller's bottom.
export function sceneProgress(top, height, viewport) {
  return clamp(-top / Math.max(1, height - viewport));
}
export function progressOf(section, scroller) {
  const r = section.getBoundingClientRect();
  const s = scroller && scroller.getBoundingClientRect ? scroller.getBoundingClientRect() : { top: 0, height: innerHeight };
  return sceneProgress(r.top - s.top, r.height, s.height);
}

export const reducedMotion = (w = globalThis) => !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);

// Pointer tilt: rotateX/Y from the pointer's place over the element, -1..1 on each axis.
export function tiltOf(px, py, rect, max = 14) {
  const nx = clamp(((px - rect.left) / rect.width) * 2 - 1, -1, 1);
  const ny = clamp(((py - rect.top) / rect.height) * 2 - 1, -1, 1);
  return { rx: -ny * max, ry: nx * max };
}
