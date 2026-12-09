// Everything that is DRAWN for the map: houses, trees, hills, the Caucasus ridge, the sights of Georgia and the exam gates.
// Static parts are painted once into small off-screen sprites; only the live bits (a turning wheel, running lights)
// are drawn per frame. Local coordinates: origin at the middle of the base, x to the right, y up is NEGATIVE, 1 unit = 1 px at scale 1.
export const SPR = 2;
// sprites are painted once and only read afterwards: keep them as plain bitmaps, not as GPU canvases (dozens of those stall the first frame)
const SOFT = { willReadFrequently: true };
export function sprite(w, h, ax, ay, draw) {
  const cv = document.createElement('canvas'); cv.width = Math.ceil(w * SPR); cv.height = Math.ceil(h * SPR);
  const c = cv.getContext('2d', SOFT); c.scale(SPR, SPR); c.translate(ax, ay); c.lineJoin = 'round'; c.lineCap = 'round'; draw(c);
  return { img: cv, w, h, ax, ay };
}
export function mirror(sp) {
  const cv = document.createElement('canvas'); cv.width = sp.img.width; cv.height = sp.img.height;
  const c = cv.getContext('2d', SOFT); c.translate(cv.width, 0); c.scale(-1, 1); c.drawImage(sp.img, 0, 0);
  return { img: cv, w: sp.w, h: sp.h, ax: sp.w - sp.ax, ay: sp.ay, flip: sp };   // `flip`: the sprite this one mirrors (a WebGL atlas keeps one of the two)
}
export const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const P = (c, pts, fill, stroke, lw = 1) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
const Ln = (c, pts, stroke, lw = 1) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); };
const R = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
const E = (c, x, y, rx, ry, fill) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = fill; c.fill(); };
const arch = (c, x, y, w, h, fill) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h + w / 2); c.arc(x + w / 2, y - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y); c.closePath(); c.fillStyle = fill; c.fill(); };
export const glow = (c, x, y, r, a = 1, col = '255,214,90') => { if (a <= 0.01) return; E(c, x, y, r * 2.6, r * 2.6, `rgba(${col},${(0.28 * a).toFixed(3)})`); E(c, x, y, r, r, `rgba(255,244,205,${a.toFixed(3)})`); };

// ---------------------------------------------------------------- houses
export const CLAY = { wall: '#F2EADA', side: '#DED3BB', roof: '#E7DDC8', roofS: '#D5C9AF', win: '#D7CCB3', door: '#CFC3A8', acc: '#DCD1B8', trim: '#E9E0CC' };
// one house in a 3/4 view; `o.pal` null = pale clay (not learned yet)
export function house(o) {
  const { w, h, d, roof = 'gable', floors = 1, cols = 2, balcony = false, chimney = false, awning = false } = o, pal = o.pal || CLAY, lit = !!o.pal;
  const dx = d * 0.46, dy = d * 0.3, rh = roof === 'flat' ? 2 : roof === 'hip' ? h * 0.3 + 5 : h * 0.26 + 7;
  return sprite(w + dx + 16, h + dy + rh + 16, w / 2 + 6, h + dy + rh + 8, (c) => {
    E(c, dx / 2 + 5, 1.5, w / 2 + dx / 2 + 2, 5, 'rgba(70,50,16,.13)');
    const l = -w / 2, r = w / 2;
    P(c, [[r, 0], [r + dx, -dy], [r + dx, -h - dy], [r, -h]], pal.side);
    R(c, l, -h, w, h, pal.wall);
    if (lit) { const g = c.createLinearGradient(l, 0, r, 0); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(0.6, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(l, -h, w, h); }
    // windows and the door
    const fh = h / floors, ww = Math.min(6, (w - 6) / cols - 3), wh = Math.min(8, fh * 0.48);
    for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
      const x = l + (w / cols) * (k + 0.5) - ww / 2, y = -fh * f - fh * 0.34;
      if (f === 0 && k === (cols >> 1) && !o.block) { arch(c, x - 0.5, 0, ww + 1, Math.min(fh * 0.72, 11), pal.door); continue; }
      c.fillStyle = lit ? ((k + f * 2 + (o.seed || 0)) % 4 === 0 ? '#FFF3C4' : '#FFD24A') : pal.win; c.fillRect(x, y - wh, ww, wh);
      if (lit) { c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x, y - wh, ww, 1); }
    }
    for (let f = 0; f < floors; f++) P(c, [[r + dx * 0.3, -fh * f - fh * 0.34 - dy * 0.3], [r + dx * 0.72, -fh * f - fh * 0.34 - dy * 0.72], [r + dx * 0.72, -fh * f - fh * 0.34 - dy * 0.72 - wh], [r + dx * 0.3, -fh * f - fh * 0.34 - dy * 0.3 - wh]], lit ? '#F2B93A' : pal.win);
    if (balcony && floors > 1) { R(c, l - 1.5, -fh - 1, w + 3, 2, pal.acc); for (let x = l - 1; x <= r; x += 3) R(c, x, -fh - 6, 0.9, 5, pal.acc); R(c, l - 1.5, -fh - 6.5, w + 3, 1.2, pal.acc); }
    if (awning) { P(c, [[l + 1, -fh * 0.72], [r - 1, -fh * 0.72], [r + 1, -fh * 0.72 + 4], [l - 1, -fh * 0.72 + 4]], pal.acc); }
    // the roof
    if (roof === 'flat') {
      P(c, [[l - 1, -h], [r + 1, -h], [r + dx + 1, -h - dy], [l + dx - 1, -h - dy]], pal.roof);
      R(c, l - 1, -h - 1.5, w + 2, 2.5, pal.trim || pal.roofS);
      if (o.block) { R(c, l + w * 0.3, -h - dy * 0.5 - 6, 7, 6, pal.roofS); }
    } else {
      const inset = roof === 'hip' ? w * 0.26 : 0, rl = [l + dx / 2 + inset, -h - dy / 2 - rh], rr = [r + dx / 2 - inset, -h - dy / 2 - rh];
      P(c, [[r + 1, -h], [r + dx + 1, -h - dy], rr], roof === 'hip' ? pal.roofS : pal.side);
      if (roof !== 'hip') Ln(c, [[r + 1, -h], rr, [r + dx + 1, -h - dy]], pal.roofS, 1.6);
      P(c, [[l - 2, -h + 1], [r + 2, -h + 1], rr, rl], pal.roof);
      if (lit) for (let k = 1; k < 4; k++) { const t = k / 4; Ln(c, [[l - 2 + (rl[0] - l + 2) * t, -h + 1 + (rl[1] + h - 1) * t], [r + 2 + (rr[0] - r - 2) * t, -h + 1 + (rr[1] + h - 1) * t]], 'rgba(0,0,0,.07)', 0.6); }
      if (chimney) { R(c, l + w * 0.2, -h - rh * 0.5 - dy / 2 - 6, 4, 8, pal.side); R(c, l + w * 0.2 - 0.5, -h - rh * 0.5 - dy / 2 - 7, 5, 1.6, pal.roofS); }
    }
  });
}
// builders' scaffolding to put over a house that is still being built
export function scaffold(w, h) {
  return sprite(w + 14, h + 14, w / 2 + 7, h + 10, (c) => {
    const l = -w / 2 - 3, r = w / 2 + 3;
    for (let y = 0; y > -h - 6; y -= 9) { R(c, l - 1, y - 1.4, w + 8, 1.5, '#C68F10'); }
    for (let x = l; x <= r + 0.1; x += (r - l) / 3) R(c, x - 0.6, -h - 7, 1.2, h + 7, '#8A7A5C');
    for (let y = 0; y > -h + 3; y -= 18) Ln(c, [[l, y], [l + (r - l) / 3, y - 9]], '#8A7A5C', 0.7);
    R(c, l, -h - 9, (r - l) * 0.55, 3, '#E01A3C'); for (let x = l + 2; x < l + (r - l) * 0.55 - 2; x += 6) R(c, x, -h - 9, 3, 3, '#fff');
  });
}
export function crane() {
  return sprite(70, 96, 22, 92, (c) => {
    E(c, 4, 1, 14, 4, 'rgba(70,50,16,.13)');
    R(c, -5, -4, 10, 4, '#8A7A5C');
    for (let y = -4; y > -78; y -= 8) { Ln(c, [[-2.5, y], [2.5, y - 8], [-2.5, y - 8]], '#E0A414', 0.9); }
    R(c, -3, -80, 0.9, 76, '#C68F10'); R(c, 2.1, -80, 0.9, 76, '#C68F10');
    R(c, -5, -86, 10, 7, '#F5B820'); R(c, -3, -84.5, 6, 3, '#FFF7DC');
    Ln(c, [[-18, -84], [44, -84]], '#C68F10', 1.6); Ln(c, [[0, -92], [44, -84]], '#8A7A5C', 0.6); Ln(c, [[0, -92], [-18, -84]], '#8A7A5C', 0.6); R(c, -0.8, -92, 1.6, 8, '#C68F10');
    R(c, -20, -84, 6, 5, '#8A7A5C');
    Ln(c, [[30, -84], [30, -58]], '#5A4735', 0.6); R(c, 26.5, -58, 7, 5, '#E01A3C');
  });
}
// ---------------------------------------------------------------- trees
export function tree(kind, bloom, v = 0) {
  const G = bloom ? [['#7DB36B', '#5E9A55'], ['#8FBF6A', '#6BA552'], ['#6FAE7B', '#4F9364']][v % 3] : ['#E6DDC8', '#D6CBB2'], TR = bloom ? '#8E6B4A' : '#CFC4A8';
  if (kind === 'palm') return sprite(34, 44, 17, 41, (c) => {
    E(c, 3, 0.5, 8, 2.6, 'rgba(70,50,16,.12)');
    Ln(c, [[0, 0], [1.2, -12], [0.4, -25]], TR, 2.4);
    for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + i * 0.15), x = Math.cos(a) * 14, y = Math.sin(a) * 9 - 25; c.beginPath(); c.moveTo(0.4, -25); c.quadraticCurveTo(x * 0.6, y - 7, x, y + 5); c.quadraticCurveTo(x * 0.5, y - 1, 0.4, -25); c.fillStyle = G[i % 2]; c.fill(); }
    if (bloom) { E(c, -1, -24, 1.4, 1.4, '#F5B820'); E(c, 2, -23.5, 1.4, 1.4, '#E0A414'); }
  });
  if (kind === 'cypress') return sprite(18, 46, 9, 43, (c) => { E(c, 3, 0.5, 6, 2.2, 'rgba(70,50,16,.12)'); R(c, -1, -5, 2, 5, TR); E(c, 0, -22, 5, 19, G[1]); E(c, -1.2, -23, 3.2, 17, G[0]); });
  if (kind === 'pine') return sprite(26, 44, 13, 41, (c) => {
    const g = bloom ? ['#5E9A78', '#3F7D62'] : G;
    E(c, 3, 0.5, 8, 2.4, 'rgba(70,50,16,.12)'); R(c, -1.2, -6, 2.4, 6, TR);
    [[11, -5, -19], [9, -14, -28], [6.5, -23, -38]].forEach(([hw, y0, y1]) => { c.beginPath(); c.moveTo(-hw, y0); c.quadraticCurveTo(0, y0 + 3, hw, y0); c.quadraticCurveTo(hw * 0.3, (y0 + y1) / 2, 0, y1); c.quadraticCurveTo(-hw * 0.3, (y0 + y1) / 2, -hw, y0); c.fillStyle = g[1]; c.fill(); c.beginPath(); c.moveTo(-hw, y0); c.quadraticCurveTo(-hw * 0.3, (y0 + y1) / 2, 0, y1); c.lineTo(0, y0 + 1.5); c.closePath(); c.fillStyle = g[0]; c.fill(); });
    if (bloom && v % 2) { E(c, -3, -17, 1.5, 1, '#fff'); E(c, 2, -27, 1.5, 1, '#fff'); }
  });
  return sprite(30, 38, 15, 35, (c) => {        // a round street tree; in bloom it carries blossom
    E(c, 3, 0.5, 9, 2.8, 'rgba(70,50,16,.12)'); R(c, -1.2, -10, 2.4, 10, TR);
    E(c, 0, -19, 10.5, 10, G[1]); E(c, -3, -21, 7, 7, G[0]); E(c, 4, -24, 5, 5, G[0]);
    if (bloom) { const B = [['#F7D4DB', '#F0506C'], ['#FCD76D', '#F5B820'], ['#fff', '#F7D4DB']][v % 3]; [[-5, -22], [1, -27], [5, -19], [-1, -16], [6, -25], [-7, -17]].forEach(([x, y], i) => E(c, x, y, 1.7, 1.7, B[i % 2])); }
  });
}
// a street lamp post and a tiny parked car, a market umbrella, a fishing boat: small things that make a town
export const lamp = () => sprite(8, 26, 4, 25, (c) => { R(c, -0.6, -20, 1.2, 20, '#8A7A5C'); E(c, 0, -21, 2.2, 2.2, '#FFE9A6'); R(c, -2, -23.6, 4, 1.2, '#5A4735'); });
export function tinyCar(col, roof = '#fff') {
  return sprite(22, 14, 11, 12, (c) => { E(c, 1, 0.5, 9, 2.4, 'rgba(70,50,16,.16)'); c.beginPath(); c.roundRect(-8, -6, 16, 5.4, 2); c.fillStyle = col; c.fill(); c.beginPath(); c.roundRect(-4.5, -10, 9, 5, 2); c.fillStyle = roof; c.fill(); R(c, -3.4, -9, 3, 3, '#BFD7F0'); R(c, 0.6, -9, 3, 3, '#BFD7F0'); E(c, -4.6, -0.8, 1.9, 1.9, '#3A2B1F'); E(c, 4.6, -0.8, 1.9, 1.9, '#3A2B1F'); });
}
export const umbrella = (col) => sprite(20, 18, 10, 17, (c) => { R(c, -0.5, -12, 1, 12, '#8A7A5C'); c.beginPath(); c.moveTo(-8, -11); c.quadraticCurveTo(0, -20, 8, -11); c.closePath(); c.fillStyle = col; c.fill(); c.beginPath(); c.moveTo(-3, -11.5); c.quadraticCurveTo(0, -19, 3, -11.5); c.closePath(); c.fillStyle = '#fff'; c.fill(); });
export function boatSprite(big) {
  return big ? sprite(64, 40, 32, 34, (c) => {
    P(c, [[-27, -8], [27, -8], [21, 0], [-22, 0]], '#fff'); P(c, [[-27, -8], [27, -8], [26, -6], [-26, -6]], '#1B5FB0'); R(c, -22, -1.6, 43, 1.6, '#E01A3C');
    R(c, -14, -16, 26, 8, '#F7F3EA'); for (let x = -12; x < 10; x += 5) R(c, x, -14, 3, 3.4, '#3A7FCC'); R(c, -9, -21, 15, 5, '#fff'); R(c, -2, -29, 5, 8, '#E01A3C'); R(c, -2, -29, 5, 2, '#15100A');
    Ln(c, [[14, -16], [14, -27]], '#8A7A5C', 0.8); P(c, [[14, -27], [21, -25], [14, -23]], '#E01A3C');
  }) : sprite(30, 30, 15, 26, (c) => { P(c, [[-11, -4], [11, -4], [8, 0], [-8, 0]], '#fff'); R(c, -10.5, -4, 21, 1.3, '#E01A3C'); Ln(c, [[0, -4], [0, -23]], '#8A7A5C', 0.8); P(c, [[1, -22], [10, -7], [1, -7]], '#fff'); P(c, [[-1, -20], [-8, -7], [-1, -7]], '#F9EAC1'); });
}
// ---------------------------------------------------------------- soft hills (never triangles)
export function hill(w, h, seed, pal = ['#DDE6C8', '#C3D3A8', '#AFC396'], snow = 0) {
  const r = rng(seed), a1 = r() * 6, a2 = r() * 6, pk = 0.38 + r() * 0.24;
  const yAt = (t) => { const e = Math.pow(Math.sin(Math.PI * Math.pow(t, Math.log(0.5) / Math.log(pk))), 0.85); return -h * e * (1 + 0.1 * Math.sin(t * 9 + a1) + 0.05 * Math.sin(t * 23 + a2)) * 0.9; };
  return sprite(w + 4, h + 10, w / 2 + 2, h + 4, (c) => {
    const path = () => { c.beginPath(); c.moveTo(-w / 2, 2); for (let i = 0; i <= 60; i++) c.lineTo(-w / 2 + (w * i) / 60, yAt(i / 60)); c.lineTo(w / 2, 2); c.closePath(); };
    path(); const g = c.createLinearGradient(0, -h, 0, 2); g.addColorStop(0, pal[0]); g.addColorStop(0.75, pal[1]); g.addColorStop(1, 'rgba(240,232,212,0)'); c.fillStyle = g; c.fill();
    c.save(); path(); c.clip();
    // the shaded side: the same silhouette pushed to the right
    c.beginPath(); c.moveTo(w * (pk - 0.5), -h * 1.2); for (let i = 0; i <= 20; i++) { const t = i / 20; c.lineTo(w * (pk - 0.5) + w * 0.5 * t + Math.sin(t * 11 + a1) * w * 0.03, -h + (h + 2) * t); } c.lineTo(w / 2, 2); c.lineTo(w / 2, -h * 1.2); c.closePath();
    const g2 = c.createLinearGradient(0, -h, 0, 2); g2.addColorStop(0, pal[2]); g2.addColorStop(1, 'rgba(240,232,212,0)'); c.fillStyle = g2; c.globalAlpha = 0.75; c.fill(); c.globalAlpha = 1;
    if (snow) { c.beginPath(); c.moveTo(-w / 2, -h * 1.3); c.lineTo(w / 2, -h * 1.3); for (let i = 20; i >= 0; i--) { const t = i / 20; c.lineTo(-w / 2 + w * t, -h * (1 - snow) + Math.sin(t * 31 + a2) * h * 0.06 + Math.sin(t * 13 + a1) * h * 0.05); } c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); }
    c.restore();
  });
}
// ---------------------------------------------------------------- the Caucasus on the horizon: three planes of an uneven ridge
export function ridge(W, H, seed, o) {
  const r = rng(seed), F = o.freqs, A = o.amps, ph = F.map(() => r() * Math.PI), tot = A.reduce((a, b) => a + b, 0);
  const raw = new Float32Array(W);
  for (let x = 0; x < W; x++) { let v = 0; F.forEach((f, i) => { v += A[i] * Math.pow(1 - Math.abs(Math.sin((Math.PI * f * x) / W + ph[i])), o.sharp || 1.25); }); raw[x] = v / tot; }
  const y = new Float32Array(W); let mx = 0;
  for (let x = 0; x < W; x++) { let s = 0; for (let k = -3; k <= 3; k++) s += raw[(x + k + W) % W]; y[x] = s / 7; if (y[x] > mx) mx = y[x]; }
  const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2;
  const c = cv.getContext('2d', SOFT); c.scale(2, 2);
  for (let x = 0; x < W; x += 0.5) {
    const i = Math.floor(x), hgt = (y[i] / mx) * (H - 2) * (0.55 + 0.45 * (0.5 + 0.5 * Math.sin((x / W) * Math.PI * 2 * (o.swell || 1) + ph[0]))), top = H - hgt;
    const slope = y[(i + 3) % W] - y[(i - 3 + W) % W], lit = slope < 0;
    c.fillStyle = lit ? o.rock[0] : o.rock[1]; c.fillRect(x, top, 0.6, hgt);
    if (o.snow) { const line = H - (H - 2) * o.snow + Math.sin(x * 0.21 + ph[1]) * 2.2 + Math.sin(x * 0.07 + ph[2]) * 3 + Math.abs(slope) * 40; if (line > top) { c.fillStyle = lit ? '#FFFFFF' : '#E3EBF5'; c.fillRect(x, top, 0.6, line - top); } }
  }
  const g = c.createLinearGradient(0, H * 0.35, 0, H); g.addColorStop(0, 'rgba(248,243,233,0)'); g.addColorStop(1, o.haze || 'rgba(248,243,233,.85)');
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, W, H);
  return { img: cv, w: W, h: H };
}

// ---------------------------------------------------------------- churches share a body: a cross-in-square with a drum and a cone
const STONE = { a: '#EBD9A8', b: '#D8C38A', c: '#BFA76B', roof: '#93A99E', roofS: '#768F84' };
const GREY = { a: '#B9B4A8', b: '#9E998D', c: '#7F7A70', roof: '#8C8F8E', roofS: '#6E7272' };
function church(c, cx, k, o = {}) {
  const S = o.pal || STONE, dh = o.drumH || 12, ch = o.coneH || 12, dw = o.drumW || 7.4;
  c.save(); c.translate(cx, 0); c.scale(k, k);
  R(c, -21, -17, 42, 17, S.b); P(c, [[-22, -17], [22, -17], [18, -25], [-18, -25]], S.roofS);          // the aisles and their roof
  R(c, -15, -31, 30, 8, S.a); P(c, [[-16, -31], [16, -31], [10, -38], [-10, -38]], S.roof);              // the long arm
  R(c, -9, -33, 18, 33, S.a); P(c, [[-10.5, -33], [10.5, -33], [0, -43]], S.a); Ln(c, [[-10.5, -33], [0, -43], [10.5, -33]], S.roof, 2);   // the gabled front
  if (o.arcade) { [[-6, 14], [-2, 20], [2, 14]].forEach(([x, h]) => { c.beginPath(); c.moveTo(x, -2); c.lineTo(x, -h); c.arc(x + 2, -h, 2, Math.PI, 0); c.lineTo(x + 4, -2); c.strokeStyle = S.c; c.lineWidth = 0.7; c.stroke(); }); }
  arch(c, -1.2, -22, 2.4, 6, S.c); arch(c, -2, 0, 4, 7, '#5A4735');
  [-17, -13, 12, 16].forEach((x) => R(c, x, -12, 1.2, 4, S.c));
  R(c, -dw, -43 - dh, dw * 2, dh + 4, S.a); R(c, 1, -43 - dh, dw - 1, dh + 4, S.b);                      // the drum
  if (o.band) R(c, -dw, -43 - dh * 0.55, dw * 2, 1.6, '#8FB39A');
  for (let i = 0; i < 4; i++) R(c, -dw + 1.6 + i * (dw * 2 - 3) / 3.4, -43 - dh + 3, 1.1, dh * 0.5, S.c);
  P(c, [[-dw - 1.5, -43 - dh], [dw + 1.5, -43 - dh], [0, -43 - dh - ch]], S.roof); P(c, [[0, -43 - dh], [dw + 1.5, -43 - dh], [0, -43 - dh - ch]], S.roofS);
  R(c, -0.4, -43 - dh - ch - 5, 0.8, 5, '#C68F10'); R(c, -1.7, -43 - dh - ch - 3.6, 3.4, 0.8, '#C68F10');
  c.restore();
}
const mound = (c, w, h, pk, pal, seed = 1) => { const a = seed * 1.7; c.beginPath(); c.moveTo(-w / 2, 3); for (let i = 0; i <= 40; i++) { const t = i / 40, e = Math.pow(Math.sin(Math.PI * Math.pow(t, Math.log(0.5) / Math.log(pk))), 0.8); c.lineTo(-w / 2 + w * t, -h * e * (1 + 0.07 * Math.sin(t * 13 + a))); } c.lineTo(w / 2, 3); c.closePath(); const g = c.createLinearGradient(0, -h, 0, 3); g.addColorStop(0, pal[0]); g.addColorStop(0.8, pal[1]); g.addColorStop(1, 'rgba(240,232,212,0)'); c.fillStyle = g; c.fill(); };
const birds = (c, x, y, t, n = 6) => { if (t < 0 || t > 4) return; const a = Math.min(1, t * 2, (4 - t) * 1.5); c.strokeStyle = `rgba(58,43,31,${(0.8 * a).toFixed(2)})`; c.lineWidth = 0.9; for (let i = 0; i < n; i++) { const ph = t * 1.7 + i * 1.05, bx = x + Math.cos(ph) * (14 + i * 3) * Math.min(1, t), by = y - t * 7 * Math.min(1, 4 - t) - Math.sin(ph * 1.3) * 5 - i * 2, fl = Math.sin(t * 14 + i) * 1.6; c.beginPath(); c.moveTo(bx - 3, by - fl); c.quadraticCurveTo(bx - 1, by - 1.5, bx, by); c.quadraticCurveTo(bx + 1, by - 1.5, bx + 3, by - fl); c.stroke(); } };
const wave = (t, i, n, dur) => { const u = t / dur * (n + 3) - i; return u > 0 && u < 3 ? Math.sin((u / 3) * Math.PI) : 0; };

// ---------------------------------------------------------------- the sights. stat() is painted once, live() every frame while on screen.
// st.t is seconds since the last poke (or -1); every sight is a toy.
export function landmarks(letters) {
  const GREEN = ['#DCE6C6', '#C2D2A6'], ROCKY = ['#E2DCC6', '#CFC6A8'];
  return {
    // Batumi: the Ferris wheel on the seafront
    wheel: { w: 104, h: 112, ax: 52, ay: 108, dur: 0,
      stat(c) { E(c, 4, 1, 34, 6, 'rgba(70,50,16,.13)'); R(c, -30, -4, 60, 4, '#E9E0CC'); Ln(c, [[-24, -3], [0, -56], [24, -3]], '#C9D3E0', 3.4); Ln(c, [[-24, -3], [0, -56], [24, -3]], '#fff', 1.6); R(c, -9, -9, 18, 6, '#1B5FB0'); R(c, -9, -9, 18, 2, '#3A7FCC'); },
      live(c, st) {
        const a = st.a || 0, R0 = 46;
        c.save(); c.translate(0, -56);
        c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, R0, 0, 7); c.stroke(); c.strokeStyle = '#C9D3E0'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, R0 - 5, 0, 7); c.stroke();
        c.strokeStyle = 'rgba(27,95,176,.55)'; c.lineWidth = 0.8; c.beginPath(); for (let i = 0; i < 12; i++) { const b = a + (i * Math.PI) / 6; c.moveTo(0, 0); c.lineTo(Math.cos(b) * R0, Math.sin(b) * R0); } c.stroke();
        for (let i = 0; i < 12; i++) { const b = a + (i * Math.PI) / 6, x = Math.cos(b) * R0, y = Math.sin(b) * R0; c.fillStyle = ['#E01A3C', '#F5B820', '#1B5FB0', '#FFFFFF'][i % 4]; c.beginPath(); c.roundRect(x - 3.6, y, 7.2, 7, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(x - 2.4, y + 1.4, 4.8, 2); }
        E(c, 0, 0, 4, 4, '#E01A3C'); E(c, 0, 0, 1.6, 1.6, '#fff'); c.restore();
      } },
    // Batumi: the Alphabetic Tower — two helix bands with the letters wind round a lattice shaft, a silver sphere on top
    alphabet: { w: 60, h: 176, ax: 30, ay: 172, dur: 3.2,
      stat(c) {
        E(c, 4, 1, 20, 5, 'rgba(70,50,16,.13)'); R(c, -13, -5, 26, 5, '#E9E0CC');
        const g = c.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#DCE4EE'); g.addColorStop(0.5, '#F6F8FB'); g.addColorStop(1, '#C3CEDC'); c.fillStyle = g; c.fillRect(-5, -132, 10, 128);
        c.strokeStyle = 'rgba(90,110,140,.35)'; c.lineWidth = 0.5; c.beginPath(); for (let y = -8; y > -132; y -= 8) { c.moveTo(-5, y); c.lineTo(5, y - 8); c.moveTo(5, y); c.lineTo(-5, y - 8); } c.stroke();
        R(c, -1, -168, 2, 14, '#C3CEDC');
        const s = c.createRadialGradient(-4, -148, 1, 0, -144, 13); s.addColorStop(0, '#fff'); s.addColorStop(0.6, '#D5DEE9'); s.addColorStop(1, '#9FB0C6'); E(c, 0, -144, 12, 12, s);
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 0.5; [-5, 0, 5].forEach((d) => { c.beginPath(); c.ellipse(0, -144 + d, Math.sqrt(144 - d * d), 2, 0, 0, 7); c.stroke(); });
      },
      live(c, st) {
        const t = st.t, run = t >= 0 ? t * 46 : 0, turns = 2.5;
        for (let band = 0; band < 2; band++) for (let pass = 0; pass < 2; pass++) {       // the far half of each helix first, then the near half
          c.beginPath(); let pen = false;
          for (let i = 0; i <= 64; i++) { const u = i / 64, ph = u * turns * 2 * Math.PI + band * Math.PI, front = Math.cos(ph) > 0; if (front !== (pass === 1)) { pen = false; continue; } const x = Math.sin(ph) * 11, y = -8 - u * 122; if (pen) c.lineTo(x, y); else { c.moveTo(x, y); pen = true; } }
          c.strokeStyle = pass ? (band ? '#E01A3C' : '#F5B820') : 'rgba(150,165,190,.7)'; c.lineWidth = pass ? 2.6 : 1.6; c.stroke();
        }
        c.font = '700 7.5px "Noto Sans Georgian", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        for (let i = 0; i < 16; i++) {
          const u = ((i / 16 + run / 122) % 1 + 1) % 1, ph = u * turns * 2 * Math.PI + (i % 2) * Math.PI; if (Math.cos(ph) < 0.15) continue;
          const x = Math.sin(ph) * 11, y = -8 - u * 122, hot = t >= 0 ? 1 : 0;
          if (hot) glow(c, x, y, 3.4, 0.7);
          c.fillStyle = '#fff'; E(c, x, y, 4.6, 4.6, hot ? '#FFF3C4' : '#fff'); c.fillStyle = '#15100A'; c.fillText(letters[i % letters.length], x, y + 0.5);
        }
      } },
    // Batumi: «Ali and Nino» — two figures of thin horizontal slices that glide together, pass THROUGH each other and part
    alinino: { w: 84, h: 64, ax: 42, ay: 60, dur: 6,
      stat(c) { E(c, 3, 0, 32, 6, 'rgba(70,50,16,.13)'); E(c, 0, -3, 30, 5, '#D9D0BA'); E(c, 0, -5, 30, 5, '#F4EEDF'); },
      live(c, st) {
        const t = st.t, k = t < 0 ? 0 : t < 2.4 ? ease(t / 2.4) * 2 : t < 3.4 ? 2 : 2 - ease((t - 3.4) / 2.6) * 2;       // 0 apart · 1 merged · 2 swapped
        const prof = [3.2, 4.2, 4.4, 3.8, 2.4, 5, 7.4, 8, 7.6, 7, 6.2, 5.6, 6, 6.6, 6.8, 6.4, 5.8, 5.2, 4.8, 4.4, 4, 3.8, 3.6, 4.2];
        for (let who = 0; who < 2; who++) { const x0 = (who ? 1 : -1) * 15 * (1 - k); prof.forEach((w, i) => { if ((i + who) % 2 === 0 && i > 4) w *= 0.94; const y = -8 - (prof.length - i) * 1.9 + (who ? 0.95 : 0), ww = who ? w * 0.9 : w; c.fillStyle = who ? (i % 2 ? '#B8C6D8' : '#9DB0C7') : (i % 2 ? '#8497B0' : '#A3B4C9'); c.fillRect(x0 - ww, y, ww * 2, 0.95); }); if (who) { c.fillStyle = '#9DB0C7'; for (let i = 0; i < 5; i++) c.fillRect(x0 - 5.2 - i * 0.3, -8 - (prof.length - 2 - i) * 1.9, 1.6, 0.95); } }
        if (t >= 0) glow(c, 0, -30, 5, Math.max(0, 1 - Math.abs(k - 1) * 2.2) * 0.9);
      } },
    // Tbilisi: the TV tower on Mtatsminda — a vertical shaft in three sections, a slanted support leg, red-and-white antenna
    tower: { w: 220, h: 236, ax: 104, ay: 232, dur: 3.4,
      stat(c) {
        mound(c, 200, 62, 0.46, GREEN, 3); [[-70, -22], [-52, -34], [-30, -46], [44, -40], [62, -27], [78, -14], [-84, -10], [20, -52]].forEach(([x, y], i) => { E(c, x, y - 4, 4.5, 5.5, i % 2 ? '#8FBF6A' : '#7DB36B'); });
        c.save(); c.translate(-6, -58);
        Ln(c, [[40, 0], [1, -70]], '#B9C4D4', 4.2); Ln(c, [[40, 0], [1, -70]], '#E8EDF3', 1.8);                // the slanted leg
        c.strokeStyle = 'rgba(120,135,160,.6)'; c.lineWidth = 0.6; c.beginPath(); for (let i = 1; i < 6; i++) { const y = -i * 11; c.moveTo(0, y); c.lineTo(40 - (39 * -y) / 70, y); } c.stroke();
        R(c, -3.4, -98, 6.8, 98, '#DCE3EC'); R(c, 0.6, -98, 2.8, 98, '#B9C4D4');
        c.strokeStyle = 'rgba(120,135,160,.55)'; c.lineWidth = 0.5; c.beginPath(); for (let y = 0; y > -96; y -= 6) { c.moveTo(-3.4, y); c.lineTo(3.4, y - 6); } c.stroke();
        P(c, [[-9, -64], [9, -64], [5, -76], [-5, -76]], '#F4F6F9'); P(c, [[0, -64], [9, -64], [5, -76], [0, -76]], '#C9D3E0'); R(c, -9, -65.5, 18, 1.8, '#E01A3C');   // the triangular technical volume
        E(c, 0, -100, 11, 3.6, '#C9D3E0'); R(c, -11, -104, 22, 4, '#F4F6F9'); E(c, 0, -104, 11, 3.6, '#fff'); R(c, -11, -102.6, 22, 1.2, '#1B5FB0');                 // the round volume
        R(c, -2, -136, 4, 32, '#DCE3EC');
        for (let i = 0; i < 7; i++) R(c, -1.1, -136 - (i + 1) * 5.4, 2.2, 5.4, i % 2 ? '#fff' : '#E01A3C');
        R(c, -0.4, -180, 0.8, 8, '#8A7A5C'); c.restore();
      },
      live(c, st) {
        const t = st.t; if (t < 0) return; c.save(); c.translate(-6, -58);
        for (let i = 0; i < 16; i++) { const a = wave(t, i, 16, 2.6) + (t > 2.5 ? Math.max(0, Math.sin(t * 22 + i * 2.1)) * Math.max(0, 1 - (t - 2.5) / 0.9) : 0); glow(c, 0, -6 - i * 11, 2.2, a); if (i < 7) glow(c, 40 - i * 6.2, -2 - i * 11, 1.8, a); }
        c.restore();
      } },
    // Tbilisi: the Bridge of Peace — a bow-shaped glass-and-steel canopy over the river, its lights wash from side to side
    bridge: { w: 152, h: 60, ax: 76, ay: 52, dur: 3,
      stat(c) {
        E(c, 6, 0, 62, 5, 'rgba(40,60,90,.16)');
        R(c, -66, -8, 6, 9, '#D9D0BA'); R(c, 60, -8, 6, 9, '#D9D0BA');
        c.beginPath(); c.moveTo(-70, -8); c.quadraticCurveTo(0, -17, 70, -8); c.lineTo(70, -5.4); c.quadraticCurveTo(0, -14, -70, -5.4); c.closePath(); c.fillStyle = '#F4F6F9'; c.fill();
        c.beginPath(); c.moveTo(-70, -10); c.quadraticCurveTo(0, -19, 70, -10); c.strokeStyle = 'rgba(150,200,235,.9)'; c.lineWidth = 1.2; c.stroke();
        const top = (u) => -12 - Math.sin(u * Math.PI) * 30 - Math.sin(u * Math.PI * 2) * 3, bot = (u) => -12 - Math.sin(u * Math.PI) * 13;
        c.beginPath(); c.moveTo(-66, -11); for (let i = 0; i <= 30; i++) c.lineTo(-66 + 132 * (i / 30), top(i / 30)); for (let i = 30; i >= 0; i--) c.lineTo(-66 + 132 * (i / 30), bot(i / 30)); c.closePath();
        const g = c.createLinearGradient(0, -44, 0, -12); g.addColorStop(0, 'rgba(255,255,255,.96)'); g.addColorStop(1, 'rgba(190,220,245,.78)'); c.fillStyle = g; c.fill();
        c.strokeStyle = 'rgba(110,150,190,.55)'; c.lineWidth = 0.5; c.beginPath(); for (let i = 1; i < 22; i++) { const u = i / 22; c.moveTo(-66 + 132 * u, top(u)); c.lineTo(-66 + 132 * (u + 0.03 * (u < 0.5 ? 1 : -1)), bot(u)); } for (let k = 1; k < 3; k++) { for (let i = 0; i <= 30; i++) { const u = i / 30, y = top(u) + (bot(u) - top(u)) * (k / 3); if (i) c.lineTo(-66 + 132 * u, y); else c.moveTo(-66, y); } } c.stroke();
        c.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30; if (i) c.lineTo(-66 + 132 * u, top(u)); else c.moveTo(-66, top(0)); } c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke();
      },
      live(c, st) {
        const t = st.t; if (t < 0) return; const top = (u) => -12 - Math.sin(u * Math.PI) * 30 - Math.sin(u * Math.PI * 2) * 3, bot = (u) => -12 - Math.sin(u * Math.PI) * 13;
        for (let i = 0; i < 20; i++) { const u = (i + 0.5) / 20, a = Math.max(wave(t, i, 20, 1.3), wave(t - 1.4, 19 - i, 20, 1.3)); if (a < 0.02) continue; for (let k = 0; k < 3; k++) glow(c, -66 + 132 * u, top(u) + (bot(u) - top(u)) * (0.15 + k * 0.33), 1.5, a, '255,255,255'); }
      } },
    // Tbilisi: Narikala — fortress walls with towers along the crest of a hill, the church of St Nicholas inside
    narikala: { w: 210, h: 128, ax: 105, ay: 124, dur: 3,
      stat(c) {
        mound(c, 204, 70, 0.5, ROCKY, 5); [[-76, -18], [-58, -30], [66, -24], [84, -10]].forEach(([x, y]) => E(c, x, y - 4, 4.5, 5.5, '#8FBF6A'));
        const crest = (x) => -68 + Math.pow(Math.abs(x) / 70, 1.6) * 26;
        c.save(); c.translate(8, crest(8) - 6); church(c, 0, 0.42, { pal: STONE, drumH: 11, coneH: 12 }); c.restore();
        for (let x = -66; x < 66; x += 4) { const y = crest(x); R(c, x, y - 11, 4.2, 12, x % 8 ? '#DCC79A' : '#D2BC8C'); if ((x / 4) % 2) R(c, x, y - 13.5, 2.6, 2.6, '#DCC79A'); }
        [[-64, 20, 11], [-22, 26, 12], [40, 22, 11], [64, 17, 10]].forEach(([x, h, w]) => { const y = crest(x) + 1; R(c, x - w / 2, y - h, w, h, '#E6D2A6'); R(c, x + 1, y - h, w / 2 - 1, h, '#CDB682'); for (let k = 0; k < 3; k++) R(c, x - w / 2 + k * (w / 2.5), y - h - 2.6, w / 5, 2.8, '#E6D2A6'); R(c, x - 1, y - h + 5, 2, 4, '#8E7748'); });
      },
      live(c, st) {
        const t = st.t, crest = (x) => -68 + Math.pow(Math.abs(x) / 70, 1.6) * 26, up = t < 0 ? 0 : Math.min(1, t / 0.8) * Math.min(1, Math.max(0, (3 - t) / 0.5));
        const x = -22, y = crest(x) - 25; R(c, x - 0.3, y - 14, 0.7, 14, '#5A4735');
        const fy = y - 4 - up * 9, fl = t >= 0 ? Math.sin(t * 9) * 1.2 : 0; P(c, [[x + 0.4, fy], [x + 9, fy + fl], [x + 9, fy + 5 + fl], [x + 0.4, fy + 5]], '#fff'); R(c, x + 4, fy + fl * 0.5, 1.2, 5, '#E01A3C'); R(c, x + 0.4, fy + 1.9 + fl * 0.3, 8.6, 1.2, '#E01A3C');
        if (t >= 0) [[-64, 14], [-22, 20], [40, 16], [64, 12]].forEach(([tx, h], i) => glow(c, tx, crest(tx) - h + 6, 1.6, wave(t, i, 4, 1.6) + (t > 1 && t < 2.6 ? 0.6 : 0)));
      } },
    // Tbilisi: the sulphur baths — low brick domes rising from the ground, a blue-tiled front behind them
    baths: { w: 110, h: 72, ax: 55, ay: 58, dur: 3.6,
      stat(c) {
        E(c, 4, 0, 48, 7, 'rgba(70,50,16,.12)');
        R(c, -20, -40, 40, 34, '#3A7FCC'); R(c, -20, -40, 40, 3, '#1B5FB0'); R(c, -24, -46, 6, 40, '#2C6FBF'); R(c, 18, -46, 6, 40, '#2C6FBF'); E(c, -21, -47, 3.4, 3, '#7DB4EE'); E(c, 21, -47, 3.4, 3, '#7DB4EE'); R(c, -21.4, -52, 0.8, 4, '#C68F10'); R(c, 20.6, -52, 0.8, 4, '#C68F10');
        c.fillStyle = 'rgba(255,255,255,.55)'; for (let y = -36; y < -8; y += 4) for (let x = -18 + ((y / 4) % 2 ? 2 : 0); x < 18; x += 4) c.fillRect(x, y, 1.1, 1.1);
        c.beginPath(); c.moveTo(-9, -6); c.lineTo(-9, -22); c.quadraticCurveTo(-9, -30, 0, -35); c.quadraticCurveTo(9, -30, 9, -22); c.lineTo(9, -6); c.closePath(); c.fillStyle = '#F9EAC1'; c.fill(); c.strokeStyle = '#F5B820'; c.lineWidth = 1; c.stroke(); arch(c, -3.5, -6, 7, 14, '#0E3F7D');
        [[-38, 13, 10], [-20, 15, 12], [2, 17, 14], [24, 15, 12], [41, 12, 9], [-30, 10, 7], [13, 11, 8]].forEach(([x, rx, ry], i) => { const y = i > 4 ? 4 : 0; const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.7, 1, x, y, rx * 1.1); g.addColorStop(0, '#E7B58C'); g.addColorStop(1, '#B9744C'); c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(120,60,30,.3)'; c.lineWidth = 0.5; for (let k = 1; k < 3; k++) { c.beginPath(); c.ellipse(x, y, rx * (1 - k * 0.07), ry * (k / 3), 0, Math.PI, 0); c.stroke(); } R(c, x - 1.6, y - ry - 2.4, 3.2, 3, '#8E5A3A'); });
      },
      live(c, st) {
        const t = st.t;
        [[-20, -14], [2, -19], [24, -17], [-38, -12]].forEach(([x, y], i) => { for (let k = 0; k < 3; k++) { const u = t >= 0 ? ((t * 0.7 + k / 3 + i * 0.17) % 1) : ((performance.now() / 5200 + k / 3 + i * 0.31) % 1), a = (t >= 0 ? 0.8 * Math.min(1, (3.6 - t) / 0.8) : 0.28) * Math.sin(u * Math.PI); E(c, x + Math.sin(u * 5 + i) * 3, y - u * (t >= 0 ? 26 : 13), 2 + u * (t >= 0 ? 6 : 3), 2 + u * (t >= 0 ? 5 : 2.6), `rgba(255,255,255,${a.toFixed(3)})`); } });
      } },
    // Mtskheta: Jvari — a small four-apsed church with a low eight-sided drum on a bare rock over the rivers
    jvari: { w: 200, h: 124, ax: 100, ay: 120, dur: 4,
      stat(c) {
        mound(c, 196, 78, 0.56, ['#E0E2C4', '#C9CFA4'], 8); P(c, [[4, -72], [36, -74], [44, -52], [30, -40], [8, -46]], 'rgba(170,160,120,.35)');
        c.save(); c.translate(14, -72);
        R(c, -24, -5, 20, 5, '#D8C38A'); R(c, -24, -7, 3, 3, '#D8C38A'); R(c, -18, -7, 3, 3, '#D8C38A');                    // what is left of the wall
        R(c, -11, -17, 22, 17, '#EBD9A8'); R(c, 4, -17, 7, 17, '#D8C38A'); P(c, [[-12, -17], [12, -17], [8, -22], [-8, -22]], '#C9B27A');
        P(c, [[-6, 0], [-4.4, -19], [4.4, -19], [6, 0]], '#F1E2B6'); P(c, [[-5.4, -19], [5.4, -19], [0, -24]], '#C9B27A'); arch(c, -1.4, -6, 2.8, 7, '#8E7748'); arch(c, -1.6, 0, 3.2, 5, '#5A4735');
        P(c, [[-14.5, 0], [-14.5, -12], [-11, -14], [-11, 0]], '#D8C38A'); P(c, [[11, 0], [11, -14], [14.5, -12], [14.5, 0]], '#C9B27A');
        P(c, [[-7, -22], [-7, -29], [7, -29], [7, -22]], '#EBD9A8'); P(c, [[2.4, -22], [2.4, -29], [7, -29], [7, -22]], '#D8C38A'); Ln(c, [[-2.4, -22], [-2.4, -29]], '#C9B27A', 0.5); R(c, -0.6, -27, 1.2, 3.4, '#8E7748'); R(c, -5.4, -27, 1.1, 3.4, '#8E7748');
        P(c, [[-8.4, -29], [8.4, -29], [0, -36]], '#B9A26A'); P(c, [[2.6, -29], [8.4, -29], [0, -36]], '#A28B55'); R(c, -0.4, -41, 0.8, 5, '#C68F10'); R(c, -1.7, -39.6, 3.4, 0.8, '#C68F10');
        c.restore();
      },
      live(c, st) { birds(c, 14, -106, st.t); } },
    // Mtskheta: Svetitskhoveli — a long cross-in-square cathedral of sandy stone behind a wall with round towers
    sveti: { w: 170, h: 112, ax: 85, ay: 106, dur: 3.2,
      stat(c) {
        E(c, 4, 0, 76, 8, 'rgba(70,50,16,.12)');
        church(c, 0, 1.36, { pal: STONE, drumH: 13, coneH: 11, arcade: true, band: true, drumW: 7.6 });
        R(c, -78, -13, 156, 13, '#DFCB98'); for (let x = -78; x < 78; x += 5) R(c, x, -15.6, 3, 2.8, '#DFCB98'); R(c, -78, -3, 156, 3, '#CDB682');
        [-74, 74].forEach((x) => { R(c, x - 6, -20, 12, 20, '#E6D2A6'); R(c, x + 1.5, -20, 4.5, 20, '#CDB682'); P(c, [[x - 7, -20], [x + 7, -20], [x, -29]], '#B5533C'); R(c, x - 1, -13, 2, 4, '#8E7748'); });
        R(c, -34, -17, 10, 17, '#E6D2A6'); P(c, [[-35, -17], [-23, -17], [-29, -22]], '#B5533C'); arch(c, -31.4, 0, 4.8, 8, '#5A4735');
      },
      live(c, st) {
        const t = st.t; if (t < 0) return;
        [[-23, -14], [23, -14], [-17, -36], [17, -36], [0, -27], [-4, -68], [4, -68], [0, -64]].forEach(([x, y], i) => glow(c, x, y, 1.8, Math.min(1, Math.max(0, t * 2.4 - i * 0.3)) * Math.min(1, Math.max(0, (3.2 - t) / 0.7))));
        const a = Math.sin(Math.min(1, t / 3.2) * Math.PI); c.save(); c.translate(0, -98); c.rotate(t * 0.6); c.strokeStyle = `rgba(255,214,90,${(0.8 * a).toFixed(2)})`; c.lineWidth = 0.8; c.beginPath(); for (let i = 0; i < 8; i++) { const b = (i * Math.PI) / 4; c.moveTo(Math.cos(b) * 4, Math.sin(b) * 4); c.lineTo(Math.cos(b) * (7 + a * 5), Math.sin(b) * (7 + a * 5)); } c.stroke(); c.restore();
      } },
    // Kutaisi: Bagrati — a cathedral with a tall drum and a pointed dome on the Ukimerioni hill
    bagrati: { w: 200, h: 150, ax: 100, ay: 146, dur: 4,
      stat(c) { mound(c, 196, 62, 0.44, GREEN, 11); [[-72, -16], [-50, -30], [56, -34], [74, -18], [86, -6]].forEach(([x, y], i) => E(c, x, y - 4, 4.5, 5.5, i % 2 ? '#8FBF6A' : '#7DB36B')); c.save(); c.translate(-10, -57); church(c, 0, 1.02, { pal: { ...STONE, roof: '#86A89A', roofS: '#6B8F80' }, drumH: 19, coneH: 17, arcade: true, drumW: 7.2 }); R(c, 21, -12, 9, 12, '#EBD9A8'); P(c, [[20, -12], [31, -12], [25.5, -17]], '#86A89A'); c.restore(); },
      live(c, st) { birds(c, -10, -138, st.t, 7); } },
    // Svaneti: tower houses — tapering stone towers with a machicolated top, low stone houses at their feet
    svan: { w: 150, h: 104, ax: 75, ay: 98, dur: 3.4,
      stat(c) {
        E(c, 4, 0, 66, 8, 'rgba(70,50,16,.12)');
        const tw = (x, h, w, k) => { const top = w * 0.74; P(c, [[x - w / 2, 0], [x + w / 2, 0], [x + top / 2, -h], [x - top / 2, -h]], k ? '#D9D3C4' : '#C9C2B2'); P(c, [[x + w * 0.12, 0], [x + w / 2, 0], [x + top / 2, -h], [x + top * 0.12, -h]], k ? '#BDB6A6' : '#ADA696');
          R(c, x - top / 2 - 1.6, -h - 9, top + 3.2, 9, k ? '#E2DCCE' : '#D2CBBB'); R(c, x + top * 0.12, -h - 9, top * 0.38 + 1.6, 9, '#B9B2A2'); for (let i = 0; i < 3; i++) arch(c, x - top / 2 + 0.2 + i * (top / 3), -h - 2.4, top / 3 - 1.2, 4.6, '#5A4F42');
          P(c, [[x - top / 2 - 3, -h - 9], [x + top / 2 + 3, -h - 9], [x, -h - 15]], '#7E7668'); P(c, [[x + 1, -h - 9], [x + top / 2 + 3, -h - 9], [x, -h - 15]], '#655E52');
          for (let i = 1; i < 4; i++) R(c, x - 0.8 + (i % 2 ? -2 : 1.5), -h * (i / 4.4), 1.5, 3, '#5A4F42'); };
        const hs = (x, w, h) => { R(c, x - w / 2, -h, w, h, '#CFC8B8'); R(c, x + w * 0.2, -h, w * 0.3, h, '#B7B0A0'); P(c, [[x - w / 2 - 2, -h], [x + w / 2 + 2, -h], [x + w / 2 - 3, -h - 5], [x - w / 2 + 3, -h - 5]], '#7E7668'); R(c, x - w * 0.3, -h * 0.62, 2.4, 3.4, '#5A4F42'); R(c, x + 1, -h * 0.5, 3, h * 0.5, '#6B5A45'); };
        tw(-44, 56, 15, 0); tw(34, 48, 14, 0); hs(-16, 26, 15); hs(56, 22, 13); tw(-4, 70, 17, 1); hs(-50, 24, 14); hs(18, 24, 16);
      },
      live(c, st) {
        const t = st.t;
        [[-10, -19], [24, -20]].forEach(([x, y], i) => { for (let k = 0; k < 3; k++) { const u = ((performance.now() / 4200 + k / 3 + i * 0.4) % 1), a = 0.3 * Math.sin(u * Math.PI); E(c, x + Math.sin(u * 4 + i) * 3, y - u * 16, 2 + u * 3, 2 + u * 2.6, `rgba(255,255,255,${a.toFixed(3)})`); } });
        if (t < 0) return; [[-4, -73], [-44, -59], [34, -51]].forEach(([x, y], i) => { for (let k = 0; k < 3; k++) glow(c, x - 4 + k * 4, y, 1.3, Math.min(1, Math.max(0, t * 2 - i * 0.5)) * Math.min(1, Math.max(0, (3.4 - t) / 0.8))); });
      } },
    // Kazbegi: the Gergeti Trinity church with its separate bell tower on a ridge under the snow cone of Kazbek
    gergeti: { w: 250, h: 236, ax: 125, ay: 232, dur: 3.6,
      stat(c) {
        // Kazbek
        c.beginPath(); c.moveTo(-120, -40); c.quadraticCurveTo(-64, -120, -30, -186); c.quadraticCurveTo(-18, -214, -4, -220); c.quadraticCurveTo(8, -222, 18, -200); c.quadraticCurveTo(26, -196, 34, -204); c.quadraticCurveTo(46, -196, 56, -166); c.quadraticCurveTo(84, -110, 122, -44); c.closePath();
        const g = c.createLinearGradient(0, -222, 0, -40); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.42, '#EEF3F9'); g.addColorStop(0.6, '#B9C6D8'); g.addColorStop(1, 'rgba(200,205,196,0)'); c.fillStyle = g; c.fill();
        c.save(); c.clip(); P(c, [[-2, -221], [22, -150], [6, -120], [40, -70], [130, -40], [130, -230]], 'rgba(120,140,170,.28)'); P(c, [[-40, -160], [-24, -120], [-50, -96], [-70, -100]], 'rgba(120,140,170,.18)'); c.restore();
        { const fd = c.createLinearGradient(0, -120, 0, -44); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = fd; c.fillRect(-126, -122, 252, 90); c.globalCompositeOperation = 'source-over'; }
        mound(c, 236, 84, 0.52, ['#CFDDB6', '#B4C99A'], 14); P(c, [[6, -80], [60, -62], [96, -30], [40, -44]], 'rgba(120,150,100,.25)');
        c.save(); c.translate(8, -79);
        R(c, -40, -5, 74, 5, '#A7A298'); R(c, -40, -5, 74, 1.4, '#BDB8AC');
        church(c, 6, 0.62, { pal: GREY, drumH: 10, coneH: 12, drumW: 7.6 });
        R(c, -30, -22, 11, 22, '#B9B4A8'); R(c, -24, -22, 5, 22, '#9E998D'); arch(c, -27, 0, 5, 8, '#4A463F');                     // the cubic base with the way in
        R(c, -29, -33, 9, 11, '#C6C1B5'); arch(c, -27.2, -23, 5.4, 9, '#4A463F'); P(c, [[-31, -33], [-19, -33], [-25, -43]], '#8C8F8E'); P(c, [[-25, -33], [-19, -33], [-25, -43]], '#6E7272'); R(c, -25.3, -47, 0.7, 4, '#C68F10');
        c.restore();
      },
      live(c, st) {
        const t = st.t, sw = t < 0 ? 0 : Math.sin(t * 7) * 0.7 * Math.max(0, 1 - t / 3.6);
        c.save(); c.translate(8 - 24.5, -79 - 31.4); c.rotate(sw); P(c, [[-1.6, 5.4], [1.6, 5.4], [1, 1.2], [-1, 1.2]], '#C68F10'); E(c, 0, 5.8, 0.8, 0.8, '#8E6608'); c.restore();
        const u = (performance.now() / 26000) % 1; c.globalAlpha = 0.7 * Math.sin(u * Math.PI); E(c, -90 + u * 180, -168, 22, 6, '#fff'); E(c, -78 + u * 180, -173, 14, 6, '#fff'); c.globalAlpha = 1;
      } },
  };
}
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

// ---------------------------------------------------------------- the exam gates: the line runs through each of them (opening ≥ 46 wide)
// `up`: extra room above `ay` for what sticks out over the gate (the arch crown, a flag) — the sprite is that much taller, anchors stay put
export function gates() {
  return {
    // A1 · the white colonnade of the Batumi Boulevard (1934), the «sea gate»: fluted columns under one entablature, an arch in the middle
    A1: { w: 190, h: 104, ax: 95, ay: 98, up: 16, draw(c, passed) {
      E(c, 4, 1, 84, 8, 'rgba(70,50,16,.13)');
      const col = (x, h, k = 1) => { R(c, x - 4.4 * k, -4, 8.8 * k, 4, '#EEF0F2'); const g = c.createLinearGradient(x - 3.4 * k, 0, x + 3.4 * k, 0); g.addColorStop(0, '#E4E7EC'); g.addColorStop(0.4, '#FFFFFF'); g.addColorStop(1, '#CBD1DA'); c.fillStyle = g; c.fillRect(x - 3.2 * k, -h, 6.4 * k, h - 4); c.fillStyle = 'rgba(150,160,175,.35)'; for (let i = -1; i <= 1; i++) c.fillRect(x + i * 1.9 * k - 0.25, -h + 3, 0.5, h - 8); R(c, x - 4.6 * k, -h - 2.6, 9.2 * k, 3, '#FFFFFF'); R(c, x - 3.8 * k, -h + 0.4, 7.6 * k, 1.2, '#DADFE6'); };
      // the far side of the half-circle: smaller columns that stand further back
      // the steps
      R(c, -90, -5, 56, 5, '#F4F5F7'); R(c, 34, -5, 56, 5, '#F4F5F7'); R(c, -90, -1.4, 56, 1.4, '#D5DAE1'); R(c, 34, -1.4, 56, 1.4, '#D5DAE1');
      [-84, -68, -52, -36, 36, 52, 68, 84].forEach((x) => col(x, 58));
      // the entablature and the balustrade
      R(c, -90, -70, 180, 9, '#FFFFFF'); R(c, -90, -62.4, 180, 1.4, '#D5DAE1'); R(c, -92, -73, 184, 3.4, '#F4F5F7'); R(c, -92, -70.2, 184, 0.8, '#CBD1DA');
      for (let x = -88; x < 88; x += 4) { if (Math.abs(x) < 34) continue; R(c, x, -79, 1.8, 6, '#FFFFFF'); } R(c, -90, -80.6, 56, 1.8, '#FFFFFF'); R(c, 34, -80.6, 56, 1.8, '#FFFFFF');
      // the arch over the line
      c.beginPath(); c.moveTo(-34, -70); c.lineTo(-34, -74); c.arc(0, -70, 37, Math.PI * 1.03, Math.PI * 1.97); c.lineTo(34, -70); c.lineTo(27, -70); c.arc(0, -70, 27, 0, Math.PI, true); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
      c.beginPath(); c.arc(0, -70, 27, Math.PI, 0); c.strokeStyle = '#D5DAE1'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.arc(0, -70, 32, Math.PI * 1.04, Math.PI * 1.96); c.strokeStyle = 'rgba(200,206,216,.7)'; c.lineWidth = 0.6; c.stroke();
      P(c, [[-3.4, -108 + 5], [3.4, -108 + 5], [2.4, -96], [-2.4, -96]], '#F4F5F7');
      if (passed) { R(c, -0.5, -116 + 6, 1, 8, '#8A7A5C'); P(c, [[0.5, -110], [12, -107], [0.5, -104]], '#F5B820'); }
    } },
    // A2 · a fortress gate in the spirit of Narikala: a gate tower with battlements between two round towers
    A2: { w: 190, h: 110, ax: 95, ay: 104, draw(c, passed) {
      E(c, 4, 1, 86, 8, 'rgba(70,50,16,.13)');
      const A = '#E3CFA0', B = '#CDB682', D = '#B39B66';
      R(c, -90, -40, 60, 40, A); R(c, 30, -40, 60, 40, A); for (let x = -90; x < 90; x += 7) { if (Math.abs(x + 2) < 30) continue; R(c, x, -45, 4, 5, A); }
      c.strokeStyle = 'rgba(150,125,70,.3)'; c.lineWidth = 0.5; c.beginPath(); for (let y = -8; y > -40; y -= 8) { c.moveTo(-90, y); c.lineTo(-30, y); c.moveTo(30, y); c.lineTo(90, y); } c.stroke();
      [-78, 78].forEach((x) => { const g = c.createLinearGradient(x - 13, 0, x + 13, 0); g.addColorStop(0, '#EAD8AC'); g.addColorStop(0.5, '#E3CFA0'); g.addColorStop(1, D); c.fillStyle = g; c.fillRect(x - 12, -62, 24, 62); for (let k = 0; k < 4; k++) R(c, x - 12 + k * 6.6, -67, 4.2, 5, k > 1 ? B : A); R(c, x - 1.4, -48, 2.8, 7, '#7E6A40'); R(c, x - 1.4, -24, 2.8, 7, '#7E6A40'); });
      R(c, -34, -76, 68, 76, A); R(c, 14, -76, 20, 76, B); for (let k = 0; k < 7; k++) R(c, -34 + k * 10.6, -82, 6, 6, k > 4 ? B : A);
      c.strokeStyle = 'rgba(150,125,70,.3)'; c.beginPath(); for (let y = -10; y > -76; y -= 9) { c.moveTo(-34, y); c.lineTo(34, y); } c.stroke();
      c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(-24, 2); c.lineTo(-24, -34); c.quadraticCurveTo(-24, -54, 0, -60); c.quadraticCurveTo(24, -54, 24, -34); c.lineTo(24, 2); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over';
      c.beginPath(); c.moveTo(-24, 0); c.lineTo(-24, -34); c.quadraticCurveTo(-24, -54, 0, -60); c.quadraticCurveTo(24, -54, 24, -34); c.lineTo(24, 0); c.strokeStyle = D; c.lineWidth = 2.4; c.stroke();
      R(c, -10, -72, 4, 6, '#7E6A40'); R(c, 6, -72, 4, 6, '#7E6A40');
      R(c, -0.5, -96, 1, 14, '#5A4735'); P(c, [[0.5, -96], [13, -93], [0.5, -90]], passed ? '#F5B820' : '#E01A3C');
    } },
    // B1 · the gate tower of Svetitskhoveli: a two-storey stone tower with blind arcading over a vaulted passage, the wall with round towers
    B1: { w: 190, h: 116, ax: 95, ay: 110, up: 4, draw(c, passed) {
      E(c, 4, 1, 86, 8, 'rgba(70,50,16,.13)');
      const A = '#EBD9A8', B = '#D8C38A', D = '#BFA76B';
      R(c, -90, -30, 62, 30, '#DFCB98'); R(c, 28, -30, 62, 30, '#DFCB98'); for (let x = -90; x < 90; x += 6) { if (Math.abs(x + 1.5) < 30) continue; R(c, x, -33.4, 3.4, 3.6, '#DFCB98'); } R(c, -90, -12, 62, 1, D); R(c, 28, -12, 62, 1, D);
      [-80, 80].forEach((x) => { const g = c.createLinearGradient(x - 10, 0, x + 10, 0); g.addColorStop(0, '#F1E2B6'); g.addColorStop(1, D); c.fillStyle = g; c.fillRect(x - 10, -46, 20, 46); P(c, [[x - 12, -46], [x + 12, -46], [x, -62]], '#B5533C'); P(c, [[x, -46], [x + 12, -46], [x, -62]], '#96412E'); R(c, x - 1.2, -34, 2.4, 6, '#8E7748'); });
      R(c, -32, -84, 64, 84, A); R(c, 15, -84, 17, 84, B); R(c, -34, -46, 68, 2.6, D);
      for (let i = 0; i < 5; i++) { const x = -27 + i * 11; c.beginPath(); c.moveTo(x, -50); c.lineTo(x, -70 - (i === 2 ? 5 : i % 2 ? 2 : 0)); c.arc(x + 4, -70 - (i === 2 ? 5 : i % 2 ? 2 : 0), 4, Math.PI, 0); c.lineTo(x + 8, -50); c.strokeStyle = D; c.lineWidth = 1; c.stroke(); }
      arch(c, -2, -52, 4, 10, '#7E6A40'); E(c, -16, -40, 2, 1.6, D); E(c, 16, -40, 2, 1.6, D);
      P(c, [[-36, -84], [36, -84], [0, -100]], '#B5533C'); P(c, [[0, -84], [36, -84], [0, -100]], '#96412E');
      c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(-23, 2); c.lineTo(-23, -18); c.arc(0, -18, 23, Math.PI, 0); c.lineTo(23, 2); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over';
      c.beginPath(); c.moveTo(-23, 0); c.lineTo(-23, -18); c.arc(0, -18, 23, Math.PI, 0); c.lineTo(23, 0); c.strokeStyle = D; c.lineWidth = 2.4; c.stroke();
      R(c, -0.5, -110 + 4, 1, 8, '#C68F10'); R(c, -2.2, -104, 4.4, 1, '#C68F10');
      if (passed) { P(c, [[-34, -84], [-22, -84], [-28, -74]], '#F5B820'); P(c, [[22, -84], [34, -84], [28, -74]], '#F5B820'); }
    } },
    // B2 · the bell tower of the Gergeti Trinity: a belfry on a cubic base, the way into the yard goes through the base
    B2: { w: 170, h: 132, ax: 85, ay: 126, up: 6, draw(c, passed) {
      E(c, 4, 1, 70, 8, 'rgba(70,50,16,.13)');
      const A = '#BDB8AC', B = '#A29D91', D = '#7F7A70';
      R(c, -80, -22, 50, 22, '#AFAA9E'); R(c, 30, -22, 50, 22, '#AFAA9E'); R(c, -80, -24, 50, 3, '#C6C1B5'); R(c, 30, -24, 50, 3, '#C6C1B5');
      c.strokeStyle = 'rgba(90,85,75,.28)'; c.lineWidth = 0.5; c.beginPath(); for (let y = -6; y > -22; y -= 6) { c.moveTo(-80, y); c.lineTo(-30, y); c.moveTo(30, y); c.lineTo(80, y); } c.stroke();
      R(c, -34, -66, 68, 66, A); R(c, 14, -66, 20, 66, B); R(c, -36, -68, 72, 3, '#C6C1B5');
      c.beginPath(); for (let y = -8; y > -66; y -= 8) { c.moveTo(-34, y); c.lineTo(34, y); } c.stroke();
      R(c, -18, -98, 36, 30, '#C6C1B5'); R(c, 8, -98, 10, 30, B); arch(c, -10, -70, 20, 24, '#4A463F'); R(c, -20, -70, 40, 2, D);
      P(c, [[-22, -98], [22, -98], [0, -120]], '#8C8F8E'); P(c, [[0, -98], [22, -98], [0, -120]], '#6E7272'); R(c, -0.5, -127, 1, 7, '#C68F10'); R(c, -2.2, -125, 4.4, 1, '#C68F10');
      P(c, [[-3, -76], [3, -76], [1.8, -84], [-1.8, -84]], passed ? '#F5B820' : '#C68F10'); E(c, 0, -75.4, 1.3, 1.3, '#8E6608'); R(c, -0.3, -92, 0.6, 8, '#5A4735');
      c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(-23, 2); c.lineTo(-23, -20); c.arc(0, -20, 23, Math.PI, 0); c.lineTo(23, 2); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over';
      c.beginPath(); c.moveTo(-23, 0); c.lineTo(-23, -20); c.arc(0, -20, 23, Math.PI, 0); c.lineTo(23, 0); c.strokeStyle = D; c.lineWidth = 2.4; c.stroke();
    } },
  };
}
