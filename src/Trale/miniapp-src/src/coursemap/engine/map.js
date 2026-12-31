// «Путешествие по Грузии», четыре цветные линии: карта курса. Перенесено из прототипа motion-lab
// (lab/tralebot/course/24-map-lines/main.js) как самостоятельный модуль без React: один холст + DOM-таблички.
//   createCourseMap(root, { line, stats, sound, startAt, street, onOpen(house), onEvent(name, stationId), onSound(on) })
//     -> { update(line, {animate}), setStats({streak, xp}), pause(), resume(), destroy(), hooks, celebrate(code), passedExams(), lab? }
//   opts.exams — codes of the exams that can be taken now; the board of such an arch has a button, it calls opts.onExam(code).
// Весь мир рисуется на ОДНОМ холсте самодельной наклонной камерой: неподвижное — спрайты, нарисованные один раз (art.js),
// кадр только проецирует и раскладывает их. Через WebGL (gl.js) — одним вызовом; без него тот же рисунок на 2D-холсте.
import { spring, lerp, clamp, range, reducedMotion } from './kit.js';
import * as art from './art.js';
import { createSound } from './sound.js';
import * as STREET from './street.js';
import { createGL, rgba, white, WHITE } from './gl.js';
import { stationArt } from '../stationArt';
import './map.css';

// Служебные возможности стенда (сдача рубежа кнопкой): только в сборке с VITE_COURSE_LAB=1, в прод-сборку не попадают.
const LAB = import.meta.env.VITE_COURSE_LAB === '1';
const left = (s) => s.total - s.done;
// a station without lessons of its own lives by the themes on its street: its progress is their lessons
const themes = (d) => [d.exits.reduce((q, x) => q + x.done, 0), d.exits.reduce((q, x) => q + x.total, 0)];
const frac = (d) => { if (d.state === 'open') return d.done / d.total; const [a, b] = themes(d); return left(d) === 0 ? 1 : b ? a / b : 0; };
const plural = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'урок' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'урока' : 'уроков');
// lessons of OPEN stations left before the exam `code`
const toExam = (L, code) => { let n = 0; for (const s of L) { if (s.kind === 'exam') { if (s.code === code) return n; n = 0; } else if (s.kind === 'station' && s.state === 'open') n += left(s); } return n; };
// passing an exam closes every station before it (the stand only)
const pass = (L, code) => { for (const s of L) { if (s.kind === 'station') { s.done = s.total; s.lessons.forEach((l) => { l.passed = true; }); } if (s.kind === 'exam') { s.passed = true; if (s.code === code) return; } } };
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const TEMPLATE = `
<div class="cm-scroller" data-cm="scroller"><section class="cm-scene" data-cm="scene"><div class="cm-stage">
  <div class="cm-view" data-cm="view"><canvas data-cm="cv"></canvas><div class="cm-labs" data-cm="labs"></div></div>
  <div class="cm-xstreet" data-cm="xstreet" hidden></div>
  <header class="cm-head" data-cm="head"><div><h1>Курс</h1><p data-cm="goal"></p></div><div data-cm="stats"></div></header>
  <button class="cm-snd" data-cm="snd" type="button" aria-label="Звук" aria-pressed="true"><i><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8v4h2.8l3.7 3V5L6.3 8z" fill="currentColor"/><path class="cm-on" d="M13 7.5a3.5 3.5 0 0 1 0 5M15.2 5.2a6.6 6.6 0 0 1 0 9.6"/><path class="cm-x" d="M13.2 7.8l4 4.4M17.2 7.8l-4 4.4"/></svg></i></button>
  <div class="cm-fete" data-cm="fete" hidden></div>
  <div class="cm-dock" data-cm="dock"><div class="cm-board" data-cm="board" data-testid="course-map-board">
    <div class="cm-nm"><span class="cm-bic" data-cm="bic"></span><span class="cm-big" data-cm="bbig"></span><small data-cm="bru"></small></div>
    <p class="cm-can" data-cm="bcan"></p>
    <button class="cm-go" data-cm="bgo" data-testid="course-map-go" type="button"><i class="cm-fill" data-cm="bfill"></i><span class="cm-t" data-cm="bt"></span><span class="cm-n" data-cm="bn"></span></button>
  </div></div>
</div></section></div>`;

export function createCourseMap(root, opts = {}) {
const REDUCED = reducedMotion();
root.classList.add('cm-root'); root.classList.toggle('cm-reduced', REDUCED);
root.innerHTML = TEMPLATE;
const $ = (id) => root.querySelector(`[data-cm="${id}"]`);
const scroller = $('scroller'), scene = $('scene'), view = $('view'), cv = $('cv'), labs = $('labs');
// listeners outside the root (window, document) are remembered and taken off in destroy()
const offs = []; const listen = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)); };
let dead = false;
const emit = (name, n, extra) => { try { if (opts.onEvent) opts.onEvent(name, n ? n.id : null, extra); } catch (e) { /* analytics never breaks the map */ } };
const sound = createSound(); sound.setOn(opts.sound !== false);
const step = (s, dt) => { if (REDUCED) { s.value = s.target; s.velocity = 0; } else s.step(dt); return s.value; };
const wait = (ms) => new Promise((r) => setTimeout(r, REDUCED ? 0 : ms));
const rnd = art.rng(11);

// ---- the camera: the ground is tilted away, the horizon sits at HOR px, the point under the lens at PIV px
const TH0 = 55 * Math.PI / 180, PERSP = 600;
let HOR = 150, PIV = 430, OY = HOR + PERSP * Math.cos(TH0) / Math.sin(TH0);   // set for the real screen in resize()
let VW = 390, VH = 784, CH = 784, CX = 195, DPR = 2;
const QS = new URLSearchParams(location.search);
// Where the «GPU» is really software (no video card for the page: some webviews, remote desktops, test browsers), a GPU canvas
// is several times slower than plain CPU painting. Ask once, and paint on the CPU there. ?cpu / ?gpu force either way.
const SOFT_GL = QS.has('cpu') || (!QS.has('gpu') && (() => { try { const g = document.createElement('canvas').getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info'), r = e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; const l = g && g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return /swiftshader|llvmpipe|software/i.test(r); } catch (e) { return false; } })());
const ctx = cv.getContext('2d', { alpha: false, willReadFrequently: SOFT_GL });
// The map is painted through WebGL (gl.js): all sprites sit in a few atlas textures and a frame is one draw call, so the main
// thread only projects. Without WebGL (or when its context is lost) the plain 2D canvas paints the very same picture. ?2d forces it.
let G = null;
const cvg = document.createElement('canvas'); cvg.dataset.cm = 'cvgl'; cvg.style.cssText = 'position:absolute;left:0;top:0;display:block';
if (!QS.has('2d')) { G = createGL(cvg, QS.has('msaa')); if (G) { cv.parentNode.insertBefore(cvg, cv); cv.style.display = 'none'; } }
function dropGL() { if (!G) return; G = null; cvg.remove(); cv.style.display = ''; resize(); }
const cam = { f: 0, x: 0, zoom: 0, cos: Math.cos(TH0), sin: Math.sin(TH0) };
let px = 0, py = 0, ps = 0;                                // the last projected point and its scale
function proj(x, f, z) {
  const df = f - cam.f, d = PERSP + df * cam.sin - z * cam.cos - cam.zoom;
  if (d < 110) return false;
  ps = PERSP / d; px = CX + (x - cam.x) * ps; py = OY + (PIV - df * cam.cos - z * cam.sin - OY) * ps;
  return true;
}
function resize() {
  VW = scroller.clientWidth || 390; VH = scroller.clientHeight || 784; CH = VH; CX = VW / 2;
  root.style.setProperty('--cm-h', `${VH}px`);
  // the horizon sits under the header (lower when Telegram's own buttons take the top), the lens point at 62% of the way to the board
  const safeT = parseFloat(getComputedStyle(head).paddingTop) || 0;
  HOR = 150 + Math.min(safeT, 80); PIV = Math.round(HOR + 0.62 * (CH - 178 - HOR)); OY = HOR + PERSP * Math.cos(TH0) / Math.sin(TH0);
  BASE_DPR = Math.min(+QS.get('dpr') || 3, window.devicePixelRatio || 1); rescale();
}
// the size of the drawing buffer: full when the map stands, coarser while it flies if the device asked for it (see the fuses in frame())
function rescale() {
  DPR = BASE_DPR * QUALITY * scaleNow;
  if (G) G.resize(VW, CH, DPR); else { cv.width = Math.round(VW * DPR); cv.height = Math.round(CH * DPR); cv.style.width = `${VW}px`; cv.style.height = `${CH}px`; }
  skyG = null; dirty = true;
}
let skyG = null, fogG = null, dirty = true, QUALITY = 1, slowN = 0, slowMs = 0, BASE_DPR = 2;
// MQ: how coarse the buffer may get WHILE SOMETHING MOVES (1 → 0.75 → 0.625 → 0.5). It starts full and only goes down when the
// device shows it cannot keep up (the fuse in frame()); a standing map is never touched.
// Where the «video card» is software (SOFT_GL) every pixel is filled and copied by the processor: there it starts two steps down.
// CAD: the screen's own frame interval, learnt while the map stands (then a frame costs next to nothing, so its interval is the
// display's). Power saving (iOS Low Power Mode and the like) caps a page at 30 frames a second: 33 ms is then the norm, not a
// slow device, and must not make the picture coarser. The fuses below count «slow» against CAD, not against 60 Hz.
let CAD = 16.7, cadN = 0;
const MQ0 = +QS.get('mq') || (SOFT_GL ? 0.625 : 1);
let MQ = MQ0, scaleNow = 1, stillFor = 0, moveN = 0, moveMs = 0, skipN = 0, lastT = 0, pendR = false, moveLong = 0, badWin = 0;
const XFAR = +QS.get('far') || 1750;

// ---- the line: x across, f forward (away from the viewer). It slaloms between stations; exam gates stand in the middle.
const L = opts.line;
const SX = 64, STEP = 300, SUB = 220, RAD = 30, K = 2.4;   // K ground units fly by per scrolled px
// a station of the programme may come as several stops (line.ts): its stops stand closer together (SUB) than two stations (STEP)
const progOf = (d) => (d.kind === 'station' ? d.program || d.id : d.id);
const F = {}, X = {};
{ let f = 0, side = -1; L.forEach((d, i) => { if (i) f += d.kind === 'exam' || L[i - 1].kind === 'exam' ? STEP + 20 : progOf(d) === progOf(L[i - 1]) ? SUB : STEP; if (i === 1) f -= 40; F[d.id] = f; X[d.id] = d.kind === 'station' ? side * SX : 0; if (d.kind === 'station') side = -side; }); }
// The scenery (sights, the sea, the river, the avenues) was placed by hand for one stop per station, 300 apart. With more stops
// the line is longer: WF takes a place of that hand-made layout to the real line, piecewise between the stations and the arches.
const WF = (() => {
  const a = [[0, 0]]; let f0 = 0, i = 1;
  while (i < L.length) {
    const d = L[i], g = progOf(d); let j = i, sum = 0;
    while (j < L.length && progOf(L[j]) === g) { sum += F[L[j].id]; j++; }
    f0 += d.kind === 'exam' || L[i - 1].kind === 'exam' ? STEP + 20 : STEP; if (i === 1) f0 -= 40;
    a.push([f0, sum / (j - i)]); i = j;
  }
  return (f) => { if (f <= a[0][0]) return f - a[0][0] + a[0][1]; for (let k = 1; k < a.length; k++) if (f <= a[k][0]) return lerp(a[k - 1][1], a[k][1], (f - a[k - 1][0]) / (a[k][0] - a[k - 1][0])); const z = a[a.length - 1]; return f - z[0] + z[1]; };
})();
{ let i = 0; for (const d of L) { if (d.kind === 'exam') break; if (d.kind === 'station') X[d.id] = i++ % 2 ? 4 : 40; } }
const F_END = F['exam-B2'], FMIN = 0, FMAX = F_END + 120, MAXS = Math.round((FMAX - FMIN) / K);
scene.style.height = `calc(var(--cm-h, 100%) + ${MAXS}px)`;
const WP = [[0, -26]];
L.forEach((d, i) => { if (!i) return; const a = L[i - 1], xa = X[a.id], xb = X[d.id], m = (F[a.id] + F[d.id]) / 2, h = Math.abs(xb - xa) / 2; if (h) WP.push([xa, m - h], [xb, m + h]); });
WP.push([0, F_END + 420]);
const P = (() => {
  const p = [WP[0]];
  for (let i = 1; i < WP.length - 1; i++) {
    const v = WP[i], a = WP[i - 1], b = WP[i + 1];
    const ua = Math.hypot(v[0] - a[0], v[1] - a[1]), ub = Math.hypot(b[0] - v[0], b[1] - v[1]), r = Math.min(RAD, ua / 2, ub / 2);
    const p1 = [v[0] - (v[0] - a[0]) / ua * r, v[1] - (v[1] - a[1]) / ua * r], p2 = [v[0] + (b[0] - v[0]) / ub * r, v[1] + (b[1] - v[1]) / ub * r];
    for (let k = 0; k <= 10; k++) { const t = k / 10, u = 1 - t; p.push([u * u * p1[0] + 2 * u * t * v[0] + t * t * p2[0], u * u * p1[1] + 2 * u * t * v[1] + t * t * p2[1]]); }
  }
  p.push(WP[WP.length - 1]);
  const c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return { p, c };
})();
const at = (u) => {
  const { p, c } = P; u = clamp(u, 0, c[c.length - 1]);
  let lo = 1, hi = c.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (c[mid] < u) lo = mid + 1; else hi = mid; }
  const t = (u - c[lo - 1]) / ((c[lo] - c[lo - 1]) || 1);
  return [lerp(p[lo - 1][0], p[lo][0], t), lerp(p[lo - 1][1], p[lo][1], t)];
};
const xAt = (f) => { const p = P.p; let lo = 1, hi = p.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (p[mid][1] < f) lo = mid + 1; else hi = mid; } const a = p[lo - 1], b = p[lo]; return lerp(a[0], b[0], clamp((f - a[1]) / ((b[1] - a[1]) || 1))); };
const sOf = (x, f) => { let best = 0, bd = 1e9; for (let i = 1; i < P.p.length; i++) { const a = P.p[i - 1], b = P.p[i], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (f - a[1]) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(a[0] + dx * t - x, a[1] + dy * t - f); if (d < bd) { bd = d; best = P.c[i - 1] + Math.hypot(dx, dy) * t; } } return best; };
// a polyline with its right-hand normals, ready to be drawn as a strip of any width
function mkPoly(pts) {
  const n = pts.length, o = { n, X: new Float32Array(n), F: new Float32Array(n), NX: new Float32Array(n), NF: new Float32Array(n), C: new Float32Array(n) };
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], df = b[1] - a[1], l = Math.hypot(dx, df) || 1; o.X[i] = pts[i][0]; o.F[i] = pts[i][1]; o.NX[i] = df / l; o.NF[i] = -dx / l; if (i) o.C[i] = o.C[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); }
  return o;
}
const S_TOTAL = P.c[P.c.length - 1];
const LINE_PL = mkPoly(Array.from({ length: Math.ceil(S_TOTAL / 8) + 1 }, (_, i) => at(Math.min(S_TOTAL, i * 8))));

// ---- nodes
const N = {}, nodes = [];
L.forEach((d) => {
  const n = { d, id: d.id, x: X[d.id], f: F[d.id], s: sOf(X[d.id], F[d.id]), bump: spring(0, { stiffness: 320, damping: 9 }), p: spring(d.kind === 'station' ? frac(d) : 0, { stiffness: 210, damping: 9 }), near: false, items: [] };
  N[d.id] = n; nodes.push(n);
});
const stations = nodes.filter((n) => n.d.kind === 'station'), exams = nodes.filter((n) => n.d.kind === 'exam');
const sStart = N.start.s;
const isOpen = (n) => n.d.kind === 'station' && n.d.state === 'open';
exams.forEach((n, i) => { n.lvl = i; n.code = n.d.code; });
// the four stretches of the journey: Batumi by the sea → Tbilisi → Mtskheta and Kutaisi → the mountains
const ZB = exams.map((n) => n.f + 70), zoneOf = (f) => (f < ZB[0] ? 0 : f < ZB[1] ? 1 : f < ZB[2] ? 2 : 3);
const GROUND = ['#F5EDD9', '#F3EBD9', '#EFEDD4', '#E7ECD6'];
// the four lines: sea navy in Batumi, metro ruby in Tbilisi, a calm green to Mtskheta and Kutaisi, deep gold in the mountains.
// The colour changes in the arch of an exam (a transfer). `edge`: the thin contour of the pale, not yet travelled track.
const SEG = [
  { c: '#1B5FB0', deep: '#0E3F7D', mid: '#164F96', light: '#7DB4EE', fill: '#3A7FCC', btn: '#082A55', edge: 'rgba(27,95,176,.42)', track: '#F6F7F4' },
  { c: '#E01A3C', deep: '#980D22', mid: '#C4142F', light: '#FF8097', fill: '#F2566F', btn: '#6F0A1A', edge: 'rgba(224,26,60,.4)', track: '#FCF6EE' },
  { c: '#2E8B62', deep: '#1D6345', mid: '#26775A', light: '#8AD3AE', fill: '#4FAE83', btn: '#124530', edge: 'rgba(46,139,98,.45)', track: '#F8F8EC' },
  { c: '#C68F10', deep: '#8E6608', mid: '#AA7A0C', light: '#FCD76D', fill: '#FCD76D', btn: '#6A4B04', edge: 'rgba(198,143,16,.55)', track: '#FBF7E6' },
];
const SR = SEG.map((_, i) => [i ? exams[i - 1].s : 0, i < 3 ? exams[i].s : S_TOTAL]);
const segOfS = (s) => (s < SR[0][1] ? 0 : s < SR[1][1] ? 1 : s < SR[2][1] ? 2 : 3);

// ---- water: the Black Sea on the left of Batumi, the Mtkvari on the right of Tbilisi
// (24) the Batumi line runs over the water: the shore is on the right of it, and just before the white colonnade of A1 the
// shore sweeps left across the line — the boat lands there and the metro goes on.
const BAY_A = F['exam-A1'] - 82, BAY_B = F['exam-A1'] + 2;
const coastX = (f) => { const w = 7 * Math.sin(f / 130) + 4 * Math.sin(f / 47), t = clamp((f - BAY_A) / (BAY_B - BAY_A)), u = t * t * (3 - 2 * t); return lerp(92 + w, -330 + w, u) - (f > BAY_B ? ((f - BAY_B) / 9) ** 2 : 0); };
const SEA_END = WF(1640), COAST = mkPoly(Array.from({ length: Math.ceil((SEA_END + 20 + 740) / 8) + 1 }, (_, i) => { const f = -740 + i * 8; return [coastX(f), f]; }));
// where the line comes ashore
const SHORE_S = (() => { const { X: lx, F: lf, C, n } = LINE_PL; for (let i = 0; i < n; i++) if (lf[i] > 400 && lx[i] > coastX(lf[i]) + 3) return C[i]; return 0; })();
const RIVER_PTS = (() => {
  const q = [[640, 1270], [520, 1300], [330, 1390], [212, 1500], [190, 1650], [192, 1850], [198, 2050], [220, 2220], [330, 2350], [560, 2430], [700, 2450]].map(([x, f]) => [x, WF(f)]), out = [];
  for (let i = 1; i < q.length - 2; i++) for (let k = 0; k < 10; k++) { const t = k / 10, p0 = q[i - 1], p1 = q[i], p2 = q[i + 1], p3 = q[i + 2], cr = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t); out.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]); }
  return out;
})();
const RIVER = mkPoly(RIVER_PTS);
const RIV_A = WF(1220), RIV_B = WF(2500), RIV_DA = WF(1250), RIV_DB = WF(2470);
const riverDist = (x, f) => { if (f < RIV_A || f > RIV_B) return 1e9; let m = 1e9; for (const [rx, rf] of RIVER_PTS) { const d = Math.hypot(rx - x, rf - f); if (d < m) m = d; } return m; };

// ---- the sights (each is a toy) and where they stand
// The places are given for one stop per station (see WF): a new station moves everything behind it 300 further. The Svan towers stand
// right behind the arch of B1, Gergeti before the arch of B2 (moved when «Нравится и нужно» and «Читаю настоящее» joined the line).
const LETTERS = [...new Set(L.flatMap((d) => [d.ka || '', ...(d.exits || []).map((x) => x.ka)]).join('').replace(/\s/g, ''))];
const LM = art.landmarks(LETTERS), GATES = art.gates();
const SIGHTS = [
  ['alphabet', 150, 410, 24], ['wheel', 160, 708, 44], ['alinino', 150, 990, 30],
  ['tower', -206, 1690, 92], ['bridge', 190, 1640, 0], ['baths', -158, 1945, 50], ['narikala', -208, 2265, 96],
  ['sveti', -170, 2905, 80], ['jvari', 206, 2890, 92], ['bagrati', 206, 3205, 92],
  ['svan', -164, 3845, 66], ['gergeti', 212, 4750, 112],
].map(([id, x, f, r]) => ({ id, x, f: WF(f), r, lm: LM[id], st: { t: -1, a: 0, w: 0 }, sp: null }));
const toys = Object.fromEntries(SIGHTS.map((s) => [s.id, s]));
const boat = { id: 'boat', x: -330, f: WF(520), st: { t: -1 }, sp: art.boatSprite(true) };
toys.boat = boat;

// ---- the town: a street grid of houses and trees. Everything is a sprite; `q` is the station whose lessons colour it.
const statics = [];                                         // {f, x, sp, ...} drawn far to near
const HOUSES = [
  { pals: [{ wall: '#FFFFFF', side: '#E4E0D3', roof: '#E8604F', roofS: '#C74A3C', acc: '#1B5FB0', door: '#0E3F7D' }, { wall: '#F9DDE2', side: '#E7BCC5', roof: '#C9485B', roofS: '#A6384A', acc: '#FFFFFF', door: '#A61026' }, { wall: '#FBE9B5', side: '#E8CF8C', roof: '#E8604F', roofS: '#C74A3C', acc: '#C68F10', door: '#8E6608' }, { wall: '#DCEBFA', side: '#B4CCE8', roof: '#F4F6F9', roofS: '#C9D3E0', acc: '#1B5FB0', door: '#0E3F7D', trim: '#FFFFFF' }],
    shapes: [[30, 20, 24, 'gable', 1, 3, { chimney: true }], [34, 33, 24, 'hip', 2, 3, { balcony: true }], [36, 26, 26, 'gable', 2, 3, { awning: true }], [30, 56, 26, 'flat', 5, 3, { block: true }, 3], [30, 74, 26, 'flat', 7, 3, { block: true }, 3], [32, 30, 24, 'flat', 2, 3, { balcony: true }]], tree: ['palm', 'palm', 'round'] },
  { pals: [{ wall: '#F6D2B0', side: '#E2B48E', roof: '#C8553D', roofS: '#A8432F', acc: '#1B5FB0', door: '#5A4735' }, { wall: '#FBF0D2', side: '#E7D5A8', roof: '#B5533C', roofS: '#96412E', acc: '#A61026', door: '#5A4735' }, { wall: '#CFE0F3', side: '#A9C2E0', roof: '#C8553D', roofS: '#A8432F', acc: '#FFFFFF', door: '#0E3F7D' }, { wall: '#F7D4DB', side: '#E6AEB9', roof: '#B5533C', roofS: '#96412E', acc: '#3A7FCC', door: '#5A4735' }],
    shapes: [[32, 30, 24, 'gable', 2, 3, { balcony: true }], [36, 34, 26, 'hip', 2, 4, { balcony: true }], [28, 22, 22, 'gable', 1, 3, { chimney: true }], [34, 44, 24, 'gable', 3, 3, { balcony: true }], [30, 32, 24, 'hip', 2, 3, { balcony: true, chimney: true }]], tree: ['round', 'round', 'cypress'] },
  { pals: [{ wall: '#EFDFB2', side: '#D9C58E', roof: '#B5533C', roofS: '#96412E', acc: '#8E6B4A', door: '#5A4735' }, { wall: '#FFFDF6', side: '#E6DFCC', roof: '#C8553D', roofS: '#A8432F', acc: '#8E6B4A', door: '#5A4735' }, { wall: '#F3E3C0', side: '#DDC99C', roof: '#A8432F', roofS: '#8C3524', acc: '#8E6B4A', door: '#5A4735' }],
    shapes: [[30, 18, 24, 'gable', 1, 3, { chimney: true }], [34, 26, 24, 'hip', 2, 3, { balcony: true }], [28, 20, 22, 'gable', 1, 2, {}], [32, 24, 24, 'gable', 2, 3, { chimney: true }]], tree: ['cypress', 'round', 'cypress'] },
  { pals: [{ wall: '#D9D3C4', side: '#BDB6A6', roof: '#6E7A86', roofS: '#56616C', acc: '#8E6B4A', door: '#5A4735' }, { wall: '#E6D5B5', side: '#CDB98F', roof: '#7E7668', roofS: '#655E52', acc: '#8E6B4A', door: '#5A4735' }],
    shapes: [[30, 16, 24, 'gable', 1, 2, { chimney: true }], [26, 22, 22, 'gable', 2, 2, {}], [32, 18, 24, 'gable', 1, 3, { chimney: true }]], tree: ['pine', 'pine', 'pine'] },
];
const spCache = new Map();
const cached = (key, make) => { let v = spCache.get(key); if (!v) { v = make(); spCache.set(key, v); } return v; };
// every house and tree comes as four sprites: clay / coloured, and both mirrored (the side wall always looks to the line)
const houseSet = (z, si, pi) => cached(`h${z}.${si}.${pi}`, () => {
  const sh = HOUSES[z].shapes[si], o = { w: sh[0], h: sh[1], d: sh[2], roof: sh[3], floors: sh[4], cols: sh[5], ...sh[6], seed: si + pi };
  const clay = art.house(o), col = art.house({ ...o, pal: HOUSES[z].pals[sh[7] ?? pi] });
  return { clay, col, clayM: art.mirror(clay), colM: art.mirror(col), w: o.w, h: o.h };
});
const treeSet = (kind, v) => cached(`t${kind}${v}`, () => ({ clay: art.tree(kind, false, v), col: art.tree(kind, true, v) }));
const gateOf = (f) => exams.find((n) => Math.abs(n.f - f) < 52);
function free(x, f, r) {
  if (f < SEA_END && x < coastX(f) + 26 + r) return false;
  if (riverDist(x, f) < 46 + r) return false;
  if (Math.abs(x) < 108 + r && gateOf(f)) return false;
  for (const s of SIGHTS) if (s.r && Math.hypot(s.x - x, (s.f - f) * 1.15) < s.r + r) return false;
  return true;
}
const COLS = [150, 196, 262, 310, 362, 424, 490], ROW = 58, AVE = 229, AVE_A = WF(1250), AVE_B = WF(2500), AVE_C = WF(1500);
const streets = [];                                         // cross streets {f, x0, x1}
{
  const DROP = [0.1, 0.08, 0.3, 0.56];
  for (let r = -8; r * ROW < F_END + 460; r++) {
    const f0 = r * ROW, z = zoneOf(f0);
    if (((r % 3) + 3) % 3 === 1) { const fs = f0 + ROW / 2, x0 = fs < SEA_END ? Math.max(-560, coastX(fs) + 30) : -560, rd = riverDist(300, fs) < 400 ? RIVER_PTS.reduce((b, p) => (Math.abs(p[1] - fs) < Math.abs(b[1] - fs) ? p : b))[0] - 44 : 560; if (x0 < 100) streets.push({ f: fs, x0, x1: Math.min(560, rd) }); }
    for (const side of [-1, 1]) COLS.forEach((cx, ci) => {
      const x = side * (cx + (rnd() - 0.5) * 8), f = f0 + (rnd() - 0.5) * 9, u = rnd(), v = rnd(), w = rnd();
      if (u < DROP[z] + (ci > 4 ? 0.3 : 0) || !free(x, f, 20)) return;
      if (v < 0.15) {                                       // a little park instead of a house
        for (let k = 0; k < 2; k++) { const kind = HOUSES[z].tree[(r + k + ci + 99) % 3], t = treeSet(kind, (r + ci + k + 99) % 3); statics.push({ kind: 'b', x: x + (k ? 11 : -9), f: f + (k ? 6 : -5), sp: t.clay, spC: t.col, on: false, t0: -1, tree: true }); }
        return;
      }
      const shapes = HOUSES[z].shapes; let si = Math.floor(w * shapes.length);
      if (shapes[si][6].block && cx < 250) si = 0;           // towers stand back from the line
      const set = houseSet(z, si, Math.floor(rnd() * HOUSES[z].pals.length)), m = side > 0;
      statics.push({ kind: 'b', x, f, sp: m ? set.clayM : set.clay, spC: m ? set.colM : set.col, on: false, t0: -1, hw: set.w, hh: set.h });
    });
  }
  // trees along the boulevards on both sides of the line, palms in Batumi, pines in the mountains
  for (let f = -230, i = 0; f < F_END + 380; f += 43, i++) for (const side of [-1, 1]) {
    const x = side * (112 + rnd() * 14), z = zoneOf(f);
    if (!free(x, f, 6) || Math.abs(xAt(f) - x) < 40 || rnd() < (z === 3 ? 0.3 : 0.08)) continue;
    const t = treeSet(HOUSES[z].tree[i % 3], i % 3);
    statics.push({ kind: 'b', x, f, sp: t.clay, spC: t.col, on: false, t0: -1, tree: true });
  }
  // soft hills far from the line; higher and snow-capped towards the mountains
  const HP = [[['#EFE6CC', '#E2D6B4', '#D2C59E']], [['#E3E8CC', '#CBD6AE', '#B6C598'], ['#EBE2C6', '#DACDA8', '#C8BA92']], [['#DCE6C6', '#C2D2A6', '#AEC293']], [['#D5E0C4', '#B9CBA4', '#9FB58E'], ['#DAD8CC', '#C0BDAE', '#A6A394']]];
  for (let f = -150, i = 0; f < F_END + 900; f += 210, i++) for (const side of [-1, 1]) {
    const z = zoneOf(f), x = side * (600 + rnd() * 240), w = 240 + rnd() * 160, h = [50, 74, 100, 170][z] * (0.7 + rnd() * 0.6);
    if (f < SEA_END && side < 0) { rnd(); continue; }
    const pal = HP[z][i % HP[z].length];
    statics.push({ kind: 'd', x, f, far: true, sp: art.hill(Math.round(w), Math.round(h), 7 + i * 3 + (side > 0 ? 1 : 0), pal, z === 3 ? 0.32 : 0) });
  }
  for (let i = 0; i < 7; i++) { const f = ZB[2] + 60 + i * 150, side = i % 2 ? 1 : -1; statics.push({ kind: 'd', x: side * (470 + rnd() * 60), f, far: true, sp: art.hill(250, 130 + Math.round(rnd() * 60), 60 + i, ['#DAD8CC', '#BDBAAA', '#A3A091'], 0.36) }); }
  // the beach: umbrellas on the sand, small sails out at sea
  const UMB = ['#E01A3C', '#F5B820', '#1B5FB0', '#FFFFFF'].map((c) => art.umbrella(c));
  for (let f = -120, i = 0; f < WF(1040); f += 52, i++) { if (rnd() < 0.3) continue; statics.push({ kind: 'd', x: coastX(f) + 7 + rnd() * 9, f, sp: UMB[i % 4] }); }
  const sail = art.boatSprite(false); [[-300, 150], [-440, 860], [-270, 1160], [-520, 420]].forEach(([x, f], i) => statics.push({ kind: 'd', x, f: WF(f), sp: sail, bob: i + 1 }));
}
// every house and tree belongs to the station of its stretch that is nearest; nearest ones bloom first
{
  const lvlOfF = (f) => { let k = 0; exams.forEach((e) => { if (f > e.f) k++; }); return Math.min(k, 3); };
  stations.forEach((n) => { n.lvl = lvlOfF(n.f); });
  statics.forEach((it) => {
    if (it.kind !== 'b') return;
    const lv = lvlOfF(it.f); let best = null;
    stations.forEach((n) => { if (n.lvl === lv && (!best || Math.abs(n.f - it.f) < Math.abs(best.f - it.f))) best = n; });
    it.q = best; it.dist = Math.hypot(it.x - best.x, (it.f - best.f) * 1.4); best.items.push(it);
  });
  stations.forEach((n) => { n.items.sort((a, b) => a.dist - b.dist); });
}
// ---- a station the learner is at work on right now: started and not finished. Not started: a quiet pale quarter.
// At work: part of the quarter in colour, the arc on its puck. Done: all in colour. No builders, cranes or scaffolding.
const inWork = (n) => { const d = n.d, [a, b] = themes(d); return isOpen(n) ? left(d) > 0 && (d.done > 0 || a > 0) : left(d) > 0 && a > 0 && a < b; };
stations.forEach((n) => { n.work = inWork(n); });
// stations, gates and sights are drawn in the same far-to-near order as the houses
const PX = 44;
stations.forEach((n) => { const dir = n.lvl === 0 || n.x < 0 ? 1 : -1; n.dir = dir; n.px = n.x + dir * PX; statics.push({ kind: 'S', x: n.px, f: n.f - 2, n }); });
exams.forEach((n) => { n.gate = GATES[n.code]; n.sprites = []; n.arm = spring(0, { stiffness: 190, damping: 8 }); statics.push({ kind: 'G', x: 0, f: n.f, n }); });
SIGHTS.forEach((s) => statics.push({ kind: 'L', x: s.x, f: s.f, s, far: s.lm.h > 150 }));
statics.sort((a, b) => b.f - a.f);
const gateSprite = (n) => { const k = n.d.passed ? 1 : 0; if (!n.sprites[k]) n.sprites[k] = art.sprite(n.gate.w, n.gate.h + (n.gate.up || 0), n.gate.ax, n.gate.ay + (n.gate.up || 0), (c) => n.gate.draw(c, !!k)); return n.sprites[k]; };
const sightSprite = (s) => s.sp || (s.sp = art.sprite(s.lm.w, s.lm.h, s.lm.ax, s.lm.ay, (c) => s.lm.stat(c)));

// ---- little cars on the cross streets
const TINY = [['#E01A3C'], ['#F5B820'], ['#1B5FB0'], ['#FFFFFF', '#E9E0CC'], ['#3A7FCC']].map(([c, r]) => { const s = art.tinyCar(c, r); return [s, art.mirror(s)]; });
const traffic = [];
streets.forEach((st, i) => { for (const side of [-1, 1]) { const a = side < 0 ? Math.max(st.x0, -520) : 128, b = side < 0 ? -128 : Math.min(st.x1, 520); if (b - a < 120 || (i + (side > 0 ? 1 : 0)) % 2) continue; traffic.push({ f: st.f - 3, a, b, v: 22 + rnd() * 20, ph: rnd() * 100, sp: TINY[(i + (side > 0 ? 2 : 0)) % 5], x: 0, dir: 1 }); } });

// ---- garlands: strings of bulbs and flags over every street of a stretch; they hang once its exam is passed
const garlands = [];
{
  let from = -10;
  exams.forEach((e) => {
    let k = 0, prevL = null, prevR = null;
    for (let f = from + 46; f < e.f - 56; f += 62, k++) {
      const gc = (ff) => Math.max(xAt(ff), ff < SEA_END ? coastX(ff) + 58 : -1e9), wet = gc(f) > xAt(f) + 1, hw = wet ? 36 : 74, xl = gc(f) - hw, xr = gc(f + 22) + hw, gl = [xl, f, 30], gr = [xr, f + 22, 30];
      garlands.push({ a: gl, b: gr, lvl: e.lvl, f: f + 11, n: 8, sag: 9, flags: false, post: true, t0: 0, ph: k });
      if (prevL) garlands.push({ a: prevL, b: gl, lvl: e.lvl, f: f - 20, n: 6, sag: 7, flags: true, t0: 0, ph: k + 3 }, { a: prevR, b: gr, lvl: e.lvl, f: f - 9, n: 6, sag: 7, flags: true, t0: 0, ph: k + 5 });
      // from the posts out to the houses, across the boulevards
      for (const [p, sgn] of [[gl, -1], [gr, 1]]) { const hx = sgn * 152, hf = p[1] + 8; if (k % 2 === (sgn > 0 ? 0 : 1) && free(hx, hf, 4)) garlands.push({ a: p, b: [hx, hf, 26], lvl: e.lvl, f: hf, n: 5, sag: 8, flags: false, t0: 0, ph: k + 7 }); }
      prevL = gl; prevR = gr;
    }
    if (prevL) garlands.push({ a: prevL, b: [-40, e.f, 62], lvl: e.lvl, f: e.f - 12, n: 6, sag: 6, flags: true, t0: 0, ph: 1 }, { a: prevR, b: [40, e.f, 62], lvl: e.lvl, f: e.f - 11, n: 6, sag: 6, flags: true, t0: 0, ph: 2 });
    from = e.f + 30;
  });
}

// ---- the name plates (DOM): they follow their place on the ground
const TICK = '<svg viewBox="0 0 24 24"><path d="M5.5 12.5l4.2 4.3L18.5 7"/></svg>';
const plates = [];
// the top of a puck stands ~40 units over the ground: a station plate hangs above it
// A station plate stands BESIDE its puck, level with its face, with a little tail pointing at it (map.css .cm-side): on the side
// away from the line, or on the other one when that side is taken. SIDE_X — from the centre of the puck to the tail, SIDE_Z — its face.
const SIDE_X = 31, SIDE_Z = 28, NEAR_PLATES = 6, TAIL = 7;
const plate = (html, x, f, z, n = null) => { const e = labs.appendChild(el(`<div class="cm-lw cm-off">${html}</div>`)); const p = { e, lab: e.firstChild, x, f, z, n, on: false, w: 0, h: 0, sx: 0, sy: 0, k: 1 }; plates.push(p); return p; };
plate('<span class="cm-lab cm-L cm-start">Старт</span>', 24, -12, 2);
// the picture of the topic: what one learns here is seen before it is read
const icon = (d) => { const a = stationArt(d); return a ? `<i class="cm-ic" aria-hidden="true">${a}</i>` : ''; };
stations.forEach((n) => {
  // Every plate reads the same way: the Russian name of the stop first (a learner does not read Georgian yet), the station's Georgian word under it.
  n.plate = plate(`<span class="cm-lab cm-L cm-st cm-side" data-st="${n.id}">${icon(n.d)}<div class="cm-tx"><b>${n.d.title}</b>${n.d.ka ? `<span class="cm-ka">${n.d.ka}</span>` : ''}</div></span>`, n.px, n.f, SIDE_Z, n);
  n.plate.side = 1; n.plate.pref = n.px >= n.x ? 1 : -1;   // the line runs through n.x: the free side of the puck is the other one
});
exams.forEach((n) => { const xf = n.lvl < 3 ? `<i class="cm-xf" aria-label="пересадка"><i style="border-color:${SEG[n.lvl].c}"></i><i style="border-color:${SEG[n.lvl + 1].c}"></i></i>` : ''; n.plate = plate(`<span class="cm-lab cm-L cm-ex"><b>${xf}Рубеж ${n.code}${TICK}</b><span></span></span>`, 40, n.f - 1, n.gate.ay - 34, n); });
// where a plate is on screen [x0, y0, x1, y1]: a station plate is centred on its anchor vertically (beside its puck), others stand on it
function plateRect(p, side = p.side, sx = p.sx, sy = p.sy) {
  const w = p.w * p.k, h = p.h * p.k;
  if (p.lab.classList.contains('cm-side')) { const t = TAIL * p.k, x0 = side > 0 ? sx + t : sx - t - w; return [x0, sy - h / 2, x0 + w, sy + h / 2]; }
  const x0 = side > 0 ? sx : side < 0 ? sx - w : sx - w / 2;
  return [x0, sy - h, x0 + w, sy];
}
const measure = () => plates.forEach((p) => { p.w = p.lab.offsetWidth; p.h = p.lab.offsetHeight; });
// an exam that can be taken right now (opts.exams — its codes); the other arches are just the border of a level
const examOpen = (d) => Array.isArray(opts.exams) && opts.exams.includes(d.code);
function paintNode(n) {
  const d = n.d;
  if (d.kind === 'station') { n.p.target = frac(d); n.work = inWork(n); }
  if (d.kind === 'exam') { n.plate.lab.classList.toggle('cm-passed', d.passed); n.plate.lab.lastChild.textContent = d.passed ? 'сдан' : examOpen(d) ? 'экзамен' : 'конец уровня'; }
}
nodes.forEach((n) => n.plate && paintNode(n));

// ---- a quarter blooms with its station: the nearest houses and trees first
function setQuarter(n, animate, now = performance.now()) {
  const d = n.d, B = n.items.length, p = d.done / d.total, target = p <= 0 ? 0 : left(d) === 0 ? B : Math.min(B - 1, Math.max(1, Math.ceil(B * Math.pow(p, 0.6))));
  let k = 0; const fresh = [];
  for (let i = 0; i < target; i++) { const it = n.items[i]; if (!it.on) { it.on = true; fresh.push(it); } }
  const gap = Math.min(80, 2000 / (fresh.length || 1));
  fresh.forEach((it) => { it.t0 = animate && !REDUCED ? now + 260 + k * gap : -1; it.spark = animate && !REDUCED; k++; });
  return k;
}
stations.forEach((n) => { setQuarter(n, false); n.feted = left(n.d) === 0; });
const ripples = [], gains = []; let pulses = 0;
function bloom(n) {                                         // back from a lesson: a ring runs out from the station and the quarter answers
  const now = performance.now(), k = setQuarter(n, true, now);
  if (!REDUCED) ripples.push({ n, t0: now + 120 }, { n, t0: now + 460 });
  sound.pop(); sound.chime(clamp(k + 2, 3, 7), n.d.n % 4, 0.1);
  n.bump.velocity += 16; pulses++; dirty = true; setReach(true);
}

// ---- how far the learner has come: the line is bright up to here and a pale planned track beyond.
// After a passed exam everything up to its arch; then the first station that is not finished, plus its share of the way to the next stop.
const reach = spring(0, { stiffness: 22, damping: 9.4 });
function reachOf() {
  let lastE = null; for (const e of exams) if (e.d.passed) lastE = e;
  const i0 = lastE ? nodes.indexOf(lastE) + 1 : 1;
  for (let i = i0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.d.kind === 'exam') return n.s - 46;               // every station is done: up to the arch
    if (left(n.d) === 0) continue;
    const p = n.d.done / n.d.total, nx = nodes[i + 1], to = nx.d.kind === 'exam' ? nx.s - 46 : nx.s;
    if (!p && i === i0 && lastE) return lastE.s + 26;       // just through the arch: the new colour has begun
    return n.s + (to - n.s) * p;
  }
  return lastE ? lastE.s + 26 : 0;
}
function setReach(animate) { reach.target = reachOf(); if (!animate || REDUCED) { reach.value = reach.target; reach.velocity = 0; } dirty = true; }
setReach(false);

// ---- header: how far the next exam is
const goal = $('goal'), goalBump = spring(0, { stiffness: 300, damping: 10 });
function paintGoal() {
  const e = exams.find((n) => !n.d.passed);
  if (!e) { goal.innerHTML = 'все рубежи <b>сданы</b>'; return; }
  const k = toExam(L, e.code), open = stations.some((n) => n.lvl === e.lvl && isOpen(n));
  goal.innerHTML = !open ? (exams[e.lvl - 1] ? `рубеж <b>${exams[e.lvl - 1].code}</b> сдан` : `дальше — рубеж <b>${e.code}</b>`) : k ? `до рубежа ${e.code} — <b>${k}</b> ${plural(k)}` : examOpen(e.d) ? `станции пройдены — сдай <b>рубеж ${e.code}</b>` : `станции до рубежа ${e.code} пройдены`;
}
paintGoal();

// ---- the board: low, so the station and the vehicle stay in view above it. A name, one line, one button with the progress inside.
const board = $('board'), bbig = $('bbig'), bru = $('bru'), bic = $('bic'), bcan = $('bcan'), bgo = $('bgo'), bfill = $('bfill'), bt = $('bt'), bn = $('bn');
const boardY = spring(260, { stiffness: 200, damping: 19 }), boardBump = spring(0, { stiffness: 300, damping: 10 }), fillS = spring(0, { stiffness: 120, damping: 13 });
let mode = 'hide', letters = [];
const PEEK = 46;
// one line about the place behind every arch: only the place itself, never who speaks which language there
const PLACE = { A1: 'Дальше Тбилиси: большой город и метро', A2: 'Дальше Мцхета и Кутаиси: старые столицы', B1: 'Дальше горы: сванские башни и перевалы', B2: 'Казбеги: конец линии, выше только горы' };
const SAY = { read: ['Читаю', 'вывески и меню без переводчика'], meet: ['Знакомлюсь', 'и называю цены без запинки'], day: ['Рассказываю', 'про своё утро по-грузински'] };
// how long the exam of an arch takes — under its button
const EXAM_TIME = { A1: 'около 10 минут', A2: 'около 25 минут', B1: 'около 35 минут', B2: 'около 40 минут' };
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const words = (acc, rest) => `<span class="cm-acc">${acc}</span> ${rest}`;
const times = (k) => `${k} ${k % 10 >= 2 && k % 10 <= 4 && (k % 100 < 12 || k % 100 > 14) ? 'раза' : 'раз'}`;
// measured again when the Georgian font arrives: before it the word is narrower and the name seems to fit
function fitRu() {
  bru.classList.remove('cm-two');
  const room = bru.getBoundingClientRect().width;
  bru.style.flex = 'none'; const full = bru.getBoundingClientRect().width; bru.style.flex = '';   // the name at its own width, not squeezed by the row
  if (full > room + 0.05) bru.classList.add('cm-two');   // even a fraction of a pixel short cuts the name with «…»
}
if (document.fonts) document.fonts.ready.then(fitRu);
function paintBoard(n, dir = 1, soft = false) {
  const d = n.d;
  let big, ru, can, btn, p = 0;
  if (d.kind === 'station') {
    const k = left(d);
    big = d.title; ru = d.ka;   // the Russian name is the big one, the Georgian word stands beside it
    const say = SAY[d.program || d.id] || [cap(d.can.split(' ')[0]), d.can.split(' ').slice(1).join(' ')];
    // a stop says what this part of the module gives (line.ts learn); a station without lessons of its own — the line of the station
    const list = (a) => a.join('; ');   // the skills have their own commas and «и» inside: «заказать еду и попросить счёт; купить на рынке…»
    // the card has two lines: the first two skills (the street lists the rest)
    can = d.learn && d.learn.length ? words(k ? 'Научишься' : 'Уже умеешь', list(d.learn.slice(0, 2))) : k ? words(say[0], say[1]) : words('Уже умею:', d.can);
    if (isOpen(n)) { btn = { t: k === 0 ? 'Повторить' : d.done === 0 ? 'Начать' : `Урок ${d.done + 1}`, n: `${d.done} из ${d.total}`, cls: '' }; p = d.done / d.total; }
    else {
      // no lessons of its own: the themes on its street are its lessons
      const [a, b] = themes(d);
      btn = b ? { t: k === 0 || a >= b ? 'Повторить' : a === 0 ? 'Начать' : 'Продолжить', n: `${a} из ${b}`, cls: '' } : null; p = b ? a / b : 0;
    }
  } else {
    big = `Рубеж ${d.code}`;
    const place = `<span class="cm-pl">${PLACE[d.code]}</span>`;
    if (d.passed) { ru = 'сдан'; can = words('Сдан.', 'Станции до арки пройдены') + place; btn = { t: 'Рубеж сдан', n: 'можно ехать дальше', cls: 'calm' }; }
    else if (examOpen(d)) { ru = 'экзамен'; can = words('Экзамен открыт.', 'Проверка всего, что было до арки') + place; btn = { t: 'Сдать рубеж', n: EXAM_TIME[d.code] || '', cls: '' }; p = 1; }
    else { ru = 'конец уровня'; const [head, ...rest] = PLACE[d.code].split(': '); can = words(`${head}:`, rest.join(': ')); btn = null; }
  }
  { const sg = SEG[n.lvl], st = board.style; st.setProperty('--seg', sg.c); st.setProperty('--seg-deep', sg.deep); st.setProperty('--seg-light', sg.fill); st.setProperty('--seg-btn', sg.btn); }
  // the mountain line is gold: its button is the gold one, with dark text
  // a place with nothing to open (an arch without an exam, a station without lessons) has no button: just its name and what it gives
  bgo.hidden = !btn; if (!btn) btn = { t: '', n: '', cls: 'calm' };
  bgo.className = `cm-go ${btn.cls ? `cm-${btn.cls}` : n.lvl === 3 ? 'cm-gold' : ''}`; bgo.disabled = btn.cls === 'calm'; bt.textContent = btn.t; bn.textContent = btn.n; fillS.target = p; if (!soft) fillS.value = 0;
  if (soft) return;
  bru.textContent = ru; bcan.innerHTML = can; bic.innerHTML = d.kind === 'station' ? icon(d) : '';
  bbig.className = 'cm-big cm-ru';
  bru.className = d.kind === 'station' ? 'cm-ka' : '';
  bbig.innerHTML = [...big].map((ch) => `<i>${ch === ' ' ? '&nbsp;' : ch}</i>`).join('');
  // a long part name beside a long Georgian word («ვკითხულობ» + «Кафе и улица») goes on two short lines instead of being cut
  fitRu(); requestAnimationFrame(fitRu);
  // the letters arrive like the cars of a train: from where it came, the last ones lagging
  letters = [...bbig.children].map((e, i, all) => { const j = dir > 0 ? i : all.length - 1 - i; const s = spring(dir * (120 + j * 22), { stiffness: 230 - j * 9, damping: 15 - j * 0.35 }); s.target = 0; return { e, s }; });
}
// the board is a sheet: drag it down and only its name stays over the tab bar, drag it up (or tap it) and it opens again
let drag = null, dragged = 0;
board.addEventListener('pointerdown', (e) => { if (mode === 'hide' || e.button > 0) return; drag = { id: e.pointerId, y0: e.clientY, b0: boardY.value, y: boardY.value, on: false, t: performance.now(), ly: e.clientY, v: 0 }; });
board.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return; const dy = e.clientY - drag.y0;
  if (!drag.on) { if (Math.abs(dy) < 7) return; drag.on = true; try { board.setPointerCapture(e.pointerId); } catch (err) {} }
  const max = Math.max(0, board.offsetHeight - PEEK), raw = drag.b0 + dy, now = performance.now();
  drag.y = raw < 0 ? raw * 0.25 : raw > max ? max + (raw - max) * 0.25 : raw;                       // rubber band past both ends
  drag.v = (e.clientY - drag.ly) / Math.max(1, now - drag.t) * 1000; drag.ly = e.clientY; drag.t = now; e.preventDefault();
});
const dragEnd = (e) => {
  if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.on) return;
  const max = Math.max(1, board.offsetHeight - PEEK), down = Math.abs(d.v) > 260 ? d.v > 0 : d.y > max * 0.45;
  dragged = performance.now(); boardY.value = d.y; boardY.velocity = d.v;
  if (down) mode = 'peek'; else { const was = mode; mode = 'open'; if (was === 'peek' && !T.riding) follow(camHome); }
};
board.addEventListener('pointerup', dragEnd); board.addEventListener('pointercancel', dragEnd);
board.addEventListener('click', (e) => { if (performance.now() - dragged < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
board.addEventListener('click', () => { if (mode === 'peek') { mode = 'open'; boardBump.velocity += 3; if (!T.riding) follow(camHome); } });

// ---- the vehicle changes with the country: a boat along the Batumi shore, the metro in Tbilisi, a coach to Mtskheta and Kutaisi, a minibus in the mountains
const KINDS = [
  { name: 'boat', cars: 1, w: 21, l: 46, h: 8 },
  { name: 'metro', cars: 3, w: 23, l: 41, h: 17, body: '#1B5FB0', dark: '#0E3F7D', glass: '#DCEBFA', roof: '#2468BC', panel: '#7DB4EE', stripe: '#E01A3C' },
  { name: 'bus', cars: 1, w: 25, l: 60, h: 23, body: '#FFFFFF', dark: '#C9D3E0', glass: '#3A7FCC', roof: '#F4F6F9', panel: '#DCE3EC', stripe: '#E01A3C' },
  { name: 'van', cars: 1, w: 24, l: 40, h: 21, body: '#F5B820', dark: '#B9820A', glass: '#FFF7DC', roof: '#FFE08A', panel: '#FFFFFF', stripe: '#15100A' },
];
const GAP = 45, cars = [-1, 0, 1].map((jj) => ({ jj, lag: spring(0, { stiffness: 250, damping: 12 }), lean: spring(0, { stiffness: 170, damping: 11 }), ang: null, x: 0, f: 0, a: 0 }));
const T = { c: spring(0, { stiffness: 220, damping: 16 }), dest: 0, dir: 1, riding: false, arrived: true, f: 0, x: 0, onStop: null, kind: 0, morph: spring(0, { stiffness: 260, damping: 9 }) };
const LAND = 50;                                            // the boat becomes the metro on the beach, this far before the colonnade
const kindAt = (s) => { let k = 0; exams.forEach((e, i) => { if (s > e.s - (i ? 0 : LAND)) k++; }); return Math.min(k, 3); };
let sel = null, queued = null, playing = false, pendingExam = null, W = null, goldS = 0, partyUntil = 0;

// ---- the camera flies along the line; the scroll position is its place on the line (dragging the ground towards you goes forward)
const fOfScroll = () => FMIN + (MAXS - scroller.scrollTop) * K, scrollOfF = (f) => MAXS - (f - FMIN) / K;
let camF = 0, camGoal = null, camSet = 0, lastTop = 0;
const camS = spring(0, { stiffness: 46, damping: 13.5 }), camX = spring(0, { stiffness: 40, damping: 12 }), zoom = spring(0, { stiffness: 60, damping: 14 });
// over the sea the lens stands to the right of the line: the boat, the pier and the name plate on the shore all fit
const seaBias = (f) => { const t = clamp((f - (BAY_A - 300)) / 300); return 108 * (1 - t * t * (3 - 2 * t)); };
const AHEAD = 36;                                           // the lens looks a little ahead of the vehicle: both stay above the board
const camHome = () => T.f + AHEAD;
const follow = (fn, k = 46, z = 13.5) => { camGoal = fn; camS.stiffness = k; camS.damping = z; camS.value = camF; camS.velocity = 0; camSet = scroller.scrollTop; };
// where the vehicle stands for a node: by the puck of a station, nose to the gate of an exam (beyond it once it is passed)
const standS = (n) => (n.d.kind === 'exam' ? n.s + (n.d.passed ? 150 : n.lvl === 0 ? -92 : -72) : n.s);

function select(n) {
  if (sel) sel.plate.lab.classList.remove('cm-sel');
  sel = n; n.plate.lab.classList.add('cm-sel'); dirty = true;
}
function arrive(v) {
  const n = sel;
  n.bump.velocity += clamp(Math.abs(v) / 35, 6, 17);
  paintBoard(n, T.dir); mode = 'open'; boardBump.velocity += 4;
  sound.bell(n.d.kind === 'exam' ? 784 : 659.25, { vol: 0.05, dur: 0.8 });
}
function ride(dest) {
  T.dir = Math.sign(dest - T.c.value) || 1; T.dest = dest;
  const D = Math.abs(dest - T.c.value), om = clamp(2600 / (D + 180), 3.2, 8.5), z = lerp(0.5, 0.8, range(D, 80, 800));
  T.c.target = dest; T.c.stiffness = om * om; T.c.damping = 2 * z * om;
  T.riding = true; T.arrived = false;
  follow(camHome);
  if (REDUCED) { T.c.value = dest; placeCars(0); camF = camS.value = clamp(camHome(), FMIN, FMAX); scroller.scrollTop = scrollOfF(camF); lastTop = camSet = scroller.scrollTop; }
}
function go(id) {
  const n = N[id];
  if (!n || !n.plate || playing || W || where !== 'map') return;
  if (T.riding) { queued = id; return; }
  if (n === sel) { n.bump.velocity += 7; mode = 'open'; boardBump.velocity += 4; follow(camHome); return; }
  select(n); mode = 'hide'; emit('station', n);
  if (Math.abs(standS(n) - T.c.value) > 2) ride(standS(n)); else arrive(0);
}
function poke(name) {
  const s = toys[name]; if (!s) return;
  const st = s.st; dirty = true;
  if (name === 'wheel') { st.w += 6; sound.note(2, { vol: 0.05 }); return; }
  st.t = 0;
  ({ alphabet: () => sound.chime(5, 1, 0.12), alinino: () => { sound.tone(392, { vol: 0.05, dur: 2.2, bend: 1.5 }); sound.tone(587, { vol: 0.04, dur: 2.2, bend: 0.67 }); }, tower: () => sound.chime(7, 0, 0.16), bridge: () => sound.chime(6, 3, 0.07), narikala: () => sound.bell(392, { vol: 0.06 }), baths: () => sound.whoosh(), jvari: () => sound.chime(3, 5, 0.2), sveti: () => sound.chord(), bagrati: () => sound.chime(3, 4, 0.2), svan: () => sound.bell(330, { vol: 0.06 }), gergeti: () => [0, 0.42, 0.84, 1.26].forEach((at) => sound.bell(440, { at, vol: 0.08, dur: 1.6 })), boat: () => sound.horn() }[name] || (() => {}))();
}

// ---- taps: the nearest thing to the finger wins — a puck, a plate, a gate, a sight, or any house of a station's quarter
function pick(cx, cy) {
  let best = null, bs = 1e9;
  const tryRect = (x0, y0, x1, y1, ref, bias = 0) => { const dx = Math.max(x0 - cx, 0, cx - x1), dy = Math.max(y0 - cy, 0, cy - y1), d = Math.hypot(dx, dy); if (d > 22) return; const sc = d * 3 + 0.1 * Math.hypot((x0 + x1) / 2 - cx, (y0 + y1) / 2 - cy) + bias; if (sc < bs) { bs = sc; best = ref; } };
  const lo = LO, hi = cam.f + 2100;
  for (const p of plates) { if (!p.on || p.hid || !p.n) continue; const r = plateRect(p); tryRect(r[0], r[1], r[2], r[3], { id: p.n.id }, -4 - p.k * 12); }
  for (const o of statics) {
    if (o.f < lo || o.f > hi || !proj(o.x, o.f, 0) || py < HOR + 24 || py > CH + 60) continue;
    if (o.kind === 'S') tryRect(px - 27 * ps, py - 40 * ps, px + 27 * ps, py + 6 * ps, { id: o.n.id }, -4);
    else if (o.kind === 'G') { const g = o.n.gate; tryRect(px - g.ax * ps, py - g.ay * ps, px + (g.w - g.ax) * ps, py, { id: o.n.id }, -2); }
    else if (o.kind === 'L') { const m = o.s.lm; tryRect(px - m.ax * 0.62 * ps, py - m.ay * 0.9 * ps, px + (m.w - m.ax) * 0.62 * ps, py, { toy: o.s.id }, 0); }
    else if (o.kind === 'b' && o.q && ps > 0.3) { const sp = o.sp; tryRect(px - sp.ax * ps, py - sp.ay * ps, px + (sp.w - sp.ax) * ps, py, { id: o.q.id }, 7); }
  }
  return best;
}
// A tap on the station where the vehicle already stands does what the board's button does: into its street (or its exam card).
// Before, it only bounced the plate — people did not guess that the button below is the way in.
const enterable = (n) => n && n === sel && !T.riding && !playing && !W && where === 'map' && (n.d.kind === 'station' ? isOpen(n) || n.d.exits.length : n.d.kind === 'exam' && examOpen(n.d) && !n.d.passed);
const tapAt = (x, y) => { const r = view.getBoundingClientRect(), hit = pick(x - r.left, y - r.top); if (!hit) return; if (hit.toy) poke(hit.toy); else if (enterable(N[hit.id])) { emit('station-tap-in', sel); sel.bump.velocity += 7; mode = 'open'; press(); } else go(hit.id); };
// A tap is read from the pointer itself, not from `click`: iOS drops the click of a touch that stopped a flying scroll, or that came
// while the camera was still gliding (we move scrollTop), or when the finger slid a few pixels — the tap «did not take».
// A real swipe is not a tap: the scroller takes it and sends pointercancel. `click` stays for the mouse and the keyboard.
let tap0 = null, tapped = 0;
view.addEventListener('pointerdown', (e) => { tap0 = e.isPrimary && e.button <= 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() } : null; }, { passive: true });
view.addEventListener('pointercancel', () => { tap0 = null; }, { passive: true });
view.addEventListener('pointerup', (e) => {
  const t = tap0; tap0 = null;
  if (!t || t.id !== e.pointerId || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 16 || performance.now() - t.t > 800) return;
  tapped = performance.now(); tapAt(t.x, t.y);
}, { passive: true });
view.addEventListener('click', (e) => { if (performance.now() - tapped < 700) return; tapAt(e.clientX, e.clientY); });
['wheel', 'touchstart'].forEach((ev) => view.addEventListener(ev, () => { camGoal = null; }, { passive: true }));
listen(window, 'pointerdown', () => sound.unlock(), { passive: true });
$('snd').addEventListener('click', (e) => { sound.unlock(); sound.setOn(!sound.on); e.currentTarget.classList.toggle('cm-mute', !sound.on); e.currentTarget.setAttribute('aria-pressed', String(sound.on)); if (sound.on) sound.note(4); if (opts.onSound) opts.onSound(sound.on); });
if (!sound.on) { $('snd').classList.add('cm-mute'); $('snd').setAttribute('aria-pressed', 'false'); }

// ---- the street of a station: a module of its own (street.js). Tapping a house there opens the REAL lesson (opts.onOpen).
const head = $('head'), dock = $('dock'), xstreet = $('xstreet'), sndBtn = $('snd');
const dive = spring(0, { stiffness: 46, damping: 13 });
let where = 'map', sNode = null, gainOnReturn = null, back = false, ext = null;
const levelPassed = (n) => !!(exams[n.lvl] && exams.slice(n.lvl).some((e) => e.d.passed));
const streetOpts = (n, focus) => ({ station: n.d, levelPassed: levelPassed(n), sound: sound.on, focus,
  onOpen: (h) => { emit(h.kind === 'lesson' ? 'lesson' : 'old-topic', n, h); try { if (opts.onOpen) opts.onOpen({ stationId: n.id, ...h }); } catch (e) { console.error(e); } },
  onBack: () => up() });
// `instant`: we come back from a lesson straight to the street, without the flight down
function diveIn(n, instant = false, focus = null) {
  if (where !== 'map' || playing || n.d.kind !== 'station') return;
  sNode = n; where = 'street'; dive.target = 1; mode = 'hide'; camGoal = null;
  if (instant) { dive.value = 1; dive.velocity = 0; } else { sound.whoosh(); emit('street', n); }
  xstreet.innerHTML = ''; xstreet.hidden = false; xstreet.style.opacity = 0; ext = STREET.createStreet(xstreet, streetOpts(n, focus));
}
function up() {
  if (where !== 'street' || playing) return;
  where = 'map'; dive.target = 0; back = true;
}
function afterLesson(n) {                                  // a lesson was done on the street: the map will answer when we are back
  paintNode(n); paintGoal(); gainOnReturn = n; dirty = true;
  // the LAST lesson of the station: we are taken back up to the map by ourselves, and the whole quarter celebrates (see fete)
  if (left(n.d) === 0 && !n.feted) { n.feted = true; finale = n; setTimeout(() => { if (finale === n && where === 'street') up(); }, REDUCED ? 300 : 2600); }
}
let finale = null;
const cheerEl = $('fete');
async function fete(n) {
  playing = true; mode = 'hide'; follow(() => n.f + AHEAD);
  await wait(420);
  setQuarter(n, true, performance.now()); setReach(true); dirty = true;
  partyUntil = performance.now() + 3600;
  if (!REDUCED) for (let i = 0; i < 3; i++) ripples.push({ n, t0: performance.now() + 150 + i * 420 });
  n.bump.velocity += 18; sound.chord(); sound.peal(0.2);
  cheerEl.innerHTML = `<small>Станция пройдена</small><b>${n.d.title}</b><span><i class="cm-ka">${n.d.ka}</i> · квартал отстроен</span>`;
  cheerEl.hidden = false; cheerEl.classList.remove('cm-up'); void cheerEl.offsetWidth; cheerEl.classList.add('cm-up');
  for (let i = 0; i < 5; i++) {
    const it = n.items.length ? n.items[(i * 7 + 3) % n.items.length] : { x: n.px, f: n.f };
    if (proj(it.x, it.f, 26)) { burst(px, py, 24, 200); burst(px, py - 16, 22, 260, 'conf'); }
    if (i % 2 === 0) n.bump.velocity += 8; sound.pop(); await wait(330);
  }
  await wait(1500);
  cheerEl.hidden = true; cheerEl.classList.remove('cm-up');
  playing = false; paintBoard(n, 1); mode = 'open'; boardBump.velocity += 4;
  const nx = stations[stations.indexOf(n) + 1]; if (nx) { nx.bump.velocity += 14; sound.note(5, { vol: 0.05 }); }
}

// ---- the party of a passed exam: garlands stretch in a wave from the Start to the gate, lights run, quarters fill with colour, fireworks over the gate
const parts = [];                                           // screen-space particles: confetti, sparks, puffs
const CONF = ['#E01A3C', '#F5B820', '#1B5FB0', '#FFFFFF', '#F0506C', '#FCD76D', '#3A7FCC'];
function burst(x, y, n = 36, power = 240, kind = 'spark') {
  if (REDUCED) return;
  for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, v = power * (0.35 + rnd() * 0.75); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (kind === 'conf' ? power * 0.5 : 0), g: kind === 'spark' ? 160 : kind === 'puff' ? -30 : 420, life: 0, max: kind === 'puff' ? 0.5 : 0.9 + rnd() * 0.9, col: kind === 'puff' ? '#FFFFFF' : CONF[i % CONF.length], sz: kind === 'conf' ? 3 + rnd() * 3 : kind === 'puff' ? 5 + rnd() * 5 : 1.6 + rnd() * 1.6, kind, rot: rnd() * 6, vr: (rnd() - 0.5) * 14 }); }
}
function lightGarlands(maxLvl, upToF, now) { let k = 0; for (const g of garlands) if (g.t0 === 0 && g.lvl <= maxLvl && g.f <= upToF) { g.t0 = now === -1 ? -1 : now + (k++ % 3) * 40; } return k; }
async function passExam(n) {
  if (playing || n.d.passed) return;
  playing = true;
  bgo.style.setProperty('--run', '.9s'); bgo.classList.add('cm-run'); bt.textContent = 'Идёт рубеж…';
  await wait(920);
  bgo.classList.remove('cm-run');
  const prev = exams.filter((e) => e.d.passed).pop(), from = prev ? prev.s : sStart;
  pass(L, n.d.code);
  n.arm.velocity += 16; n.bump.velocity += 14; mode = 'hide'; sound.pop();
  exams.forEach(paintNode); dirty = true;
  await wait(500);
  if (REDUCED) { stations.forEach((x) => { if (x.s <= n.s) { paintNode(x); setQuarter(x, false); } }); lightGarlands(n.lvl, 1e9, -1); goldS = n.s; setReach(false); }
  else {
    await new Promise((done) => { W = { s: from, end: n.s, speed: clamp((n.s - from) / 3.4, 380, 1500), done, note: 0, last: 0 }; follow(() => at(W ? W.s : n.s)[1] + 40, 110, 21); });
    // the wave has reached the gate: salute
    partyUntil = performance.now() + 2600; reach.value = Math.max(reach.value, n.s); setReach(true);
    sound.chord(); sound.peal(0.25);
    for (let i = 0; i < 4; i++) { if (proj((i - 1.5) * 44, n.f, n.gate.ay + 16 + (i % 2) * 22)) { burst(px, py, 34, 210); burst(px, py - 20, 26, 260, 'conf'); } n.arm.velocity += 9; sound.pop(); await wait(360); }
    await wait(700);
  }
  paintGoal(); goalBump.velocity += 8;
  await new Promise((done) => { T.onStop = done; ride(standS(n)); if (REDUCED) { T.riding = false; T.arrived = true; arrive(0); T.onStop = null; done(); } });
  playing = false;
}
// the button of the board: dive to the street of a station (any station); at an open exam — its card (the caller opens it).
function press() {
  if (playing || T.riding || !sel || W || where !== 'map') return;
  if (mode !== 'open') { mode = 'open'; return; }
  if (sel.d.kind === 'station') { if (isOpen(sel) || sel.d.exits.length) diveIn(sel); }
  else if (sel.d.kind === 'exam' && examOpen(sel.d) && !sel.d.passed) { emit('exam', sel); try { if (opts.onExam) opts.onExam(sel.d.code); } catch (e) { /* the caller's trouble */ } }
}
bgo.addEventListener('click', (e) => { if (mode === 'open') e.stopPropagation(); press(); });

// ================================================================= drawing
const SB = new Float32Array(4096);
let LO = 0, HI = 0;
function strip(pl, half, lat, col, ox = 0, of = 0, z = 0, cMax = 1e9, fMax = 1e9, cMin = -1) {
  const { X, F: Fa, NX, NF, C, n } = pl; let k = 0, started = false; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    if (C[i] < cMin) continue; const f = Fa[i]; if (f < LO || f > HI || f > fMax) continue; if (C[i] > cMax && (!i || C[i - 1] >= cMax)) break;
    const ax = X[i] + ox, af = f + of;
    if (!proj(ax + NX[i] * (lat - half), af + NF[i] * (lat - half), z)) continue;
    if (started) ctx.lineTo(px, py); else { ctx.moveTo(px, py); started = true; }
    proj(ax + NX[i] * (lat + half), af + NF[i] * (lat + half), z); SB[k++] = px; SB[k++] = py;
  }
  if (!started) return; while (k > 0) { k -= 2; ctx.lineTo(SB[k], SB[k + 1]); } ctx.fillStyle = col; ctx.fill();
}
function quad(x0, f0, x1, f1, col) {
  f0 = Math.max(f0, LO); if (f1 <= f0) return;
  ctx.beginPath(); proj(x0, f0, 0); ctx.moveTo(px, py); proj(x1, f0, 0); ctx.lineTo(px, py); proj(x1, f1, 0); ctx.lineTo(px, py); proj(x0, f1, 0); ctx.lineTo(px, py); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
const dsp = (sp, x, y, sx, sy = sx) => ctx.drawImage(sp.img, x - sp.ax * sx, y - sp.ay * sy, sp.w * sx, sp.h * sy);
const hexMix = (a, b, t) => { const p = (c, i) => parseInt(c.slice(i, i + 2), 16); return `rgb(${[1, 3, 5].map((i) => Math.round(lerp(p(a, i), p(b, i), t))).join(',')})`; };
const RIDGES = [
  art.ridge(900, 96, 5, { freqs: [3, 5, 8, 13, 21, 34], amps: [1, 0.7, 0.5, 0.26, 0.14, 0.07], rock: ['#B4C6DE', '#9FB3CF'], snow: 0.6, sharp: 1.5, swell: 2, haze: 'rgba(240,240,236,.9)' }),
  art.ridge(760, 60, 9, { freqs: [2, 5, 7, 12, 19], amps: [1, 0.6, 0.4, 0.2, 0.1], rock: ['#C3D2E2', '#B1C2D6'], sharp: 1.1, swell: 3, haze: 'rgba(244,241,232,.9)' }),
  art.ridge(640, 34, 3, { freqs: [2, 3, 5, 9], amps: [1, 0.7, 0.35, 0.15], rock: ['#D3DCCB', '#C6D1BE'], sharp: 0.8, swell: 1, haze: 'rgba(248,243,233,.92)' }),
];
function drawSky() {
  const c = ctx;
  if (!skyG) { skyG = c.createLinearGradient(0, 0, 0, HOR + 6); skyG.addColorStop(0, '#C9DCF2'); skyG.addColorStop(0.6, '#E2EAF0'); skyG.addColorStop(1, '#F8F3E9'); fogG = c.createLinearGradient(0, HOR - 4, 0, HOR + 96); fogG.addColorStop(0, 'rgba(248,243,233,1)'); fogG.addColorStop(0.12, 'rgba(248,243,233,.94)'); fogG.addColorStop(0.45, 'rgba(248,243,233,.55)'); fogG.addColorStop(1, 'rgba(248,243,233,0)'); }
  c.fillStyle = skyG; c.fillRect(0, 0, VW, HOR + 6);
  const sx = VW - 78 - cam.x * 0.2; c.fillStyle = 'rgba(252,215,109,.28)'; c.beginPath(); c.arc(sx, 96, 26, 0, 7); c.fill(); c.fillStyle = '#FFF6DA'; c.beginPath(); c.arc(sx, 96, 13, 0, 7); c.fill();
  const prog = clamp(cam.f / F_END);                        // the ridge grows as the journey nears the mountains
  RIDGES.forEach((r, i) => {
    const k = [1 + prog * 0.75, 1 + prog * 0.5, 1 + prog * 0.3][i], w = r.w, h = r.h * k, par = [0.05, 0.1, 0.18][i];
    let x = -(((cam.x * par * 2 + cam.f * par * 0.12) % w) + w) % w;
    for (; x < VW; x += w) c.drawImage(r.img, x, HOR + 5 - h, w, h);
  });
}
function drawGround(now) {
  const c = ctx;
  c.fillStyle = GROUND[zoneOf(cam.f + 2400)]; c.fillRect(0, HOR, VW, CH - HOR);
  // the four countries of the journey, blended into each other
  let f0 = -5000;
  for (let z = 0; z < 4; z++) { const f1 = z < 3 ? ZB[z] : 1e5; if (f1 > LO && f0 < HI + 4000) { quad(-5000, f0, 5000, Math.min(f1, HI + 4000), GROUND[z]); if (z < 3) for (let k = 0; k < 6; k++) quad(-5000, f1 + k * 30 - 90, 5000, f1 + k * 30 - 60, hexMix(GROUND[z], GROUND[z + 1], (k + 1) / 7)); } f0 = f1 + 90; }
  // the sea, its sand and its foam
  if (LO < SEA_END) {
    const { X: Xc, F: Fc, n } = COAST; let st = false, fa = 0, fb = 0; c.beginPath();
    for (let i = 0; i < n; i++) { const f = Fc[i]; if (f < LO || f > HI) continue; if (!proj(Xc[i], f, 0)) continue; if (!st) { c.moveTo(px, py); st = true; fa = f; } else c.lineTo(px, py); fb = f; }
    if (st) {
      proj(-4000, fb, 0); c.lineTo(px, py); proj(-4000, fa, 0); c.lineTo(px, py); c.closePath(); c.fillStyle = '#A9CBEE'; c.fill();
      strip(COAST, 30, -64, '#B9D6F2'); strip(COAST, 9, -150 + Math.sin(now / 1700) * 6, 'rgba(255,255,255,.22)'); strip(COAST, 5, -260 + Math.sin(now / 2100 + 1) * 8, 'rgba(255,255,255,.18)');
      strip(COAST, 13, 9, '#F7E8BF'); strip(COAST, 3 + Math.sin(now / 900) * 1.6, -5 + Math.sin(now / 900) * 2.4, 'rgba(255,255,255,.85)');
    }
  }
  // streets
  for (const s of streets) { if (s.f < LO + 8 || s.f > HI) continue; quad(s.x0, s.f - 6.5, s.x1, s.f + 6.5, '#FBF7EC'); }
  quad(AVE - 7, Math.max(LO, -380), AVE + 7, Math.min(HI, AVE_A), '#FBF7EC'); quad(AVE - 7, Math.max(LO, AVE_B), AVE + 7, Math.min(HI, F_END + 500), '#FBF7EC'); quad(-AVE - 7, Math.max(LO, AVE_C), -AVE + 7, Math.min(HI, F_END + 500), '#FBF7EC');
  // the river sunk between its banks
  if (HI > RIV_DA && LO < RIV_DB) { strip(RIVER, 40, 0, '#DDD0B4'); strip(RIVER, 33, 0, '#9FC3EA', 0, -3); strip(RIVER, 26, -3, '#BBD6F2', 0, -3); strip(RIVER, 3, -15 + Math.sin(now / 1500) * 2, 'rgba(255,255,255,.6)'); }
  // platforms of the stations
  drawPiers(quad);
  for (const n of stations) { if (n.lvl === 0 || n.f < LO || n.f > HI || !proj((n.x + n.px) / 2, n.f - 2, 0)) continue; const rx = 54 * ps, ry = 31 * ps * 0.66; c.fillStyle = '#D8CCB1'; c.beginPath(); c.ellipse(px, py + 3.2 * ps, rx, ry, 0, 0, 7); c.fill(); c.fillStyle = '#FFFEFA'; c.beginPath(); c.ellipse(px, py, rx, ry, 0, 0, 7); c.fill(); }
  for (const e of exams) { if (e.f < LO || e.f > HI) continue; quad(-100, e.f - 16, 100, e.f + 14, '#FBF7EC'); }
  // the bloom ring of a quarter
  for (const r of ripples) { const t = (now - r.t0) / 1000; if (t < 0 || !proj(r.n.px, r.n.f, 0)) continue; const rad = t * 250, a = Math.max(0, 1 - t / 1.5); c.strokeStyle = `rgba(245,184,32,${(0.7 * a).toFixed(3)})`; c.lineWidth = (5 + t * 5) * ps; c.beginPath(); c.ellipse(px, py, rad * ps, rad * ps * 0.64, 0, 0, 7); c.stroke(); }
  // the line: its shadow, its belly, its back and a highlight; a gold inlay where the exams are passed
  DF = d2d; drawLine(s2d);
  if (W && proj(...at(W.s), 6)) { const g = 20 * ps * (1 + Math.sin(now / 60) * 0.12); c.fillStyle = 'rgba(252,215,109,.4)'; c.beginPath(); c.arc(px, py, g * 1.6, 0, 7); c.fill(); c.fillStyle = '#FFF6DA'; c.beginPath(); c.arc(px, py, g * 0.6, 0, 7); c.fill(); }
  // the beacon under a standing vehicle
  if (!T.riding && !W && where === 'map' && proj(T.x, T.f, 0)) { const u = REDUCED ? 0.6 : (now / 2200) % 1; c.globalAlpha = 0.75 * (1 - u); c.strokeStyle = SEG[segOfS(T.c.value)].c; c.lineWidth = 4 * ps; c.beginPath(); c.ellipse(px, py, (20 + u * 32) * ps, (20 + u * 32) * ps * 0.64, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
}
// ---- (24) the line. `ST` is a strip of either painter: (half, lat, colour, ox, of, from, to, soft).
const s2d = (h, l, c, ox, of, a, b) => strip(LINE_PL, h, l, c, ox, of, 0, b, 1e9, a), sgl = (h, l, c, ox, of, a, b, soft) => gStrip(LINE_PL, h, l, c, ox, of, 0, b, soft, a);
const d2d = (x, y, rx, ry, col, al) => { const c = ctx; c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); c.globalAlpha = 1; };
const dgl = (x, y, rx, ry, col, al) => gDisc(x, y, rx, ry, rgba(col, al));
let DF = d2d;
const DQ = [[0, 0], [0, 0], [0, 0], [0, 0]];
// dashes along the line between `a` and `b`: `on` out of every `period` units
function dashes(half, col, al, a, b, period, on, z = 0) {
  if (b <= a) return; const { X: lx, F: lf, NX, NF, C, n } = LINE_PL, i0 = Math.max(1, Math.ceil(a / 8)), i1 = Math.min(n - 1, Math.floor(b / 8));
  for (let i = i0; i <= i1; i++) {
    const f = lf[i]; if (f < LO || f > HI || C[i - 1] % period >= on) continue; const j = i - 1;
    if (!proj(lx[j] - NX[j] * half, lf[j] - NF[j] * half, z)) continue; DQ[0][0] = px; DQ[0][1] = py;
    proj(lx[j] + NX[j] * half, lf[j] + NF[j] * half, z); DQ[1][0] = px; DQ[1][1] = py;
    proj(lx[i] + NX[i] * half, f + NF[i] * half, z); DQ[2][0] = px; DQ[2][1] = py;
    proj(lx[i] - NX[i] * half, f - NF[i] * half, z); DQ[3][0] = px; DQ[3][1] = py;
    QF(DQ[0], DQ[1], DQ[2], DQ[3], col, al);
  }
}
function drawLine(ST) {
  const br = Math.max(reach.value, W ? W.s : 0);
  // ahead: a pale planned track — a light bed with a thin contour and a dashed axis in the colour of its line; a thin fairway on the water
  dashes(1.9, SEG[0].c, 0.62, Math.max(0, br), SHORE_S, 24, 11);
  for (let i = 0; i < 4; i++) {
    const a = Math.max(SR[i][0], i ? 0 : SHORE_S, br - 8), b = SR[i][1]; if (b <= a) continue;
    ST(8.7, 0, SEG[i].edge, 0, 0, a, b, true); ST(7.3, 0, SEG[i].track, 0, 0, a, b, true); dashes(1.25, SEG[i].c, 0.6, a, b, 24, 12);
  }
  // behind: the bright line — a foamy wake with bold dashes on the water, a raised enamel rail on the land
  { const b = Math.min(SHORE_S, br); if (b > 0) { ST(7.5, 0, 'rgba(255,255,255,.5)', 0, 0, 0, b, true); dashes(3.1, SEG[0].c, 1, 0, b, 24, 15); dashes(1, SEG[0].light, 1, 0, b, 24, 15); } }
  ST(8.5, 0, 'rgba(60,42,14,.14)', 11, -8, SHORE_S, br, false);
  for (let i = 0; i < 4; i++) {
    const a = Math.max(SR[i][0], i ? 0 : SHORE_S), b = Math.min(SR[i][1], br); if (b <= a) continue; const g = SEG[i];
    ST(7.5, 0, g.deep, 0, -4.5, a, b, true); ST(7.5, 0, g.c, 0, 0, a, b, true); ST(2, 5, g.mid, 0, 0, a, b, false); ST(1.7, -3.6, g.light, 0, 0, a, b, false);
  }
  // the head of the bright part
  if (br > 2 && br < S_TOTAL - 2 && proj(...at(br), 0) && py > HOR) { const g = SEG[segOfS(br)], wet = br < SHORE_S; DF(px, py, (wet ? 5 : 8.6) * ps, (wet ? 5 : 8.6) * ps * 0.62, wet ? '#FFFFFF' : g.c, 1); DF(px, py, 3.2 * ps, 3.2 * ps * 0.62, wet ? g.c : '#FFFFFF', 1); }
  // a gold inlay where the exams are passed
  if (goldS > 1) { dashes(1.3, '#FCD76D', 1, 0, Math.min(goldS, SHORE_S), 24, 15); ST(2.7, 0, '#FCD76D', 0, 0, SHORE_S, goldS, false); ST(0.8, -1, 'rgba(255,255,255,.75)', 0, 0, SHORE_S, goldS, false); }
}
// the piers of Batumi: the pucks of its stations stand on them, the town is on the shore behind. `GQ` is a ground quad of either painter.
function drawPiers(GQ) {
  { const x1 = coastX(-14) + 14; GQ(10, -27, x1, -23, '#A98557'); GQ(10, -23, x1, -3, '#E9D5B0'); }
  for (const n of stations) { if (n.lvl !== 0 || n.f < LO || n.f > HI) continue; const x0 = n.px - 30, x1 = coastX(n.f) + 14; GQ(x0, n.f - 19, x1, n.f - 15, '#A98557'); GQ(x0, n.f - 15, x1, n.f + 11, '#E9D5B0'); for (let x = x0 + 9; x < x1; x += 9) GQ(x, n.f - 15, x + 0.9, n.f + 11, '#D2B98C'); }
}
const SIDE_G = {};
// a puck in its own units (origin where it stands); `GR` keeps its side gradients
function puckArt(c, n, GR) {
  const d = n.d, done = left(d) === 0, isSel = n === sel, key = done ? 'g' : 'c';
  c.fillStyle = 'rgba(60,42,14,.16)'; c.beginPath(); c.ellipse(9, 2, 30, 14, 0, 0, 7); c.fill();
  if (!GR[key]) { const g = c.createLinearGradient(-26, 0, 26, 0); (done ? ['#B8820A', '#F5B820', '#FCD76D', '#E0A414', '#A87408'] : ['#BDB196', '#EFE7D3', '#F8F2E4', '#DCD1B7', '#AFA286']).forEach((col, i) => g.addColorStop([0, 0.3, 0.46, 0.74, 1][i], col)); GR[key] = g; }
  c.fillStyle = GR[key]; c.beginPath(); c.ellipse(0, -8, 26, 15, 0, 0, Math.PI); c.lineTo(-26, -23); c.lineTo(26, -23); c.closePath(); c.fill();
  c.strokeStyle = SEG[n.lvl].c; c.lineWidth = 3.2; c.lineCap = 'butt'; c.beginPath(); c.ellipse(0, -11.5, 26, 15, 0, 0.04, Math.PI - 0.04); c.stroke();   // a band in the colour of its line
  c.save(); c.translate(0, -23); c.scale(1, 15 / 26);
  c.fillStyle = done ? '#F5B820' : '#E9E0CB'; c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill();
  if (!done) { const p = clamp(n.p.value); if (p > 0.004) { c.fillStyle = SEG[n.lvl].c; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 26, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); c.fill(); } }
  c.fillStyle = isSel && !done ? '#15100A' : done ? '#FCD76D' : '#FFFEFA'; c.beginPath(); c.arc(0, 0, 19, 0, 7); c.fill();
  c.restore();
  if (done) { c.strokeStyle = '#15100A'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-7, -23); c.lineTo(-2, -19.4); c.lineTo(7.4, -27.4); c.stroke(); }
  else { c.fillStyle = isSel ? '#FBF6EC' : '#15100A'; c.font = '800 17px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(d.n), 0, -22.4); }
}
function drawPuck(n) {
  const c = ctx, v = n.bump.value, s = ps;
  c.save(); c.translate(px, py - Math.abs(v) * 2.2 * s); c.scale(s * (1 - v * 0.03), s * (1 + v * 0.06)); puckArt(c, n, SIDE_G); c.restore();
}
// a box on the ground, turned by `ang`, between heights z0 and z1: its four sides far to near, then its lid
const BQ = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
// how a flat quad of the vehicle is filled: a path on the 2D canvas, or a quad of the WebGL batch
const q2d = (a, b, d, e, col, al) => { const c = ctx; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.fillStyle = col; if (al !== 1) c.globalAlpha = al; c.fill(); if (al !== 1) c.globalAlpha = 1; };
const qgl = (a, b, d, e, col, al) => G.quadAA(a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1], rgba(col, al));
let QF = q2d;
function box3(cx, cf, ang, w, l, z0, z1, o) {
  const sn = Math.sin(ang), cs = Math.cos(ang), B = [], Tp = [], Fc = [];
  for (const [a, b] of BQ) { const lx = a * w / 2, lf = b * l / 2, x = cx + lx * cs + lf * sn, f = cf - lx * sn + lf * cs; if (!proj(x, f, z0)) return; B.push([px, py]); proj(x, f, z1); Tp.push([px, py]); Fc.push(f); }
  const order = [0, 1, 2, 3].sort((i, j) => (Fc[j] + Fc[(j + 1) % 4]) - (Fc[i] + Fc[(i + 1) % 4]));
  const pt = (i, u, v) => { const j = (i + 1) % 4, bx = lerp(B[i][0], B[j][0], u), by = lerp(B[i][1], B[j][1], u), tx = lerp(Tp[i][0], Tp[j][0], u), ty = lerp(Tp[i][1], Tp[j][1], u); return [lerp(bx, tx, v), lerp(by, ty, v)]; };
  const fq = (i, u0, u1, v0, v1, col) => QF(pt(i, u0, v0), pt(i, u1, v0), pt(i, u1, v1), pt(i, u0, v1), col, 1);
  for (const i of order) {
    const end = i === 0 || i === 2;
    fq(i, 0, 1, 0, 1, i === 1 || i === 0 ? o.dark : o.body);
    if (o.glass) { if (end) fq(i, 0.12, 0.88, 0.42, 0.84, o.glass); else { const k = o.win || 4; for (let j = 0; j < k; j++) fq(i, 0.06 + j * (0.9 / k), 0.06 + (j + 0.8) * (0.9 / k), 0.44, 0.84, o.glass); } }
    if (o.stripe) fq(i, 0, 1, 0.2, 0.32, o.stripe);
    if (i === 2 && o.lamps) { fq(i, 0.08, 0.26, 0.08, 0.26, '#FFF6DA'); fq(i, 0.74, 0.92, 0.08, 0.26, '#FFF6DA'); }
  }
  QF(Tp[0], Tp[1], Tp[2], Tp[3], o.roof, 1);
  if (o.panel) { const q = (u, v) => { const a = lerp(Tp[0][0], Tp[1][0], u), b = lerp(Tp[0][1], Tp[1][1], u), d = lerp(Tp[3][0], Tp[2][0], u), e = lerp(Tp[3][1], Tp[2][1], u); return [lerp(a, d, v), lerp(b, e, v)]; }; QF(q(0.2, 0.16), q(0.8, 0.16), q(0.8, 0.84), q(0.2, 0.84), o.panel, 0.6); }
}
function drawBoat(k) {
  const now = performance.now(), ang = T.dir < 0 ? k.a + Math.PI : k.a, yaw = REDUCED ? 0 : Math.sin(now / 780) * 0.05, bob = REDUCED ? 0 : Math.sin(now / 560) * 0.8, a = ang + yaw, sn = Math.sin(a), cs = Math.cos(a), v = clamp(Math.abs(T.c.velocity) / 260);
  // the wake: foam rings left behind on the line, longer when it sails
  for (let j = 5; j >= 1; j--) { const [wx, wf] = at(T.c.value - T.dir * (16 + j * (7 + v * 5))); if (!proj(wx, wf, 0)) continue; const r = (5 + j * 1.5 + v * 2) * ps; DF(px, py, r, r * 0.6, '#FFFFFF', (0.16 + v * 0.34) * (1 - j / 6.5)); }
  if (proj(k.x, k.f, 0)) DF(px, py, 21 * ps, 12 * ps, '#FFFFFF', 0.3);
  const at2 = (d) => [k.x + sn * d, k.f + cs * d];
  box3(...at2(-2), a, 21, 36, 0.4 + bob, 7.5 + bob, { body: '#FFFFFF', dark: '#D3DBE6', roof: '#F3E8D0', stripe: '#1B5FB0' });          // the hull
  box3(...at2(20), a, 13, 9, 0.4 + bob, 7.5 + bob, { body: '#FFFFFF', dark: '#D3DBE6', roof: '#F3E8D0', stripe: '#1B5FB0' });           // the bow
  box3(...at2(-5), a, 14, 18, 7.5 + bob, 15 + bob, { body: '#FBF6EC', dark: '#D8D0BE', glass: '#3A7FCC', roof: '#E01A3C', win: 3 });     // the cabin
  box3(...at2(-9), a, 5, 5, 15 + bob, 22 + bob, { body: '#E01A3C', dark: '#A61026', roof: '#15100A' });                                   // the funnel
}
function drawCar(k) {
  if (KINDS[T.kind].name === 'boat') { drawBoat(k); return; }
  const K0 = KINDS[T.kind], m = 1 + T.morph.value * 0.06, w = K0.w * m, l = K0.l * m, h = K0.h * m, ang = T.dir < 0 ? k.a + Math.PI : k.a;
  box3(k.x + 7, k.f - 5, k.a, w + 3, l + 2, 0.2, 0.3, { body: 'rgba(50,34,10,.2)', dark: 'rgba(50,34,10,0)', roof: 'rgba(50,34,10,.2)' });
  box3(k.x, k.f, ang, w, l, 3, 3 + h, { body: K0.body, dark: K0.dark, glass: K0.glass, roof: K0.roof, panel: K0.panel, stripe: K0.stripe, win: K0.name === 'bus' ? 6 : K0.name === 'van' ? 3 : 4, lamps: K0.cars === 1 || k.jj === T.dir });
}
const GCOL = ['#E01A3C', '#F5B820', '#1B5FB0', '#FFFFFF', '#F0506C', '#3A7FCC'];
function drawGarland(g, now) {
  const e = g.t0 < 0 ? 99 : (now - g.t0) / 1000; if (e <= 0) return;
  if (!proj(g.a[0], g.a[1], g.a[2])) return; const x0 = px, y0 = py, s0 = ps; if (!proj(g.b[0], g.b[1], g.b[2])) return;
  const s = (s0 + ps) / 2, k = Math.min(1, e / 0.42), x1 = x0 + (px - x0) * k, y1 = y0 + (py - y0) * k, c = ctx;
  if (x0 < -40 && x1 < -40) return; if (x0 > VW + 40 && x1 > VW + 40) return;
  const wob = e < 2.2 ? Math.exp(-2.6 * e) * Math.cos(e * 12) : 0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + g.sag * 2 * s * k * (1 + wob * 1.5);
  if (g.post) { c.strokeStyle = '#8A7A5C'; c.lineWidth = Math.max(0.7, 1.3 * s); c.beginPath(); proj(g.a[0], g.a[1], 0); c.moveTo(px, py); c.lineTo(x0, y0); if (k >= 1) { proj(g.b[0], g.b[1], 0); c.moveTo(px, py); c.lineTo(x1, y1); } c.stroke(); }
  c.strokeStyle = 'rgba(58,43,31,.6)'; c.lineWidth = Math.max(0.5, 0.8 * s); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke();
  const n = g.n;
  for (let i = 1; i < n; i++) {
    const t = i / n, u = 1 - t, bx = u * u * x0 + 2 * u * t * mx + t * t * x1, by = u * u * y0 + 2 * u * t * my + t * t * y1, col = GCOL[(i + g.ph) % 6];
    if (g.flags) { const z = 4.6 * s; c.fillStyle = col; c.beginPath(); c.moveTo(bx - z * 0.55, by); c.lineTo(bx + z * 0.55, by); c.lineTo(bx, by + z); c.closePath(); c.fill(); continue; }
    const lit = e > 0.12 + t * 0.4, tw = !lit ? 0 : e < 1.6 || REDUCED ? 1 : 0.62 + 0.38 * Math.sin(now / 420 + i * 1.9 + g.ph * 0.7), r = 2 * s;
    if (lit && s > 0.4) { c.globalAlpha = 0.24 * tw; c.fillStyle = col === '#FFFFFF' ? '#FFE9A6' : col; c.beginPath(); c.arc(bx, by + r, r * 1.9, 0, 7); c.fill(); c.globalAlpha = 1; }
    c.globalAlpha = lit ? 0.55 + 0.45 * tw : 1; c.fillStyle = lit ? col : '#D9CEB6'; c.beginPath(); c.arc(bx, by + r, r, 0, 7); c.fill(); c.globalAlpha = 1;
  }
}
// ================================================================= the same picture through WebGL (see gl.js)
// Everything below mirrors draw() and its helpers one to one: the same projection, the same order, the same numbers.
// Things with vector art that changes (a puck, the moving part of a sight) are painted on a small 2D canvas only when they
// change, and that canvas is a slot of a texture.
let DISC = null, fontsOK = false;
const PUCK = { w: 74, h: 64, ax: 30, ay: 43, R: 3 }, PUCK_G = {};
// the part of each sight that moves, in its own units [x0, y0, x1, y1]; `amb`: it also lives when nobody touched it
const LIVE = {
  wheel: { box: [-54, -110, 54, 0], amb: true }, alphabet: { box: [-20, -138, 20, 0] }, alinino: { box: [-34, -62, 34, 0] }, tower: { box: [-16, -244, 44, -48] }, bridge: { box: [-74, -52, 74, -4] },
  narikala: { box: [-74, -126, 74, -36] }, baths: { box: [-54, -90, 44, -4], amb: true }, jvari: { box: [-26, -154, 54, -92] }, bagrati: { box: [-54, -188, 34, -124] }, sveti: { box: [-32, -118, 32, -6] },
  svan: { box: [-56, -86, 46, -8], amb: true }, gergeti: { box: [-118, -184, 118, -94], amb: true },
};
// PUCK_POOL places are plenty: at most ~15 pucks are ever in sight at once; fewer than PUCK_MIN would not do
const PUCK_POOL = 24, PUCK_MIN = 16, PUCK_SLOTS = []; let puckFrame = 0;
function setupGL() {
  DISC = art.sprite(64, 64, 32, 32, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill(); });
  G.add(DISC);
  for (const o of statics) { if (o.sp && o.sp.img) G.add(o.sp, { half: o.kind === 'd' && !!o.far }); if (o.spC) G.add(o.spC); }
  for (const t of traffic) { G.add(t.sp[0]); G.add(t.sp[1]); }
  G.add(boat.sp); RIDGES.forEach((r) => G.add(r, { tile: true }));
  exams.forEach((n) => { for (const k of [0, 1]) { if (!n.sprites[k]) n.sprites[k] = art.sprite(n.gate.w, n.gate.h + (n.gate.up || 0), n.gate.ax, n.gate.ay + (n.gate.up || 0), (c) => n.gate.draw(c, !!k)); G.add(n.sprites[k]); } });
  SIGHTS.forEach((s) => G.add(sightSprite(s)));
  if (!G.build()) return false;
  for (const s of SIGHTS) { const L0 = LIVE[s.id]; if (!L0) continue; const b = L0.box; s.slot = L0.amb ? G.slot((b[2] - b[0]) * art.SPR, (b[3] - b[1]) * art.SPR, 'amb', 1024, 512) : G.slot((b[2] - b[0]) * art.SPR, (b[3] - b[1]) * art.SPR); if (!s.slot) return false; s.slot.box = b; s.slot.amb = !!L0.amb; }
  // The pucks share a pool of places in a texture instead of one place each: a page holds ~40 of them, and with the B1 stops
  // (20.12.2026) one place per stop no longer fitted — the whole map fell back to the slow 2D canvas. Only the pucks in sight need
  // a place; a puck that comes into sight takes the place of the one seen longest ago and is painted there again (puckG).
  for (let i = 0; i < Math.min(stations.length, PUCK_POOL); i++) { const sl = G.slot(PUCK.w * PUCK.R, PUCK.h * PUCK.R); if (!sl) break; sl.owner = null; sl.used = -1; PUCK_SLOTS.push(sl); }
  return PUCK_SLOTS.length >= Math.min(stations.length, PUCK_MIN);
}
if (G) { let ok = false; try { ok = setupGL(); } catch (e) { ok = false; } if (!ok) { console.warn('course map: no room in the WebGL atlas, painting on the slower 2D canvas'); dropGL(); } else G.onLost = () => { dropGL(); dirty = true; }; }

function puckG(n) {
  let sl = n.slot;
  if (!sl) {                                                 // a free place, else the one seen longest ago (never one already drawn in this frame)
    for (const q of PUCK_SLOTS) { if (!q.owner) { sl = q; break; } if (q.used < puckFrame && (!sl || q.used < sl.used)) sl = q; }
    if (!sl) return null;
    if (sl.owner) sl.owner.slot = null;
    sl.owner = n; sl.key = null; n.slot = sl;
  }
  sl.used = puckFrame;
  const d = n.d, done = left(d) === 0, key = `${done}|${n === sel}|${done ? 0 : clamp(n.p.value).toFixed(3)}|${fontsOK}`;
  if (sl.key !== key) { sl.key = key; const c = sl.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, sl.cv.width, sl.cv.height); c.setTransform(PUCK.R, 0, 0, PUCK.R, PUCK.ax * PUCK.R, PUCK.ay * PUCK.R); puckArt(c, n, PUCK_G); sl.up(); }
  return sl.g;
}
function liveG(sg) {
  const sl = sg.slot, st = sg.st, key = !sl.amb ? st.t : st.t >= 0 || st.w > 0 ? NaN : Math.floor(performance.now() / 33);   // ambient life: 30 pictures a second are enough
  if (sl.key !== key) { sl.key = key; const c = sl.c, b = sl.box; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, sl.cv.width, sl.cv.height); c.setTransform(art.SPR, 0, 0, art.SPR, -b[0] * art.SPR, -b[1] * art.SPR); c.lineJoin = c.lineCap = 'round'; sg.lm.live(c, st); sl.up(); }
  return sl;
}
const gsp = (sp, x, y, sx, sy = sx, col = WHITE) => G.img(sp.g, x - sp.ax * sx, y - sp.ay * sy, sp.w * sx, sp.h * sy, col);
const gDisc = (x, y, rx, ry, col) => G.img(DISC.g, x - rx * 1.0667, y - ry * 1.0667, rx * 2.1333, ry * 2.1333, col);
// `soft`: the strip gets fading edges (only where its edge shows against something of another colour)
function gStrip(pl, half, lat, css, ox = 0, of = 0, z = 0, cMax = 1e9, soft = false, cMin = -1) {
  const fMax = 1e9, { X, F: Fa, NX, NF, C, n } = pl, col = rgba(css), fw = soft ? G.fw : 0; let have = false, ax = 0, ay = 0, bx = 0, by = 0, pex = 0, pey = 0;
  for (let i = 0; i < n; i++) {
    if (C[i] < cMin) continue; const f = Fa[i]; if (f < LO || f > HI || f > fMax) continue; if (C[i] > cMax && (!i || C[i - 1] >= cMax)) break;
    const x0 = X[i] + ox, f0 = f + of;
    if (!proj(x0 + NX[i] * (lat - half), f0 + NF[i] * (lat - half), z)) continue;
    const lx = px, ly = py; proj(x0 + NX[i] * (lat + half), f0 + NF[i] * (lat + half), z);
    let ex = 0, ey = 0; if (fw) { const dx = lx - px, dy = ly - py, l = Math.hypot(dx, dy) || 1; ex = dx / l * fw; ey = dy / l * fw; }
    if (have) { G.quad(ax, ay, lx, ly, px, py, bx, by, col); if (fw) { G.quad4(ax + pex, ay + pey, lx + ex, ly + ey, lx, ly, ax, ay, 0, 0, col, col); G.quad4(bx, by, px, py, px - ex, py - ey, bx - pex, by - pey, col, col, 0, 0); } }
    ax = lx; ay = ly; bx = px; by = py; pex = ex; pey = ey; have = true;
  }
}
function gQuad(x0, f0, x1, f1, css) {
  f0 = Math.max(f0, LO); if (f1 <= f0) return;
  proj(x0, f0, 0); const ax = px, ay = py; proj(x1, f0, 0); const bx = px, by = py; proj(x1, f1, 0); const cx = px, cy = py; proj(x0, f1, 0);
  G.quad(ax, ay, bx, by, cx, cy, px, py, rgba(css));
}
const MIX = [0, 1, 2].map((z) => [0, 1, 2, 3, 4, 5].map((k) => hexMix(GROUND[z], GROUND[z + 1], (k + 1) / 7)));
function gSky() {
  const h = HOR + 6;
  G.vgrad(0, 0, VW, h * 0.6, rgba('#C9DCF2'), rgba('#E2EAF0')); G.vgrad(0, h * 0.6, VW, h * 0.4, rgba('#E2EAF0'), rgba('#F8F3E9'));
  const sx = VW - 78 - cam.x * 0.2; gDisc(sx, 96, 26, 26, rgba('rgba(252,215,109,.28)')); gDisc(sx, 96, 13, 13, rgba('#FFF6DA'));
  const prog = clamp(cam.f / F_END);
  RIDGES.forEach((r, i) => {
    const k = [1 + prog * 0.75, 1 + prog * 0.5, 1 + prog * 0.3][i], w = r.w, hh = r.h * k, par = [0.05, 0.1, 0.18][i];
    let x = -(((cam.x * par * 2 + cam.f * par * 0.12) % w) + w) % w;
    for (; x < VW; x += w) G.img(r.g, x, HOR + 5 - hh, w, hh);
  });
}
function gGround(now) {
  G.rect(0, HOR, VW, CH - HOR, rgba(GROUND[zoneOf(cam.f + 2400)]));
  let f0 = -5000;
  for (let z = 0; z < 4; z++) { const f1 = z < 3 ? ZB[z] : 1e5; if (f1 > LO && f0 < HI + 4000) { gQuad(-5000, f0, 5000, Math.min(f1, HI + 4000), GROUND[z]); if (z < 3) for (let k = 0; k < 6; k++) gQuad(-5000, f1 + k * 30 - 90, 5000, f1 + k * 30 - 60, MIX[z][k]); } f0 = f1 + 90; }
  if (LO < SEA_END) {
    const { X: Xc, F: Fc, n } = COAST, sea = rgba('#A9CBEE'); let have = false, ax = 0, ay = 0, bx = 0, by = 0;
    for (let i = 0; i < n; i++) { const f = Fc[i]; if (f < LO || f > HI) continue; if (!proj(Xc[i], f, 0)) continue; const cx = px, cy = py; proj(-4000, f, 0); if (have) G.quad(bx, by, px, py, cx, cy, ax, ay, sea); ax = cx; ay = cy; bx = px; by = py; have = true; }
    if (have) {
      gStrip(COAST, 30, -64, '#B9D6F2'); gStrip(COAST, 9, -150 + Math.sin(now / 1700) * 6, 'rgba(255,255,255,.22)'); gStrip(COAST, 5, -260 + Math.sin(now / 2100 + 1) * 8, 'rgba(255,255,255,.18)');
      gStrip(COAST, 13, 9, '#F7E8BF', 0, 0, 0, 1e9, true); gStrip(COAST, 3 + Math.sin(now / 900) * 1.6, -5 + Math.sin(now / 900) * 2.4, 'rgba(255,255,255,.85)');
    }
  }
  for (const s of streets) { if (s.f < LO + 8 || s.f > HI) continue; gQuad(s.x0, s.f - 6.5, s.x1, s.f + 6.5, '#FBF7EC'); }
  gQuad(AVE - 7, Math.max(LO, -380), AVE + 7, Math.min(HI, AVE_A), '#FBF7EC'); gQuad(AVE - 7, Math.max(LO, AVE_B), AVE + 7, Math.min(HI, F_END + 500), '#FBF7EC'); gQuad(-AVE - 7, Math.max(LO, AVE_C), -AVE + 7, Math.min(HI, F_END + 500), '#FBF7EC');
  if (HI > RIV_DA && LO < RIV_DB) { gStrip(RIVER, 40, 0, '#DDD0B4'); gStrip(RIVER, 33, 0, '#9FC3EA', 0, -3, 0, 1e9, true); gStrip(RIVER, 26, -3, '#BBD6F2', 0, -3); gStrip(RIVER, 3, -15 + Math.sin(now / 1500) * 2, 'rgba(255,255,255,.6)'); }
  drawPiers(gQuad);
  { const c0 = rgba('#D8CCB1'), c1 = rgba('#FFFEFA'); for (const n of stations) { if (n.lvl === 0 || n.f < LO || n.f > HI || !proj((n.x + n.px) / 2, n.f - 2, 0)) continue; const rx = 54 * ps, ry = 31 * ps * 0.66; gDisc(px, py + 3.2 * ps, rx, ry, c0); gDisc(px, py, rx, ry, c1); } }
  for (const e of exams) { if (e.f < LO || e.f > HI) continue; gQuad(-100, e.f - 16, 100, e.f + 14, '#FBF7EC'); }
  for (const r of ripples) { const t = (now - r.t0) / 1000; if (t < 0 || !proj(r.n.px, r.n.f, 0)) continue; const rad = t * 250, a = Math.max(0, 1 - t / 1.5), lw = (5 + t * 5) * ps / 2; G.ring(px, py, rad * ps + lw, rad * ps * 0.64 + lw, rad * ps - lw, rad * ps * 0.64 - lw, rgba('#F5B820', 0.7 * a), 56); }
  DF = dgl; drawLine(sgl);
  if (W && proj(...at(W.s), 6)) { const g = 20 * ps * (1 + Math.sin(now / 60) * 0.12); gDisc(px, py, g * 1.6, g * 1.6, rgba('rgba(252,215,109,.4)')); gDisc(px, py, g * 0.6, g * 0.6, rgba('#FFF6DA')); }
  if (!T.riding && !W && where === 'map' && proj(T.x, T.f, 0)) { const u = REDUCED ? 0.6 : (now / 2200) % 1, r = (20 + u * 32) * ps, lw = 2 * ps; G.ring(px, py, r + lw, r * 0.64 + lw, r - lw, r * 0.64 - lw, rgba(SEG[segOfS(T.c.value)].c, 0.75 * (1 - u))); }
}
function gGarland(g, now) {
  const e = g.t0 < 0 ? 99 : (now - g.t0) / 1000; if (e <= 0) return;
  if (!proj(g.a[0], g.a[1], g.a[2])) return; const x0 = px, y0 = py, s0 = ps; if (!proj(g.b[0], g.b[1], g.b[2])) return;
  const s = (s0 + ps) / 2, k = Math.min(1, e / 0.42), x1 = x0 + (px - x0) * k, y1 = y0 + (py - y0) * k;
  if (x0 < -40 && x1 < -40) return; if (x0 > VW + 40 && x1 > VW + 40) return;
  const wob = e < 2.2 ? Math.exp(-2.6 * e) * Math.cos(e * 12) : 0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + g.sag * 2 * s * k * (1 + wob * 1.5);
  if (g.post) { const w = Math.max(0.7, 1.3 * s), col = rgba('#8A7A5C'); proj(g.a[0], g.a[1], 0); G.line(px, py, x0, y0, w, col); if (k >= 1) { proj(g.b[0], g.b[1], 0); G.line(px, py, x1, y1, w, col); } }
  { const col = rgba('rgba(58,43,31,.6)'), w = Math.max(0.5, 0.8 * s); let qx = x0, qy = y0; for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t, bx = u * u * x0 + 2 * u * t * mx + t * t * x1, by = u * u * y0 + 2 * u * t * my + t * t * y1; G.line(qx, qy, bx, by, w, col); qx = bx; qy = by; } }
  const n = g.n;
  for (let i = 1; i < n; i++) {
    const t = i / n, u = 1 - t, bx = u * u * x0 + 2 * u * t * mx + t * t * x1, by = u * u * y0 + 2 * u * t * my + t * t * y1, col = GCOL[(i + g.ph) % 6];
    if (g.flags) { const z = 4.6 * s; G.tri(bx - z * 0.55, by, bx + z * 0.55, by, bx, by + z, rgba(col)); continue; }
    const lit = e > 0.12 + t * 0.4, tw = !lit ? 0 : e < 1.6 || REDUCED ? 1 : 0.62 + 0.38 * Math.sin(now / 420 + i * 1.9 + g.ph * 0.7), r = 2 * s;
    if (lit && s > 0.4) gDisc(bx, by + r, r * 1.9, r * 1.9, rgba(col === '#FFFFFF' ? '#FFE9A6' : col, 0.24 * tw));
    gDisc(bx, by + r, r, r, rgba(lit ? col : '#D9CEB6', lit ? 0.55 + 0.45 * tw : 1));
  }
}
function drawGL(now) {
  if (G.lost) return;
  QF = qgl; G.begin(); puckFrame++;
  LO = cam.f + (cam.zoom - 445) / cam.sin; HI = cam.f + 2500;
  const tg = performance.now(); gSky(); gGround(now); PERF.g += performance.now() - tg;
  collect();
  const rp = ripples.length ? ripples[ripples.length - 1] : null, rr = rp ? (now - rp.t0) / 1000 * 250 : 0;
  for (let di = 0; di < DL.length; di++) {
    const o = DL[di];
    if (o.jj !== undefined) { drawCar(o); continue; }
    if (o.lvl !== undefined && o.a) { gGarland(o, now); continue; }
    if (o.sp && o.v) { if (proj(o.x, o.f, 0) && px > -30 && px < VW + 30) gsp(o.sp[o.dir > 0 ? 0 : 1], px, py, ps); continue; }
    if (o === boat) {
      if (proj(o.x, o.f, 0)) {
        const hop = o.st.t >= 0 ? Math.abs(Math.sin(o.st.t * 6)) * Math.max(0, 1 - o.st.t / 1.6) * 9 : 0, bx = px, by = py - hop * ps + Math.sin(now / 700) * 1.2 * ps, th = Math.sin(now / 900) * 0.035, cs = Math.cos(th), sn = Math.sin(th), sp = o.sp;
        const l = -sp.ax * ps, t = -sp.ay * ps, r = l + sp.w * ps, b = t + sp.h * ps;
        G.imgQ(sp.g, bx + l * cs - t * sn, by + l * sn + t * cs, bx + r * cs - t * sn, by + r * sn + t * cs, bx + r * cs - b * sn, by + r * sn + b * cs, bx + l * cs - b * sn, by + l * sn + b * cs);
        if (o.st.t >= 0 && o.st.t < 1.6) for (let i = 0; i < 3; i++) { const u = (o.st.t * 0.8 + i * 0.3) % 1, rad = (3 + u * 5) * ps; gDisc(px + 2 * ps + u * 8 * ps, py - (32 + u * 26) * ps, rad, rad, white(0.7 * (1 - u))); }
      }
      continue;
    }
    if (!proj(o.x, o.f, 0)) continue;
    const s = ps, x = px, y = py;
    if (o.kind === 'b') {
      const sp = o.sp; if (x + sp.w * s < 0 || x - sp.w * s > VW) continue;
      let hop = 0; if (rp && o.q === rp.n && o.on) { const u = (rr - o.dist) / 50; if (u > 0 && u < 1) hop = Math.sin(u * Math.PI) * 0.2; }
      if (!o.on) gsp(sp, x, y, s, s, o.f > paleF ? PALE_W : WHITE);
      else {
        const e = o.t0 < 0 ? 1 : (now - o.t0) / 560;
        if (e <= 0) gsp(sp, x, y, s);
        else if (e >= 1) { o.t0 = -1; gsp(o.spC, x, y - hop * 12 * s, s, s * (1 + hop)); }
        else { if (o.spark) { o.spark = false; burst(x, y - sp.h * s * 0.6, 5, 60); } gsp(sp, x, y, s); const pop = 1 + Math.sin(e * Math.PI) * 0.32; gsp(o.spC, x, y, s * pop, s * pop * (1 + Math.sin(e * Math.PI) * 0.12), white(Math.min(1, e * 1.6))); }
      }
    } else if (o.kind === 'd') {
      if (x + o.sp.w * s < 0 || x - o.sp.w * s > VW) continue;
      gsp(o.sp, x, o.bob ? y + Math.sin(now / 800 + o.bob) * 1.4 * s : y, s);
    } else if (o.kind === 'S') {
      const n = o.n, v = n.bump.value, sx = s * (1 - v * 0.03), sy = s * (1 + v * 0.06);
      if (x > -60 * s && x < VW + 60 * s) G.img(puckG(n), x - PUCK.ax * sx, y - Math.abs(v) * 2.2 * s - PUCK.ay * sy, PUCK.w * sx, PUCK.h * sy);
    } else if (o.kind === 'G') { const a = o.n.arm.value; gsp(gateSprite(o.n), x, y, s * (1 - a * 0.025), s * (1 + a * 0.05)); }
    else if (o.kind === 'L') {
      const sg = o.s, m = sg.lm; if (x + m.w * s < -10 || x - m.w * s > VW + 10) continue;
      gsp(sightSprite(sg), x, y, s);
      if (sg.slot) { const sl = liveG(sg), b = sl.box; G.img(sl.g, x + b[0] * s, y + b[1] * s, (b[2] - b[0]) * s, (b[3] - b[1]) * s); }
    }
  }
  { const y = HOR - 4; G.vgrad(0, y, VW, 12, rgba('rgba(248,243,233,1)'), rgba('rgba(248,243,233,.94)')); G.vgrad(0, y + 12, VW, 33, rgba('rgba(248,243,233,.94)'), rgba('rgba(248,243,233,.55)')); G.vgrad(0, y + 45, VW, 55, rgba('rgba(248,243,233,.55)'), rgba('rgba(248,243,233,0)')); }
  for (const p of parts) {
    const a = clamp(1 - p.life / p.max);
    if (p.kind === 'conf') { const cs = Math.cos(p.rot), sn = Math.sin(p.rot), hw = p.sz / 2, hh = p.sz / 4; G.quadAA(p.x - hw * cs + hh * sn, p.y - hw * sn - hh * cs, p.x + hw * cs + hh * sn, p.y + hw * sn - hh * cs, p.x + hw * cs - hh * sn, p.y + hw * sn + hh * cs, p.x - hw * cs - hh * sn, p.y - hw * sn + hh * cs, rgba(p.col, Math.min(1, a * 2))); }
    else { const r = p.kind === 'puff' ? p.sz * (1.4 - a * 0.6) : p.sz * (0.5 + a * 0.5); gDisc(p.x, p.y, r, r, rgba(p.col, p.kind === 'puff' ? a * 0.7 : a)); }
  }
  G.end();
}
const DL = [], DM = [], PERF = { n: 0, ms: 0, g: 0 };
// houses and trees ahead of the learner (not yet coloured) are paler than those behind; `paleF` is where «ahead» begins
const PALE = 0.66, PALE_W = white(PALE); let paleF = 0;
const byF = (a, b) => b.f - a.f;
// everything that stands, far to near. The statics are sorted once; the few moving things are sorted and merged in.
function collect() {
  const hiS = cam.f + XFAR; DM.length = 0; paleF = at(Math.max(reach.value, W ? W.s : 0))[1] + 170;
  for (const k of cars) if (KINDS[T.kind].cars === 3 || k.jj === 0) DM.push(k);
  for (const g of garlands) if (g.t0 !== 0 && g.f > LO && g.f < hiS) DM.push(g);
  for (const t of traffic) if (t.f > LO && t.f < cam.f + 1100) DM.push(t);
  DM.sort(byF);
  let j = 0, k = 0; const m = DM.length;
  for (const o of statics) { if (o.f < LO - 30 || o.f > (o.far ? HI : hiS)) continue; while (j < m && DM[j].f > o.f) DL[k++] = DM[j++]; DL[k++] = o; }
  while (j < m) DL[k++] = DM[j++];
  DL.length = k;
}
function draw(now) {
  const c = ctx; c.setTransform(DPR, 0, 0, DPR, 0, 0); QF = q2d;
  LO = cam.f + (cam.zoom - 445) / cam.sin; HI = cam.f + 2500;
  const tg = performance.now(); drawSky(); drawGround(now); PERF.g += performance.now() - tg;
  // everything that stands: far to near
  collect();
  const rp = ripples.length ? ripples[ripples.length - 1] : null, rr = rp ? (now - rp.t0) / 1000 * 250 : 0;
  for (const o of DL) {
    if (o.jj !== undefined) { drawCar(o); continue; }
    if (o.lvl !== undefined && o.a) { drawGarland(o, now); continue; }
    if (o.sp && o.v) { if (proj(o.x, o.f, 0) && px > -30 && px < VW + 30) dsp(o.sp[o.dir > 0 ? 0 : 1], px, py, ps); continue; }
    if (o === boat) { if (proj(o.x, o.f, 0)) { const hop = o.st.t >= 0 ? Math.abs(Math.sin(o.st.t * 6)) * Math.max(0, 1 - o.st.t / 1.6) * 9 : 0; c.save(); c.translate(px, py - hop * ps + Math.sin(now / 700) * 1.2 * ps); c.rotate(Math.sin(now / 900) * 0.035); dsp(o.sp, 0, 0, ps); c.restore(); if (o.st.t >= 0 && o.st.t < 1.6) { for (let i = 0; i < 3; i++) { const u = (o.st.t * 0.8 + i * 0.3) % 1; c.fillStyle = `rgba(255,255,255,${(0.7 * (1 - u)).toFixed(2)})`; c.beginPath(); c.arc(px + 2 * ps + u * 8 * ps, py - (32 + u * 26) * ps, (3 + u * 5) * ps, 0, 7); c.fill(); } } } continue; }
    if (!proj(o.x, o.f, 0)) continue;
    const s = ps, x = px, y = py;
    if (o.kind === 'b') {
      const sp = o.sp; if (x + sp.w * s < 0 || x - sp.w * s > VW) continue;
      let hop = 0; if (rp && o.q === rp.n && o.on) { const u = (rr - o.dist) / 50; if (u > 0 && u < 1) hop = Math.sin(u * Math.PI) * 0.2; }
      if (!o.on) { if (o.f > paleF) { c.globalAlpha = PALE; dsp(sp, x, y, s); c.globalAlpha = 1; } else dsp(sp, x, y, s); }
      else {
        const e = o.t0 < 0 ? 1 : (now - o.t0) / 560;
        if (e <= 0) dsp(sp, x, y, s);
        else if (e >= 1) { o.t0 = -1; dsp(o.spC, x, y - hop * 12 * s, s, s * (1 + hop)); }
        else { if (o.spark) { o.spark = false; burst(x, y - sp.h * s * 0.6, 5, 60); } dsp(sp, x, y, s); const pop = 1 + Math.sin(e * Math.PI) * 0.32; c.globalAlpha = Math.min(1, e * 1.6); dsp(o.spC, x, y, s * pop, s * pop * (1 + Math.sin(e * Math.PI) * 0.12)); c.globalAlpha = 1; }
      }
    } else if (o.kind === 'd') {
      if (x + o.sp.w * s < 0 || x - o.sp.w * s > VW) continue;
      dsp(o.sp, x, o.bob ? y + Math.sin(now / 800 + o.bob) * 1.4 * s : y, s);
    } else if (o.kind === 'S') drawPuck(o.n);
    else if (o.kind === 'G') { const a = o.n.arm.value, sp = gateSprite(o.n); dsp(sp, x, y, s * (1 - a * 0.025), s * (1 + a * 0.05)); }
    else if (o.kind === 'L') {
      const sg = o.s, m = sg.lm; if (x + m.w * s < -10 || x - m.w * s > VW + 10) continue;
      dsp(sightSprite(sg), x, y, s);
      c.save(); c.translate(x, y); c.scale(s, s); m.live(c, sg.st); c.restore();
    }
  }
  // the haze over the far ground
  c.fillStyle = fogG; c.fillRect(0, HOR - 4, VW, 100);
  // particles
  for (const p of parts) {
    const a = clamp(1 - p.life / p.max);
    if (p.kind === 'conf') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = Math.min(1, a * 2); c.fillStyle = p.col; c.fillRect(-p.sz / 2, -p.sz / 4, p.sz, p.sz / 2); c.restore(); c.globalAlpha = 1; }
    else { c.globalAlpha = p.kind === 'puff' ? a * 0.7 : a; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.kind === 'puff' ? p.sz * (1.4 - a * 0.6) : p.sz * (0.5 + a * 0.5), 0, 7); c.fill(); c.globalAlpha = 1; }
  }
}
function placePlates() {
  for (const p of plates) {
    const ok = proj(p.x, p.f, p.z) && ps > 0.27 && py > HOR + 26 && py < CH + 80 && px > -160 && px < VW + 160 && where === 'map';
    if (ok !== p.on) { p.on = ok; p.e.classList.toggle('cm-off', !ok); }
    if (!ok) continue;
    const k = clamp(ps * 1.02, 0.46, p.n && p.n.gate ? 0.86 : p.n ? 0.8 : 1.04);
    if (p.side === undefined && p.lab) p.side = p.lab.classList.contains('cm-R') ? -1 : p.lab.classList.contains('cm-L') ? 1 : 0;
    p.k = k; p.ps = ps; p.op = clamp((ps - 0.27) / 0.08);
    if (p.lab.classList.contains('cm-side')) { p.ay = py; continue; }   // a station plate: its side is chosen below
    if (p.w) { const w = (p.n && p.n === sel ? p.lab.offsetWidth : p.w) * k; if (p.side > 0) px = Math.min(px, VW - 6 - w); else if (p.side < 0) px = Math.max(px, 6 + w); else px = clamp(px, 6 + w / 2, VW - 6 - w / 2); }   // a plate never leaves the screen sideways
    p.sx = px; p.sy = py;
  }
  // Every station near enough is named (the NEAR_PLATES nearest and always the selected one), and its plate is clearly its own:
  // beside the puck, with a tail. A plate never lies on the face of a puck (every number stays readable) nor on a nearer plate;
  // A plate yields only to pucks about as near as its own or nearer: a far puck behind it is covered, as a near thing hides a
  // far one (else the near station went nameless while the far ones were named).
  // A plate keeps its own side (the free side of its puck) and never jumps across while the camera moves: when that side is taken
  // it quietly fades out and comes back there. Only the selected station may stand on the other side, and it stays there while it can.
  const pucks = [];
  for (const n of stations) { if (n.f > cam.f + XFAR || !proj(n.px, n.f, 0) || py < HOR) continue; pucks.push({ n, s: ps, r: [px - 21 * ps, py - 38 * ps, px + 21 * ps, py - 8 * ps] }); }   // the face of the puck, where its number is
  const hits = (r, q) => r[0] < q[2] && q[0] < r[2] && r[1] < q[3] && q[1] < r[3];
  // free: on screen and on nobody; p.hit says it was another plate or puck that stood in the way (not the edge of the screen)
  const free = (p, r) => { if (!(r[0] > 4 && r[2] < VW - 4 && r[1] > HOR + 20)) return false; if (kept.some((q) => hits(r, q)) || pucks.some((q) => q.n !== p.n && q.s > p.ps * 0.8 && hits(r, q.r))) { p.hit = true; return false; } return true; };
  const shown = plates.filter((p) => p.on && p.w).sort((a, b) => (b.n === sel) - (a.n === sel) || b.ps - a.ps), kept = [];   // the nearest first (k is capped, ps is not)
  let named = 0; const bt = boardTop() - 6;
  for (const p of shown) {
    let r = null; p.hit = false;
    if (p.lab.classList.contains('cm-side')) {
      const n = p.n;
      // a station whose puck is hidden by the board takes no place among the named: the places go to the ones in sight
      if (n !== sel && p.ay > bt) { /* not in sight */ } else if (n === sel || named < NEAR_PLATES) {
        for (const side of n === sel ? [p.side, -p.side] : [p.pref]) {
          if (!proj(n.px + side * SIDE_X, n.f, SIDE_Z)) continue;
          const c = plateRect(p, side, px, py);
          if (free(p, c)) { r = c; if (side !== p.side) { p.side = side; p.lab.classList.toggle('cm-L', side > 0); p.lab.classList.toggle('cm-R', side < 0); } p.sx = px; p.sy = py; break; }
        }
        if (n !== sel) named++;
      }
      // fading out, the plate still rides with its puck instead of hanging where it was
      if (!r && proj(n.px + p.side * SIDE_X, n.f, SIDE_Z)) { plateRect(p, p.side, px, py); p.sx = px; p.sy = py; }
    } else { const c = plateRect(p); if (free(p, c)) r = c; }
    // a plate that was just pushed away by a collision does not come back in the next frame: a short hold keeps it from blinking.
    // A plate that simply comes into sight (or gets its place among the named) shows at once.
    // (short: a longer one let a near station ride past unnamed while the far ones were named)
    const now = performance.now();
    if (!r) { if (p.hit) p.hidAt = now; } else if (p.hid && p.n !== sel && now - (p.hidAt || 0) < 150) r = null;
    p.hid = !r;
    if (r) kept.push(r);
    { const v = p.n ? p.n.bump.value : 0; p.e.style.transform = `translate3d(${p.sx.toFixed(1)}px,${p.sy.toFixed(1)}px,0) scale(${(p.k * (1 + v * 0.02)).toFixed(4)}) rotate(${(v * 0.7).toFixed(2)}deg)`; }
    p.e.style.opacity = r ? p.op.toFixed(2) : '0';
  }
  for (const p of plates) if (p.on && !p.w) p.e.style.opacity = '0';
}
function placeCars(dt) {
  const c = T.c;
  cars.forEach((k) => {
    const u = c.value + k.jj * GAP + k.lag.value, [x, f] = at(u), a = at(u - 6), b = at(u + 6);
    k.x = x; k.f = f; k.a = Math.atan2(b[0] - a[0], b[1] - a[1]);
    if (k.jj === 0) { T.f = f; T.x = x; }
  });
}

// ================================================================= the test and scenario hooks
const mid = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; };
const boardTop = () => board.getBoundingClientRect().top;
const onScreen = (x, y) => (y > HOR + 30 && y < boardTop() - 8 && x > 8 && x < VW - 8 ? [Math.round(x), Math.round(y)] : null);
const hooks = {
  state: () => L.filter((d) => d.kind !== 'start').map((d) => (d.kind === 'exam' ? { id: d.id, passed: d.passed } : { id: d.id, done: d.done, total: d.total })),
  at: () => sel && sel.id, where: () => where, board: () => mode, vehicle: () => KINDS[T.kind].name, reach: () => ({ s: Math.round(reach.value), to: Math.round(reach.target), shore: Math.round(SHORE_S), total: Math.round(S_TOTAL), seg: segOfS(reach.value), ends: SR.map((r) => Math.round(r[1])) }), stand: (id) => Math.round(N[id].s),
  busy: () => T.riding || playing || !!W || performance.now() < partyUntil || Math.abs(dive.value - dive.target) > 0.03 || (mode === 'open' && Math.abs(boardY.value) > 6) || (!!ext && ext.busy && ext.busy()),
  go, up, poke, street: () => ext,
  back: () => mid(xstreet.querySelector('.sh-back')),
  // where a sight is right now (viewport px), or null when it is off screen, in the haze or under the board
  toy: (name) => { const s = toys[name]; if (!s || !proj(s.x, s.f, 0) || ps < 0.3) return null; const x = px, y = py, k = ps, h = s.lm ? s.lm.ay : 26, w = s.lm ? s.lm.w : 40;
    for (const fy of [0.45, 0.3, 0.6, 0.75, 0.15]) for (const fx of [0, -0.18, 0.18]) { const p = onScreen(x + fx * w * k, y - fy * h * k), hit = p && pick(p[0], p[1]); if (hit && hit.toy === name) return p; } return null; },
  toyState: (name) => ({ t: toys[name].st.t, w: toys[name].st.w || 0 }),
  // where to tap a node: its plate, its puck, its gate, or a house of its quarter
  point: (id) => { const n = N[id]; if (!n || !n.plate || !n.plate.on || n.plate.hid) return null; const r = plateRect(n.plate); return onScreen((r[0] + r[2]) / 2, (r[1] + r[3]) / 2); },
  plateSide: (id) => { const n = N[id]; return n && n.plate && n.plate.on && !n.plate.hid ? n.plate.side : 0; },
  puck: (id) => { const n = N[id]; return n && n.px !== undefined && proj(n.px, n.f, 14) ? onScreen(px, py) : null; },
  gate: (code) => { const n = N[`exam-${code}`]; return n && proj(-62, n.f, 30) ? onScreen(px, py) : null; },
  house: (id) => { const n = N[id]; if (!n) return null; for (const it of n.items) { if (it.tree || !proj(it.x, it.f, 10) || ps < 0.34) continue; const p = onScreen(px, py); if (p && pick(p[0], p[1]) && pick(p[0], p[1]).id === id) return p; } return null; },
  pick: (x, y) => pick(x, y),
  empty: () => { for (let y = HOR + 60; y < boardTop() - 20; y += 14) for (let x = 20; x < VW - 20; x += 14) if (!pick(x, y)) return [x, y]; return null; },
  // where the vehicle and the selected node are on screen, and where the board begins: the vehicle must be above it
  layout: () => { proj(T.x, T.f, 12); const v = [Math.round(px), Math.round(py)]; let s = null; if (sel) { proj(sel.px ?? 0, sel.f, 10); s = [Math.round(px), Math.round(py)]; } return { vehicle: v, selected: s, boardTop: Math.round(boardTop()), headBottom: HOR - 76 }; },
  quarter: (id) => { const n = N[id]; return { all: n.items.length, on: n.items.filter((i) => i.on).length }; },
  garlands: () => ({ all: garlands.length, lit: garlands.filter((g) => g.t0 !== 0).length }),
  perf: () => ({ cad: +CAD.toFixed(1), soft: SOFT_GL, gl: !!G, mq: MQ, scale: scaleNow, quads: G ? G.quads : 0, pages: G ? G.pages.length : 0, quality: QUALITY, draws: PERF.n, drawMs: +(PERF.ms / (PERF.n || 1)).toFixed(2), groundMs: +(PERF.g / (PERF.n || 1)).toFixed(2), items: DL.length }),
  button: () => mid(bgo), sound: () => sound.on, works: () => stations.filter((n) => n.work).map((n) => n.id), pulses: () => pulses, gains: () => gains.slice(), rings: () => ripples.length, arc: (id) => +N[id].p.value.toFixed(3),
  // how far to scroll so the node stands a little ahead of the lens
  toyScroll: (name) => Math.round(scrollOfF(clamp(toys[name].f - (name === 'boat' ? 430 : toys[name].lm.w > 150 ? 400 : 190), FMIN, FMAX)) - scroller.scrollTop),
  scrollFor: (id) => Math.round(scrollOfF(clamp(N[id].f - 230, FMIN, FMAX)) - scroller.scrollTop),
};

// ---- open at the learner's station: the first open one that is started and not finished
resize();
listen(window, 'resize', resize, { passive: true });
{
  const asked = opts.startAt && N[opts.startAt] && N[opts.startAt].d.kind === 'station' ? N[opts.startAt] : null;
  const n = asked || stations.find((x) => isOpen(x) && x.d.done > 0 && left(x.d) > 0) || stations.find((x) => isOpen(x) && left(x.d) > 0) || stations.find(isOpen) || stations[0];
  select(n);
  T.c.value = T.c.target = T.dest = n.s; T.kind = kindAt(n.s); placeCars(0);
  camF = camS.value = camS.target = camHome(); camX.value = camX.target = xAt(camF + 40) * 0.1 + seaBias(camF);
  scroller.scrollTop = scrollOfF(camF); lastTop = camSet = scroller.scrollTop;
  measure(); paintBoard(n, 1); mode = 'open';
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (dead) return; measure(); fontsOK = true; dirty = true; });
  // exams already passed (the stand keeps them between visits): their garlands hang, the gold inlay is laid
  exams.forEach((e) => { if (e.d.passed) { lightGarlands(e.lvl, 1e9, -1); goldS = Math.max(goldS, e.s); stations.forEach((x) => { if (x.s <= e.s) x.waved = true; }); } });
  // back from a lesson: straight to the street of its station
  if (opts.street && asked) diveIn(asked, true, opts.street);
}

let prevF = camF, age = 0, ticks = 0, idle = 0, lastNote = 0;
const HOME_TOP = scroller.scrollTop;
function frame(dt, tms) {
  const now = performance.now();
  // the vehicle along the line
  const c = T.c, v0 = c.velocity;
  step(c, dt);
  const accel = clamp((c.velocity - v0) / Math.max(dt, 1e-3), -9000, 9000);
  if (T.riding) {
    if (!T.arrived && (T.dest - c.value) * T.dir <= 2) { T.arrived = true; arrive(c.velocity); }
    if (T.arrived && Math.abs(c.value - T.dest) < 1 && Math.abs(c.velocity) < 8) {
      c.value = T.dest; c.velocity = 0; T.riding = false;
      if (T.onStop) { const f = T.onStop; T.onStop = null; f(); }
      else if (pendingExam && pendingExam === sel) { const n = pendingExam; pendingExam = null; passExam(n); }
      else if (queued) { const q = queued; queued = null; go(q); }
    }
  }
  const speed = Math.abs(c.velocity);
  cars.forEach((k) => { const rank = (1 - k.jj * T.dir) / 2; k.lag.velocity -= accel * dt * lerp(0.12, 0.62, rank); step(k.lag, dt); k.lag.value = clamp(k.lag.value, -12, 12); });
  placeCars(dt);
  { const kd = kindAt(c.value); if (kd !== T.kind) { T.kind = kd; if (!REDUCED) { T.morph.velocity += 16; cars.forEach((k) => { k.lag.velocity += k.jj * 240; }); if (proj(T.x, T.f, 16)) burst(px, py, 12, 90, 'puff'); sound.pop(); } } }
  step(T.morph, dt); step(reach, dt);
  sound.hum(where === 'map' ? speed / 900 : 0);
  // the wave of a passed exam
  if (W) {
    W.s = Math.min(W.end, W.s + W.speed * dt); goldS = Math.max(goldS, W.s);
    const [, wf] = at(W.s);
    stations.forEach((n) => { if (n.s <= W.s && !n.waved && left(n.d) === 0) { n.waved = true; paintNode(n); setQuarter(n, true, now); n.bump.velocity += 18; sound.bell(523.25 * [1, 1.125, 1.25, 1.5, 1.667][n.d.n % 5], { vol: 0.07 }); } });
    const lit = lightGarlands(exams.find((e) => e.s >= W.end - 1).lvl, wf + 30, now);
    if (lit && now - lastNote > 90) { lastNote = now; sound.note(W.note++, { vol: 0.045, dur: 0.7 }); }
    if (W.s >= W.end) { const f = W.done; W = null; f(); }
  }
  // sights that are playing
  for (const s of SIGHTS) { const st = s.st; if (st.t >= 0) { st.t += dt; if (st.t > s.lm.dur) st.t = -1; } }
  if (boat.st.t >= 0) { boat.st.t += dt; if (boat.st.t > 1.8) boat.st.t = -1; }
  { const st = toys.wheel.st; st.a += (0.12 + st.w) * dt * (REDUCED ? 0 : 1); st.w *= Math.exp(-0.55 * dt); if (st.w < 0.01) st.w = 0; }
  for (const t of traffic) { const span = t.b - t.a, u = ((now / 1000 * t.v + t.ph * 40) % (span * 2)), fw = u < span; t.x = fw ? t.a + u : t.b - (u - span); t.dir = fw ? 1 : -1; }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; } p.vy += p.g * dt; p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 1.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
  while (ripples.length && now - ripples[0].t0 > 1800) ripples.shift();

  // the camera rides with the vehicle (or the wave) until the person scrolls; then the scroll is the camera
  step(dive, dt); age += dt;
  if (++ticks < 20 && !camGoal && !T.riding) { scroller.scrollTop = HOME_TOP; lastTop = scroller.scrollTop; }   // the page settles: stay where we opened
  const dv = clamp(dive.value, 0, 1.04), inStreet = where === 'street' || dv > 0.02;
  if (inStreet) scroller.scrollTop = lastTop;             // the map does not fly while we are down on the street
  const top = scroller.scrollTop;
  if (camGoal && Math.abs(top - camSet) > 3) camGoal = null;
  if (camGoal) {
    camS.target = clamp(camGoal(), FMIN, FMAX);
    step(camS, dt); camF = camS.value; scroller.scrollTop = scrollOfF(camF); camSet = scroller.scrollTop;
    if (!T.riding && !W && !playing && Math.abs(camS.value - camS.target) < 0.6 && Math.abs(camS.velocity) < 3) camGoal = null;
  } else {
    if (Math.abs(top - lastTop) > 2 && mode === 'open' && !playing && !inStreet && age > 0.8 && ticks > 30) mode = 'peek';   // the person flies on: the board ducks
    camF = fOfScroll();
  }
  lastTop = scroller.scrollTop;
  const vF = (camF - prevF) / Math.max(dt, 1e-3); prevF = camF;
  camX.target = lerp(xAt(camF + 40) * 0.1 + seaBias(camF), sel && sel.px !== undefined ? sel.px : 0, clamp(dive.target)); step(camX, dt);
  zoom.target = -clamp(Math.abs(vF) / 9, 0, 110); step(zoom, dt);
  const moved = Math.abs(cam.f - camF) > 0.02 || Math.abs(cam.x - camX.value) > 0.02 || Math.abs(zoom.value - (cam.zoom - dv * 400)) > 0.05 || dv !== frame.dv;
  cam.f = camF; cam.x = camX.value; cam.zoom = zoom.value + dv * 400;
  { const th = TH0 + dv * 0.26; cam.cos = Math.cos(th); cam.sin = Math.sin(th); }
  // the dive: the map tilts and rushes at us, fades, and the street comes up
  if (dv !== frame.dv) {
    frame.dv = dv;
    view.style.opacity = (1 - range(dv, 0.4, 0.75)).toFixed(3); view.style.visibility = dv > 0.985 ? 'hidden' : '';
    head.style.opacity = dock.style.opacity = sndBtn.style.opacity = (1 - range(dv, 0.1, 0.5)).toFixed(3);
    head.style.visibility = sndBtn.style.visibility = dv > 0.5 ? 'hidden' : '';
    const so = range(dv, 0.3, 0.7).toFixed(3);
    xstreet.style.opacity = so; if (dv < 0.02 && where === 'map' && ext) { ext.destroy(); ext = null; xstreet.hidden = true; xstreet.innerHTML = ''; }
  }
  if (back && where === 'map' && dv < 0.12) {              // back on the map: the quarter of the station blooms in front of us
    back = false; mode = 'open';
    if (sel) { paintBoard(sel, 1); sel.bump.velocity += 8; }
    if (gainOnReturn) { if (finale === gainOnReturn) { finale = null; fete(gainOnReturn); } else bloom(gainOnReturn); gainOnReturn = null; }
  }

  let springs = false;
  nodes.forEach((n) => {
    if (!n.plate) return;
    const d = Math.abs(c.value - n.s);
    if (d < 16 && !n.near) { n.near = true; if (T.riding && !T.arrived) { n.bump.velocity += clamp(speed / 70, 2, 9); if (n.arm) n.arm.velocity += clamp(speed / 60, 3, 10); sound.tick(); } } else if (d > 44) n.near = false;
    step(n.bump, dt); step(n.p, dt); if (n.arm) step(n.arm, dt);
    if (Math.abs(n.bump.value) > 0.002 || Math.abs(n.bump.velocity) > 0.02 || Math.abs(n.p.value - n.p.target) > 0.001 || (n.arm && (Math.abs(n.arm.value) > 0.002 || Math.abs(n.arm.velocity) > 0.02))) springs = true;
  });

  // something moves and wants every frame (a ride, a scroll, a spring, a party): `alive`. Ambient life alone does not count.
  const alive = moved || springs || Math.abs(reach.value - reach.target) > 0.6 || T.riding || speed > 1 || !!W || parts.length > 0 || ripples.length > 0 || now < partyUntil || Math.abs(T.morph.value) > 0.01 || toys.wheel.st.w > 0 || SIGHTS.some((s) => s.st.t >= 0) || boat.st.t >= 0 || statics.blooming;
  // while it does, the buffer may be coarser (MQ, see above); it is full again a moment after everything has come to rest
  {
    const flying = alive || (dv > 0.02 && dv < 0.99), real = lastT ? now - lastT : 16.7; lastT = now;
    stillFor = flying ? 0 : stillFor + dt;
    if (!flying && stillFor > 0.5 && real < 80) {
      const was = CAD; CAD += (real - CAD) * 0.1; cadN++;
      // the cap was found after the fuse took it for slowness: give the flight its full sharpness back
      if (was <= 26 && CAD > 26 && cadN > 20 && MQ < MQ0) { MQ = MQ0; badWin = 0; }
    }
    const want = flying ? MQ : stillFor > 0.22 ? 1 : scaleNow;
    if ((want !== scaleNow && !REDUCED) || pendR) { scaleNow = REDUCED ? 1 : want; pendR = false; rescale(); skipN = 4; }   // before the frame is drawn: a resized buffer is empty
    // the fuse: when flying frames stay long, or keep being skipped, the flight gets one step coarser — for good
    if (flying && MQ > 0.5 && age > 2) {
      if (skipN > 0) skipN--;
      else {
        moveN++; moveMs += Math.min(real, 100); if (real > Math.max(25, CAD * 1.5)) moveLong++;
        if (moveN >= 24) { if (moveMs / moveN > Math.max(21, CAD * 1.25) || (moveLong >= 2 && ++badWin >= 2)) { MQ = MQ > 0.75 ? 0.75 : MQ > 0.625 ? 0.625 : 0.5; badWin = 0; } moveN = moveMs = moveLong = 0; }
      }
    } else if (!flying) moveN = moveMs = moveLong = 0;
  }
  // draw only when something has changed; ambient life (water, traffic, twinkle) ticks at half rate
  const lively = alive || dirty;
  if (dv < 0.99 && (lively || (++idle & 1) === 0)) {
    const t0 = performance.now(); if (G) drawGL(now); else draw(now); PERF.n++; PERF.ms += performance.now() - t0;
    if (moved || dirty || springs) placePlates();
    dirty = false;
  }
  // a weak device: when moving frames stay long, the canvas gets coarser (never the text: the plates and the board are DOM)
  if (!G && lively && age > 2 && QUALITY > 0.5) {   // only the 2D path: with a video card the map coarsens in flight alone (MQ) and is sharp again at rest
   slowN++; slowMs += dt * 1000; if (slowN >= 50) { if (slowMs / slowN > Math.max(27, CAD * 1.25)) { QUALITY = QUALITY > 0.75 ? 0.75 : 0.5; pendR = true; } slowN = slowMs = 0; } }
  statics.blooming = false; for (const n of stations) { for (const it of n.items) if (it.on && it.t0 > 0) { statics.blooming = true; break; } if (statics.blooming) break; }

  // the board
  const bh = board.offsetHeight;
  boardY.target = mode === 'open' ? 0 : mode === 'peek' ? Math.max(0, bh - PEEK) : bh + 40;
  if (drag && drag.on) { boardY.value = boardY.target = drag.y; boardY.velocity = 0; } else step(boardY, dt); step(boardBump, dt); step(goalBump, dt); step(fillS, dt);
  board.style.transform = `translate3d(0, ${Math.max(-10, boardY.value).toFixed(1)}px, 0) scale(${(1 + boardBump.value * 0.01).toFixed(4)}, ${(1 - boardBump.value * 0.016).toFixed(4)})`;
  bfill.style.transform = `scaleX(${clamp(fillS.value, 0, 1).toFixed(4)})`;
  for (const l of letters) {
    if (l.done) continue;
    const x = step(l.s, dt), v = l.s.velocity;
    if (Math.abs(x) < 0.05 && Math.abs(v) < 0.5) { l.done = true; l.e.style.transform = ''; l.e.style.opacity = ''; continue; }
    l.e.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(${clamp(-v / 55, -16, 16).toFixed(1)}deg)`;
    l.e.style.opacity = clamp(1.25 - Math.abs(x) / 150).toFixed(2);
  }
  goal.style.transform = `scale(${(1 + goalBump.value * 0.035).toFixed(4)})`;
}

// ---- the loop: it runs only while the map is on screen (stopped when the app is hidden and for good in destroy())
let rafId = 0, running = false, rafTs = 0;
const tick = (t) => { if (!running) return; const dt = rafTs ? Math.min((t - rafTs) / 1000, 1 / 20) : 1 / 60; rafTs = t; frame(dt, t); rafId = requestAnimationFrame(tick); };
const start = () => { if (running || dead || document.hidden) return; running = true; rafTs = 0; rafId = requestAnimationFrame(tick); };
const stop = () => { running = false; cancelAnimationFrame(rafId); sound.hum(0); };
listen(document, 'visibilitychange', () => (document.hidden ? stop() : start()));
start();

const statsEl = $('stats');
function setStats(s) { if (!s) return; statsEl.innerHTML = `<div class="cm-stats"><b class="cm-r">${s.streak | 0}</b><i>дн</i><b class="cm-g">${s.xp | 0}</b><i>опыт</i></div>`; }
setStats(opts.stats);

// ---- new data from the app (a lesson was done, an old topic moved on). Only gains are animated; the caller rebuilds
// the map when progress goes back (the stand's reset).
function update(line, { animate = true } = {}) {
  if (dead) return;
  for (const nd of line) {
    const n = N[nd.id]; if (!n || nd.kind !== 'station') continue;
    const d = n.d, was = d.done;
    d.lessons.forEach((l, i) => { if (nd.lessons[i]) l.passed = nd.lessons[i].passed; });
    d.exits.forEach((x) => { const y = nd.exits.find((q) => q.id === x.id); if (y) { x.done = y.done; x.total = y.total; } });
    d.done = nd.done; d.total = nd.total;
    if (ext && n === sNode && ext.sync) ext.sync({ animate });
    if (d.done > was) {
      gains.push({ id: d.id, from: was, to: d.done });
      if (where === 'street' && n === sNode) afterLesson(n);
      else { paintNode(n); if (left(d) === 0 && !n.feted && animate && where === 'map' && !playing) { n.feted = true; fete(n); } else if (animate && where === 'map') bloom(n); else { setQuarter(n, false); n.feted = left(d) === 0; } }
    } else if (d.done < was) { paintNode(n); n.feted = false; }
  }
  paintGoal(); setReach(animate); dirty = true;
  if (sel && mode !== 'hide' && !playing) paintBoard(sel, 1, true);
}
function destroy() {
  if (dead) return; dead = true;
  stop(); offs.forEach((f) => f()); offs.length = 0;
  if (ext) { try { ext.destroy(); } catch (e) { /* ignore */ } ext = null; }
  sound.destroy();
  if (G) { try { G.destroy(); } catch (e) { /* ignore */ } G = null; }
  cv.width = cv.height = 0; spCache.clear();
  root.innerHTML = ''; root.classList.remove('cm-root', 'cm-reduced');
}
// play the passing of an exam on the map: the vehicle rides to the arch, the garlands stretch from the Start, the stations before it close.
// The caller keeps the state (the server for a real pass, the browser for the stand) and calls this once.
const celebrate = (code) => { const n = N[`exam-${code}`]; if (!n || n.d.passed || playing || where !== 'map') return false; if (sel === n && !T.riding) passExam(n); else { pendingExam = n; go(n.id); } return true; };
const passedExams = () => exams.filter((e) => e.d.passed).map((e) => e.code);
// «Next lesson» on the result screen: the house lights up, the street glides to the next one and its lesson opens by itself.
// The street is over: up to the map, the party, the vehicle rides on, and the lesson opens on the next street; an exam that is not
// passed yet stops us at its gate. A touch anywhere stops the trip: the person has decided for themselves.
let trek = 0;
listen(root, 'pointerdown', () => { trek++; }, { capture: true, passive: true });
async function onward(from) {
  const my = ++trek, n = sNode, off = () => dead || trek !== my;
  const until = async (ok) => { do await new Promise((r) => setTimeout(r, 60)); while (!off() && !ok()); return !off(); };
  const calm = () => !hooks.busy();
  if (where !== 'street' || !n || !ext || !(await until(calm))) return;
  const gained = gains.some((g) => g.id === n.id), over = gained && left(n.d) === 0, k = over ? -1 : ext.after(from, gained);
  if (k >= 0) { ext.focus(k); if (await until(calm)) ext.enter(k); return; }
  if (!over) up();                                         // the last house done again: no party, just on to the next street
  if (!(await until(() => where === 'map' && !finale && !gainOnReturn && calm()))) return;
  let to = null;
  for (const x of nodes.slice(nodes.indexOf(n) + 1)) {
    if (x.d.kind === 'exam' ? !x.d.passed : x.d.kind === 'station' && (isOpen(x) || x.d.exits.length) && (left(x.d) > 0 || !gained)) { to = x; break; }
  }
  if (!to) return;
  go(to.id);
  if (!(await until(() => sel === to && !T.riding && mode === 'open' && calm())) || to.d.kind === 'exam') return;
  await wait(450); if (off()) return;
  diveIn(to);
  if (!(await until(() => where === 'street' && ext && calm()))) return;
  await wait(350); if (off()) return;
  ext.enter(Math.max(0, ext.next()));
}
const api = { update, onward, setStats, pause: stop, resume: start, destroy, hooks, celebrate, passedExams };
if (LAB) {
  // the stand only: the same party by a button (nothing goes to the server)
  api.lab = { passExam: celebrate, passed: passedExams };
}
return api;
}
