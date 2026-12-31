// Улица станции: по одному традиционному грузинскому дому на урок, нарисовано кодом. Перенесено из прототипа motion-lab
// (lab/tralebot/course/22-street-houses/street.js). Здесь дом открывает НАСТОЯЩИЙ урок: улица сама ничего не «проходит».
//   createStreet(root, { station, levelPassed, sound, focus: {moduleId, lessonId?}, onOpen(house), onBack() })
//     station: { id, title, ka, state, lessons: [{ key, moduleId, lessonId, title, passed }], exits: [{ id, title, ka, done, total }] }
//     house:   { kind: 'lesson', moduleId, lessonId, index } | { kind: 'exit', moduleId }
//   -> { enter(k), sync({animate}), focus(k), setLevelPassed(on, {animate}), busy(), focused(), houses(), hit(k), destroy() }
// Пройденный урок — покрашенный живой дом; у следующего открыта светящаяся дверь; остальные — бледные эскизы.
// К любому дому можно подойти и зайти. «Тема» — дом, который ведёт в модуль каталога целиком.
// Грузинского здесь нет: все подписи приходят из каталога приложения.
import { spring, loop, clamp, lerp, ease, reducedMotion } from './kit.js';

const plural = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'урок' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'урока' : 'уроков');

// ---------------------------------------------------------------------------------------------------------------
const SW = 164, TOP = 232, BOT = 42;            // a slot in drawing units: width, how far up and down from the ground line
const r1 = (v) => Math.round(v * 10) / 10;
const rng = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
const pop = (p) => ease.outBack(clamp(p), 2.4);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const CSS = `
.sh{position:absolute;inset:0;overflow:hidden;background:linear-gradient(180deg,#CBDDF2 0,#E1EBF2 40%,#F3EEE2 66%,#EFE3CE 100%);font-family:var(--font-ui,'Manrope',system-ui,sans-serif);color:var(--ink,#15100A);user-select:none;-webkit-user-select:none;touch-action:pan-y}
.sh *{box-sizing:border-box}
.sh button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.sh-sun{position:absolute;right:48px;top:96px;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle,#FFF8DF 0 38%,rgba(252,215,109,.45) 40%,rgba(252,215,109,0) 70%)}
.sh-far,.sh-hills,.sh-strip,.sh-fg{position:absolute;left:0;will-change:transform}.sh-name{position:absolute}
.sh-name{top:calc(64px + var(--safe-t,0px));left:20px;white-space:nowrap;pointer-events:none}
.sh-name b{display:block;font-weight:800;font-size:30px;line-height:1.1;letter-spacing:-.02em;color:#0E3F7D;opacity:.85}
.sh-name span{display:block;margin-top:2px;font-family:var(--font-ka,'Noto Sans Georgian',sans-serif);font-size:15px;font-weight:700;color:#3A2B1F;opacity:.6}
.sh-name em{font-family:var(--font-accent,'Fraunces',Georgia,serif);font-style:italic;font-weight:700;color:#E01A3C;margin-left:8px}
.sh-low{position:absolute;left:0;right:0;bottom:0;background:#E7D9C1;border-top:2px solid #D3C1A3}
.sh-strip{top:0;width:0;height:0}
.sh-slot{position:absolute;top:0;height:0}
.sh-slot.foc{z-index:3}
.sh-slot.foc .sh-in{transform:translateY(6px) scale(1.07)}
.sh-slot.play .sh-a,.sh-slot.play .sh-pw,.sh-slot.play .sh-c{animation:sh-knock .34s ease-in-out 3;transform-origin:40% 85%}
.sh-in{position:absolute;left:0;top:0;width:100%;transform-origin:40% 0;transition:transform .42s cubic-bezier(.34,1.56,.64,1)}
.sh-slot svg{position:absolute;left:0;overflow:visible;display:block;pointer-events:none}
.sh-pw{position:absolute;left:0;overflow:hidden;pointer-events:none}
.sh-a,.sh-b,.sh-c,.sh-pw{will-change:transform}
.sh-slot text{font-family:var(--font-ui,'Manrope',sans-serif);font-weight:800}
.sh-slot text.ka{font-family:var(--font-ka,'Noto Sans Georgian',sans-serif);font-weight:700}
.sh-hit{position:absolute;display:block;border-radius:12px}
.sh-hit:focus-visible{outline:2px solid #1B5FB0;outline-offset:2px}
.sh-glow{position:absolute;border-radius:50%;pointer-events:none;background:radial-gradient(circle,rgba(255,226,140,.85) 0,rgba(252,205,90,.4) 38%,rgba(252,205,90,0) 70%);animation:sh-breathe 2.6s ease-in-out infinite;will-change:transform,opacity}
.sh-slot.play .sh-glow{animation:sh-flare .34s ease-in-out 3}
.sh-ha,.sh-hb{animation:sh-tw 1.5s ease-in-out infinite alternate;will-change:opacity}
.sh-hb{animation-delay:-1.5s;animation-direction:alternate-reverse}
.sh-fg i{position:absolute;left:0;top:0;display:block;will-change:transform}
.sh-top{position:absolute;left:12px;right:12px;top:calc(12px + var(--safe-t,0px));display:flex;justify-content:space-between;pointer-events:none;z-index:6}
.sh-back,.sh-snd{pointer-events:auto;height:38px;border-radius:999px;background:#FDFAEF!important;border:1.5px solid #15100A!important;box-shadow:0 2px 0 #E8DEC5;display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:800}
.sh-back{padding:0 14px 0 10px!important}.sh-snd{width:38px;justify-content:center}
.sh-back svg,.sh-snd svg{width:18px;height:18px}
.sh-panel{position:absolute;left:10px;right:10px;bottom:10px;z-index:6;background:#FDFAEF;border:1.5px solid #15100A;border-radius:22px;box-shadow:0 2px 0 #E8DEC5,0 14px 28px -14px rgba(21,16,10,.4);padding:10px 14px 12px}
.sh-mm{position:relative;height:22px;display:flex;align-items:center;gap:8px;touch-action:none;cursor:pointer}
.sh-ticks{position:relative;flex:1;height:22px;display:flex;align-items:center;gap:2px}
.sh-tick{flex:1;height:8px;border-radius:3px;background:#E8DEC5;transition:height .2s,background .3s}
.sh-tick.done{background:#1B5FB0}.sh-tick.part{background:#3A7FCC;opacity:.6}.sh-tick.next{background:#E01A3C}
.sh-tick.foc{height:18px}
.sh-thumb{position:absolute;left:0;top:0;height:22px;border:1.5px solid #15100A;border-radius:7px;pointer-events:none;will-change:transform}
.sh-cnt{font-size:12px;font-weight:800;color:#5A4735;white-space:nowrap}
.sh-learn{margin-top:2px;font-size:12.5px;line-height:16px;font-weight:600;color:#6B5A40;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.sh-learn[hidden]{display:none}
.sh-t{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;margin-top:8px;min-height:42px;font-size:16px;line-height:21px;font-weight:800;letter-spacing:-.01em}
.sh-t i{font-style:normal;color:#7A6B52;font-weight:700}
.sh-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px;min-height:46px}
.sh-s{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:700;color:#5A4735;min-width:0}
.sh-s u{flex:none;width:10px;height:10px;border-radius:50%;background:#E8DEC5;border:1.5px solid #B5A68B;text-decoration:none}
.sh-s.done u{background:#1B5FB0;border-color:#0E3F7D}.sh-s.next u{background:#E01A3C;border-color:#A61026}
.sh-go{flex:none;height:46px;padding:0 20px!important;border-radius:999px;background:#E01A3C!important;color:#FBF6EC!important;font-size:15px;font-weight:800;box-shadow:0 3px 0 #A61026;transition:transform .12s}
.sh-go:active{transform:translateY(2px)}
.sh-go.again{background:#FDFAEF!important;color:#15100A!important;border:1.5px solid #15100A!important;box-shadow:0 3px 0 #E8DEC5}
.sh-go[hidden]{display:none}
.sh-toast{position:absolute;left:50%;z-index:5;padding:6px 12px;border-radius:999px;background:#15100A;color:#FBF6EC;font-size:13px;font-weight:800;white-space:nowrap;pointer-events:none;opacity:0;transform:translate(-50%,0)}
.sh-toast.on{animation:sh-toast 1.5s ease-out both}
@keyframes sh-breathe{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.08)}}
@keyframes sh-flare{0%,100%{opacity:.8;transform:scale(1)}50%{opacity:1;transform:scale(1.7)}}
@keyframes sh-knock{0%,100%{transform:scale(1,1)}40%{transform:scale(1.025,.975)}70%{transform:scale(.985,1.02)}}
@keyframes sh-tw{from{opacity:.25}to{opacity:1}}
@keyframes sh-toast{0%{opacity:0;transform:translate(-50%,10px)}15%{opacity:1;transform:translate(-50%,0)}75%{opacity:1;transform:translate(-50%,-6px)}100%{opacity:0;transform:translate(-50%,-16px)}}
@media (prefers-reduced-motion:reduce){.sh-in{transition:none}.sh-glow,.sh-ha,.sh-hb{animation:none}.sh-toast.on{animation:none;opacity:1}}
`;
// textures are see-through overlays, so one pattern serves every wall colour
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<pattern id="sh-brick" width="12" height="7" patternUnits="userSpaceOnUse"><path d="M0,.3H12M0,3.8H12M3,.3V3.8M9,3.8V7" stroke="#FBF6EC" stroke-opacity=".42" stroke-width=".7" fill="none"/></pattern>
<pattern id="sh-stone" width="24" height="16" patternUnits="userSpaceOnUse"><rect x=".8" y=".8" width="10" height="6.4" rx="2" fill="#fff" fill-opacity=".3"/><rect x="12.4" y=".8" width="10.8" height="6.4" rx="2" fill="#3A2B1F" fill-opacity=".1"/><rect x="-5" y="8.8" width="11" height="6.4" rx="2" fill="#3A2B1F" fill-opacity=".12"/><rect x="7.6" y="8.8" width="9" height="6.4" rx="2" fill="#fff" fill-opacity=".24"/><rect x="18.2" y="8.8" width="11" height="6.4" rx="2" fill="#3A2B1F" fill-opacity=".12"/></pattern>
<pattern id="sh-tile" width="8" height="6" patternUnits="userSpaceOnUse"><path d="M0,0Q4,5 8,0M-4,3Q0,8 4,3M4,3Q8,8 12,3" stroke="#3A1408" stroke-opacity=".3" stroke-width=".8" fill="none"/></pattern>
<pattern id="sh-plank" width="40" height="6" patternUnits="userSpaceOnUse"><path d="M0,5.6H40" stroke="#3A2B1F" stroke-opacity=".2" stroke-width=".7"/><path d="M13,0V5.6M31,0V5.6" stroke="#3A2B1F" stroke-opacity=".09" stroke-width=".6"/></pattern>
<pattern id="sh-slate" width="10" height="6" patternUnits="userSpaceOnUse"><path d="M0,.3H10M0,3.3H10M2.5,.3V3.3M7.5,3.3V6" stroke="#15100A" stroke-opacity=".22" stroke-width=".6" fill="none"/></pattern>
<pattern id="sh-cobble" width="16.4" height="11" patternUnits="userSpaceOnUse"><rect x=".7" y=".7" width="6.6" height="4.2" rx="1.6" fill="#fff" fill-opacity=".34"/><rect x="8.7" y=".7" width="6.6" height="4.2" rx="1.6" fill="#3A2B1F" fill-opacity=".07"/><rect x="-3.3" y="6.2" width="6.6" height="4.2" rx="1.6" fill="#3A2B1F" fill-opacity=".07"/><rect x="4.7" y="6.2" width="6.6" height="4.2" rx="1.6" fill="#fff" fill-opacity=".26"/><rect x="12.7" y="6.2" width="6.6" height="4.2" rx="1.6" fill="#3A2B1F" fill-opacity=".07"/></pattern>
<linearGradient id="sh-lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1B8"/><stop offset="1" stop-color="#FFC84A"/></linearGradient>
<linearGradient id="sh-shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3A2B1F" stop-opacity=".14"/></linearGradient>
<linearGradient id="sh-roofsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#3A1408" stop-opacity=".16"/></linearGradient>
<linearGradient id="sh-spill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD768" stop-opacity=".75"/><stop offset="1" stop-color="#FFD768" stop-opacity="0"/></linearGradient>
<radialGradient id="sh-inside" cx=".5" cy=".7" r=".8"><stop offset="0" stop-color="#FFF4C4"/><stop offset="1" stop-color="#F5B820"/></radialGradient>
</defs></svg>`;

// ---------------------------------------------------------------------------------------------------------------
// Drawing. A house is described once and drawn twice: 'sk' is the unpainted sketch, 'pt' the painted house.
const BASE = { frame: '#FDFAEF', glass: '#4B3A2C', bark: '#7A5A3C', pave: '#E2CDB4', kerb: '#C9B191', shadow: 'rgba(58,43,31,.34)', metal: '#3A2B1F', clay: '#C8703F', wood: '#9A6A44', woodD: '#6B452B', stone: '#CFC2AA', stone2: '#BFB093', fence: '#B38A5A', door: '#6B3F26', shut: '#1B5FB0', roof: '#C4573A', roofD: '#9C3F27' };
const PALS = {
  tb: [
    { wall: '#F0BFA6', wall2: '#F5D0BC', trim: '#1B5FB0', trimD: '#0E3F7D', door: '#0E3F7D', shut: '#1B5FB0' },
    { wall: '#C26448', wall2: '#CB7255', trim: '#FDFAEF', trimD: '#E3D6BA', door: '#3A2B1F', shut: '#2F7F6B', roof: '#A64B33', roofD: '#843724', brick: 1 },
    { wall: '#F4DC9C', wall2: '#F9EAC1', trim: '#2F7F6B', trimD: '#1F5E4E', door: '#A61026', shut: '#2F7F6B' },
    { wall: '#BFD5EE', wall2: '#D6E4F5', trim: '#8A5A3A', trimD: '#6B3F26', door: '#6B3F26', shut: '#A61026', roof: '#B5482F' },
  ],
  ma: [
    { wall: '#FDFAEF', shut: '#1B5FB0' }, { wall: '#F4DC9C', shut: '#2F7F6B', roof: '#B5482F' }, { wall: '#F7D4DB', shut: '#0E3F7D' },
  ],
  od: [
    { wall: '#D9A868', trim: '#FDFAEF', trimD: '#E3D6BA', door: '#7A4B2E', shut: '#FDFAEF', roof: '#B5482F' },
    { wall: '#BFDDD4', trim: '#FDFAEF', trimD: '#E3D6BA', door: '#1F5E4E', shut: '#2F7F6B', roof: '#C4573A' },
    { wall: '#E7C48E', trim: '#1B5FB0', trimD: '#0E3F7D', door: '#0E3F7D', shut: '#1B5FB0', roof: '#8C5A45' },
  ],
  sv: [
    { stone: '#D8CDB9', stone2: '#C7B99F', roof: '#6E7684', roofD: '#555C69', door: '#A61026', shut: '#7A4B2E' },
    { stone: '#DDD3C3', stone2: '#CBBFA9', roof: '#77808F', roofD: '#5B6472', door: '#1B5FB0', shut: '#0E3F7D' },
  ],
};
function drawer(mode, pal) {
  const sk = mode === 'sk', line = '#BBAC8F';
  const c = (r) => (sk ? (r === 'glass' ? '#D2C6AD' : r === 'shadow' ? 'rgba(181,166,139,.22)' : r === 'pave' ? '#F3ECDC' : /D$|2$|^roof|^stone|^kerb/.test(r) ? '#F1E9D8' : '#FBF6EC') : pal[r]);
  const s = sk ? ` stroke="${line}" stroke-width=".7" stroke-linejoin="round"` : '';
  return {
    sk, c,
    R: (x, y, w, h, r, rx = 0) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${rx ? ` rx="${rx}"` : ''} fill="${c(r)}"${s}/>`,
    P: (d, r) => `<path d="${d}" fill="${c(r)}"${s}/>`,
    L: (d, r, w = 1) => `<path d="${d}" fill="none" stroke="${sk ? line : pal[r]}" stroke-width="${sk ? Math.min(w, .8) : w}" stroke-linecap="round" stroke-linejoin="round"/>`,
    T: (x, y, w, h, n, o = 1) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="url(#sh-${n})" opacity="${sk ? o * .45 : o}"/>`,
    TP: (d, n, o = 1) => `<path d="${d}" fill="url(#sh-${n})" opacity="${sk ? o * .45 : o}"/>`,
    E: (cx, cy, rx, ry, r) => `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${rx}" ry="${ry}" fill="${c(r)}"${s}/>`,
  };
}
const doorD = (x, y0, w, h, arch) => (arch ? `M${x},${y0}V${r1(y0 - h + w / 2)}a${w / 2},${w / 2} 0 0 1 ${w},0V${y0}Z` : `M${x},${y0}v${-h}h${w}v${h}Z`);
const win = (d, x, y, w, h) => d.R(x - 1.5, y - 1.5, w + 3, h + 3, 'frame', 1.2) + d.R(x, y, w, h, 'glass', .6) + d.L(`M${x + w / 2},${y}v${h}M${x},${r1(y + h * .38)}h${w}`, 'frame', .9) + d.R(x - 2.5, y + h + 1.2, w + 5, 1.8, 'frame', .6);
const doorS = (d, o) => d.P(doorD(o.x - 2, o.y0, o.w + 4, o.h + 2, o.arch), 'frame') + d.P(doorD(o.x, o.y0, o.w, o.h, o.arch), 'door')
  + d.L(`M${o.x + o.w / 2},${o.y0}v${-o.h + (o.arch ? 1 : 0)}`, 'frame', .6) + (d.sk ? '' : `<circle cx="${o.x + o.w / 2 + 2.5}" cy="${o.y0 - o.h * .42}" r="1" fill="#F5B820"/>`);
const tiles = (d, path, kind = 'tile') => d.P(path, 'roof') + d.TP(path, kind) + (d.sk ? '' : `<path d="${path}" fill="url(#sh-roofsh)"/>`);
const shade = (d, x, y, w, h) => (d.sk ? '' : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sh-shade)"/>`);

// Old Tbilisi: plastered or bare-brick walls, a roofed wooden balcony along the whole upper floor with openwork arches
// between the posts and an openwork rail, sometimes a straight wooden outside stair. (sources in the report)
function tbilisi(d, o) {
  const posts = [6, 35.5, 65, 94.5, 124], bk = o.pal.brick ? (x, y, w, h) => d.T(x, y, w, h, 'brick') : () => '';
  const door = { x: 24, y0: 0, w: 24, h: 46, arch: 1 };
  const wins = [{ x: 80, y: -52, w: 24, h: 30 }, { x: 20, y: -142, w: 17, h: 42 }, { x: 56.5, y: -142, w: 17, h: 42 }, { x: 93, y: -142, w: 17, h: 42 }];
  let back = d.R(12, -88, 106, 88, 'wall') + bk(12, -88, 106, 88) + d.R(12, -152, 106, 64, 'wall2') + bk(12, -152, 106, 64) + shade(d, 12, -152, 106, 152)
    + d.R(10, -9, 110, 9, 'stone', 1) + d.T(10, -9, 110, 9, 'stone', .7) + doorS(d, door) + wins.map((w) => win(d, w.x, w.y, w.w, w.h)).join('');
  let front = '';
  if (o.stair) {
    let st = 'M124,-88'; for (let i = 0; i < 8; i++) st += 'h3.75v11';
    front += d.P('M121,-88L125,-88L155,0L148,0Z', 'trimD') + d.L(st, 'trim', 1.5) + d.L('M125,-105L155,-17V0M132,-84.5v-17M139.5,-62.5v-17M147,-40.5v-17', 'trim', 1.3);
  }
  front += (d.sk ? '' : '<rect x="12" y="-152" width="106" height="7" fill="#15100A" opacity=".12"/>')
    + posts.slice(0, 4).map((x) => d.P(`M${x + 2},-86h7v1.5q-5.5,1 -7,8z`, 'trimD')).join('') + d.R(3, -91, 124, 5, 'trimD', 1)
    + d.L(posts.slice(0, 4).map((x, i) => { let s = ''; const w = posts[i + 1] - x, n = 6, st = w / n; for (let j = 0; j < n; j++) s += `M${r1(x + j * st)},-92l${r1(st / 2)},-17l${r1(st / 2)},17M${r1(x + j * st)},-109l${r1(st / 2)},17l${r1(st / 2)},-17`; return s; }).join(''), 'trim', .9)
    + d.R(3, -111.5, 124, 2.6, 'trim', 1) + d.R(3, -94, 124, 1.6, 'trim')
    + posts.slice(0, 4).map((x, i) => { const b = posts[i + 1], m = (x + b) / 2; return d.P(`M${x},-152H${b}V-136C${b},-146 ${m + 7},-149.5 ${m},-149.5C${m - 7},-149.5 ${x},-146 ${x},-136Z`, 'trim') + (d.sk ? '' : `<path d="M${x + 3},-147.5h.1M${b - 3},-147.5h.1M${x + 2.4},-142.5h.1M${b - 2.4},-142.5h.1M${m},-150.8h.1" stroke="${o.pal.wall2}" stroke-width="1.7" stroke-linecap="round"/>`); }).join('')
    + posts.map((x) => d.R(x - 1.4, -152, 2.8, 61, 'trim')).join('') + d.R(1, -155.5, 128, 3.8, 'trimD', 1)
    + d.R(88, -200, 10, 16, 'wall') + d.R(86, -202, 14, 3, 'roofD', 1) + tiles(d, 'M-3,-155L133,-155L117,-187L13,-187Z') + d.R(12, -189.5, 106, 3.4, 'roofD', 1.5);
  return { back, front, door, wins, pots: [[21, -111.5], [50, -111.5], [80, -111.5], [109, -111.5]], vine: [[126, -3], [124, -40], [126, -80], [123, -118], [122, -149], [104, -154], [86, -150], [68, -154], [50, -150]],
    chim: [93, -202], aL: [0, -157], aR: [130, -157], cat: [66, -111.5], bird: [60, -190], sign: [65, -84], top: -190 };
}
// Village house: the ground floor is stone and holds the marani (wine cellar) behind an arched door, a barrel and a
// kvevri stand by the wall; the family lives upstairs behind a wooden veranda; the vine runs along the veranda.
function marani(d, o) {
  const door = { x: 48, y0: 0, w: 34, h: 50, arch: 1 };
  const wins = [{ x: 20, y: -134, w: 18, h: 28 }, { x: 92, y: -134, w: 18, h: 28 }];
  let bal = ''; for (let x = 9; x < 125; x += 4.3) bal += `M${r1(x)},-84v-16`;
  const back = d.R(10, -80, 110, 80, 'stone', 2) + d.T(10, -80, 110, 80, 'stone') + d.R(12, -143, 106, 63, 'wall') + shade(d, 10, -143, 110, 143)
    + doorS(d, door) + d.L('M48,-12h34M48,-30h34', 'woodD', 1) + d.R(18, -54, 13, 15, 'glass', 1) + d.L('M22.3,-54v15M26.6,-54v15', 'metal', .8)
    + d.P(doorD(56, -84, 18, 42, 0), 'door') + wins.map((w) => win(d, w.x, w.y, w.w, w.h)).join('');
  const front = d.P('M97,-36q-10,13 -3,27q3,7 7.5,8q4.500,-1 7.5,-8q7,-14 -3,-27q-1,-3 1.5,-5h-12q2.5,2 1.5,5z', 'clay') + d.L('M96,-22q5.500,2.500 11,0', 'roofD', .8)
    + d.E(29, -12, 12, 12, 'wood') + d.L('M29,-24a12,12 0 0 1 0,24a12,12 0 0 1 0,-24M29,-19a7,7 0 0 1 0,14a7,7 0 0 1 0,-14M21,-21l16,18M37,-21l-16,18', 'woodD', .9)
    + (d.sk ? '' : '<rect x="12" y="-143" width="106" height="6" fill="#15100A" opacity=".12"/>')
    + d.R(3, -85, 124, 4.5, 'woodD', 1) + d.L(bal, 'wood', 1) + d.R(3, -102, 124, 2.4, 'wood', 1)
    + [6, 45, 85, 124].map((x) => d.R(x - 1.6, -143, 3.2, 58, 'wood') + d.P(`M${x - 1.6},-143h3.2l4,0q-3.500,1 -4,6h-3.2z`, 'woodD')).join('') + d.R(1, -146.5, 128, 4, 'woodD', 1)
    + d.R(26, -194, 10, 16, 'stone') + d.R(24, -196, 14, 3, 'roofD', 1) + tiles(d, 'M-5,-146L135,-146L113,-182L17,-182Z') + d.R(16, -184.5, 98, 3.4, 'roofD', 1.5);
  return { back, front, door, wins, pots: [[25, -102], [65, -102], [105, -102]], vine: [[126, -2], [124, -45], [126, -84], [124, -120], [121, -145], [100, -149], [79, -145], [58, -149], [37, -145], [18, -149]], grapes: [5, 7, 9],
    chim: [31, -196], aL: [-2, -148], aR: [132, -148], cat: [29, -24], bird: [70, -185], sign: [65, -78], top: -185 };
}
// Oda of western Georgia: a wooden house lifted off the damp ground on stone piers, an open veranda along the
// front with a carved frieze, steps up the middle, a broad four-sided roof.
function oda(d, o) {
  const door = { x: 55, y0: -27, w: 20, h: 40, arch: 0 };
  const wins = [{ x: 22, y: -66, w: 20, h: 27 }, { x: 88, y: -66, w: 20, h: 27 }];
  let lace = 'M5,-96'; for (let x = 5; x < 125; x += 6) lace += 'q3,7.500 6,0'; lace += 'Z';
  let bal = ''; for (const [a, b] of [[10, 38], [92, 120]]) for (let x = a + 3; x < b; x += 4.2) bal += `M${r1(x)},-28v-16`;
  const back = d.R(13, -22, 104, 22, 'shadow') + [13, 45, 75, 107].map((x) => d.R(x, -22, 10, 22, 'stone', 1) + d.T(x, -22, 10, 22, 'stone', .8)).join('')
    + d.R(14, -98, 102, 71, 'wall') + d.T(14, -98, 102, 71, 'plank') + shade(d, 14, -98, 102, 71) + doorS(d, door) + wins.map((w) => win(d, w.x, w.y, w.w, w.h)).join('');
  const front = d.R(5, -28, 120, 6, 'woodD', 1) + d.P('M50,0H80V-5.5H77.5V-11H75V-16.5H72.5V-22H57.5V-16.5H55V-11H52.5V-5.5H50Z', 'wood') + d.L('M52.5,-5.5H77.5M55,-11H75M57.5,-16.5H72.5', 'woodD', .8)
    + (d.sk ? '' : '<rect x="14" y="-98" width="102" height="7" fill="#15100A" opacity=".14"/>')
    + d.L(bal, 'trim', 1) + d.R(8, -46, 32, 2.4, 'trim', 1) + d.R(90, -46, 32, 2.4, 'trim', 1)
    + [8, 39, 91, 122].map((x) => d.R(x - 1.3, -98, 2.6, 70, 'trim') + d.E(x, -62, 2.3, 3.6, 'trim') + d.R(x - 2.4, -48, 4.8, 3, 'trim', 1) + d.P(`M${x + 1.3},-96h7q-6,1 -7,9zM${x - 1.3},-96h-7q6,1 7,9z`, 'trim')).join('')
    + d.P(lace, 'trim') + d.R(3, -100, 124, 4, 'trimD', 1)
    + d.R(80, -154, 11, 18, 'stone') + d.T(80, -154, 11, 18, 'stone', .7) + d.R(78, -156, 15, 3, 'stone2', 1) + tiles(d, 'M-6,-100L136,-100L103,-142L27,-142Z') + d.R(26, -144.5, 78, 3.4, 'roofD', 1.5);
  return { back, front, door, wins, pots: [[24, -46], [106, -46], [45, -28], [85, -28]], vine: [[5, -2], [8, -30], [6, -62], [9, -93], [26, -102], [44, -98], [60, -102]],
    chim: [85.5, -156], aL: [-2, -102], aR: [132, -102], cat: [100, -28], bird: [64, -146], sign: [65, -93], hang: 1, top: -146,
    fence: 1 };
}
// Svaneti: a stone tower beside a stone house; the tower narrows upward and ends in a jutting crown with arched
// openings under a low gable roof.
function svan(d, o) {
  const door = { x: 60, y0: 0, w: 20, h: 36, arch: 0 };
  const wins = [{ x: 98, y: -36, w: 15, h: 20 }, { x: 60, y: -86, w: 13, h: 13 }, { x: 98, y: -86, w: 13, h: 13 }];
  const tw = 'M7,0L12,-190L42,-190L47,0Z';
  const back = d.R(46, -92, 80, 92, 'stone') + d.T(46, -92, 80, 92, 'stone') + shade(d, 46, -92, 80, 92) + doorS(d, door) + wins.map((w) => win(d, w.x, w.y, w.w, w.h)).join('')
    + d.R(96, -128, 9, 14, 'stone2') + tiles(d, 'M42,-92L130,-92L114,-116L58,-116Z', 'slate') + d.R(57, -118, 58, 3, 'roofD', 1.5);
  const front = d.P(tw, 'stone') + d.TP(tw, 'stone') + (d.sk ? '' : `<path d="${tw}" fill="url(#sh-shade)"/>`)
    + d.R(24.5, -70, 4, 11, 'glass', 1) + d.R(24.5, -128, 4, 11, 'glass', 1) + d.R(24.5, -168, 4, 9, 'glass', 1)
    + d.R(8, -206, 38, 17, 'stone2', 1) + d.T(8, -206, 38, 17, 'stone', .7) + [11.5, 20, 28.5, 37].map((x) => d.P(`M${x},-191v-6a2.6,2.6 0 0 1 5.2,0v6z`, 'glass')).join('')
    + tiles(d, 'M4,-206L27,-222L50,-206Z', 'slate');
  return { back, front, door, wins, pots: [[52, 0], [88, 0], [120, 0]], vine: [[9, -2], [13, -40], [10, -80], [15, -118], [13, -156]],
    chim: [100.5, -128], aL: [10, -150], aR: [128, -94], cat: null, bird: [27, -222], sign: [86, -66], signW: 70, top: -222 };
}
const TYPES = { tb: tbilisi, ma: marani, od: oda, sv: svan };
const MIX = { read: ['tb', 'ma', 'tb', 'od', 'tb', 'ma', 'od'], meet: ['ma', 'tb', 'od', 'tb', 'ma', 'od', 'tb'], day: ['od', 'ma', 'tb', 'od', 'sv', 'ma', 'tb'], _: ['tb', 'od', 'ma', 'sv', 'tb', 'ma', 'od'] };

// the yard to the right of a house: a tree (persimmon, pomegranate, cypress) or a vine pergola, and small things
const TREES = {
  persimmon: { trunk: (x) => `M${x},0C${x - 1},-22 ${x + 2},-36 ${x},-54M${x},-34C${x - 5},-44 ${x - 9},-50 ${x - 12},-58M${x + 1},-42C${x + 6},-52 ${x + 10},-57 ${x + 13},-63M${x},-54C${x - 1},-63 ${x + 2},-70 ${x + 3},-78`,
    blobs: [[-12, -61, 10, 9], [13, -66, 10, 9], [3, -80, 11, 10], [-3, -57, 9, 8], [7, -52, 8, 7]], fruits: [[-16, -55], [-8, -67], [9, -73], [18, -60], [1, -88], [5, -62], [-4, -47]], leaf: '#5E9B4B', leaf2: '#7DB45E', fruit: '#F28A1E' },
  pomegranate: { trunk: (x) => `M${x},0C${x},-14 ${x + 1},-22 ${x},-30M${x},-20C${x - 6},-28 ${x - 9},-32 ${x - 12},-38M${x},-24C${x + 6},-32 ${x + 9},-36 ${x + 12},-42`,
    blobs: [[-11, -42, 11, 10], [11, -46, 11, 10], [0, -56, 12, 11], [0, -38, 10, 9]], fruits: [[-15, -36], [-5, -50], [8, -54], [16, -40], [2, -36], [-10, -58]], leaf: '#4E9460', leaf2: '#6FB27C', fruit: '#E01A3C', crown: 1 },
  cypress: { trunk: (x) => `M${x},0V-16`, blobs: [[0, -34, 9, 22], [0, -58, 7.5, 21], [0, -79, 5, 16]], fruits: [], leaf: '#2F6B4F', leaf2: '#3F8263', outline: (x) => `M${x},-96C${x - 6},-78 ${x - 10},-40 ${x - 8},-16C${x - 4},-11 ${x + 4},-11 ${x + 8},-16C${x + 10},-40 ${x + 6},-78 ${x},-96Z` },
  pergola: { trunk: (x) => `M${x - 14},0V-46M${x + 14},0V-46M${x - 19},-46H${x + 19}M${x - 17},-50H${x + 17}M${x - 10},-46v-4M${x},-46v-4M${x + 10},-46v-4M${x - 3},0C${x - 5},-18 ${x - 12},-30 ${x - 13},-44`,
    blobs: [[-12, -52, 8, 6], [0, -54, 9, 6], [12, -52, 8, 6], [-5, -48, 6, 5], [7, -48, 6, 5]], fruits: [[-10, -40], [0, -39], [10, -40], [-4, -42]], leaf: '#5E9B4B', leaf2: '#7DB45E', fruit: '#6B3FA0', bunch: 1 },
};
function yardStatic(d, o, P) {
  const x = o.tx; let s = '';
  if (P.fence) { let w = ''; for (let i = 0; i < 4; i++) w += `M124,${-5 - i * 4.5}q5,${i % 2 ? 3 : -3} 10,0t10,0t10,0t10,0`; s += d.L(w, 'fence', 1.5) + d.L('M129,0v-22M144,0v-22M159,0v-22', 'woodD', 1.6); }
  if (o.lamp) s += d.L('M129,0V-74q0,-7 7,-7', 'metal', 1.8) + d.R(126.5, -5, 5, 5, 'metal', 1) + d.P('M132.5,-81h7l1.5,9h-10z', d.sk ? 'frame' : 'lampG') + d.L('M132,-81.5h8M131,-72h10', 'metal', 1.2);
  const T = TREES[o.tree];
  s += d.L(T.trunk(x), T === TREES.pergola ? 'wood' : 'bark', T === TREES.pergola ? 2 : 2.4);
  if (d.sk && T.outline) s += `<path d="${T.outline(x)}" fill="none" stroke="#C9BBA0" stroke-width=".7" stroke-dasharray="2 2"/>`;
  if (o.bench) s += d.R(x - 15, -10, 26, 2.6, 'wood', 1) + d.R(x - 15, -19, 26, 2.2, 'wood', 1) + d.L(`M${x - 12},0v-19M${x + 8},0v-19`, 'woodD', 1.6);
  if (o.tap) s += d.R(x + 9, -17, 7, 17, 'stone2', 2) + d.L(`M${x + 9},-12h-5v3`, 'metal', 1.5) + d.E(x + 4, -1.5, 6, 2, 'stone');
  return s;
}
function groundStatic(d) { const f = (y, h, r) => `<rect x="-.3" y="${y}" width="${SW + .6}" height="${h}" fill="${d.c(r)}"/>`; return f(0, 38, 'pave') + d.T(0, 0, SW, 38, 'cobble') + f(0, 2.2, 'kerb'); }

// ---- the living parts: each sits at scale 0 (lvl below its turn) or at rest
const G = (cls, x, y, s, inner, extra = '') => `<g class="${cls}" data-x="${r1(x)}" data-y="${r1(y)}" transform="translate(${r1(x)} ${r1(y)}) scale(${s})"${extra}>${inner}</g>`;
const FLOWERS = ['#E01A3C', '#F5B820', '#F0506C', '#FDFAEF', '#F28A1E'];
function windowsDyn(P, pal, on) {
  return P.wins.map((w) => `<g class="lt" opacity="${on}"><rect x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" rx=".6" fill="url(#sh-lit)"/><path d="M${w.x + w.w / 2},${w.y}v${w.h}M${w.x},${r1(w.y + w.h * .38)}h${w.w}" stroke="${pal.frame}" stroke-width=".9"/></g>`
    + G('sl', w.x, w.y, `${1 - 2 * on} 1`, `<rect width="${w.w / 2 + .2}" height="${w.h}" fill="${pal.shut}"/><path d="M1.500,${r1(w.h * .25)}h${w.w / 2 - 3}M1.500,${r1(w.h * .5)}h${w.w / 2 - 3}M1.500,${r1(w.h * .75)}h${w.w / 2 - 3}" stroke="#15100A" stroke-opacity=".25" stroke-width=".7"/>`)
    + G('sr', w.x + w.w, w.y, `${1 - 2 * on} 1`, `<rect x="${-w.w / 2 - .2}" width="${w.w / 2 + .2}" height="${w.h}" fill="${pal.shut}"/><path d="M${-w.w / 2 + 1.5},${r1(w.h * .25)}h${w.w / 2 - 3}M${-w.w / 2 + 1.5},${r1(w.h * .5)}h${w.w / 2 - 3}M${-w.w / 2 + 1.5},${r1(w.h * .75)}h${w.w / 2 - 3}" stroke="#15100A" stroke-opacity=".25" stroke-width=".7"/>`)).join('');
}
function lifeDyn(P, o, on) {
  const R = rng(o.seed + 5), T = TREES[o.tree], x = o.tx;
  let s = `<path class="v" d="${P.vine.map((p, i) => (i ? `L${p[0]},${p[1]}` : `M${p[0]},${p[1]}`)).join('')}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - on}" fill="none" stroke="#3E8E5A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  P.vine.forEach((p, i) => { if (!i) return; const g = P.grapes && P.grapes.includes(i);
    s += G('vl', p[0], p[1], on, g ? '<circle cx="-1.6" cy="3" r="1.9" fill="#6B3FA0"/><circle cx="1.6" cy="3" r="1.9" fill="#7C4DB5"/><circle cx="0" cy="5.8" r="1.9" fill="#6B3FA0"/><circle cx="0" cy="8.4" r="1.5" fill="#55308A"/><ellipse cx="2" cy="-1" rx="3.6" ry="2.4" fill="#5E9B4B"/>'
      : `<ellipse cx="${i % 2 ? 3 : -3}" cy="-1" rx="3.6" ry="2.3" fill="${i % 3 ? '#5E9B4B' : '#7DB45E'}" transform="rotate(${i % 2 ? 25 : -25})"/><ellipse cx="${i % 2 ? -2.5 : 2.5}" cy="2.500" rx="2.8" ry="1.9" fill="#4E9460"/>`); });
  P.pots.forEach((p, i) => { const c1 = FLOWERS[Math.floor(R() * 5)], c2 = FLOWERS[Math.floor(R() * 5)];
    s += G('p', p[0], p[1], on, `<ellipse cx="-3.4" cy="-8" rx="3" ry="1.7" fill="#4E9460"/><ellipse cx="3.4" cy="-8.5" rx="3" ry="1.7" fill="#5E9B4B"/><circle cx="-2.6" cy="-11" r="2.7" fill="${c1}"/><circle cx="2.7" cy="-11.5" r="2.7" fill="${c2}"/><circle cx="0" cy="-14" r="2.7" fill="${c1}"/><circle cx="0" cy="-11.6" r="1" fill="#FCD76D"/><path d="M-3.8,-6.2h7.6l-1.300,6.2h-5z" fill="#C8643C"/><rect x="-4.4" y="-7.4" width="8.8" height="2" rx=".7" fill="#A84F2C"/>`); });
  T.blobs.forEach((b) => { s += G('b', x + b[0], b[1], on, `<ellipse rx="${b[2]}" ry="${b[3]}" fill="${T.leaf}"/><ellipse cx="${-b[2] * .25}" cy="${-b[3] * .28}" rx="${r1(b[2] * .55)}" ry="${r1(b[3] * .5)}" fill="${T.leaf2}"/>`); });
  T.fruits.forEach((f) => { s += G('f', x + f[0], f[1], on, T.bunch ? `<circle cx="-1.7" cy="0" r="2" fill="${T.fruit}"/><circle cx="1.7" cy="0" r="2" fill="#7C4DB5"/><circle cx="0" cy="2.9" r="2" fill="${T.fruit}"/><circle cx="0" cy="5.6" r="1.6" fill="#55308A"/>`
    : `<circle r="3.3" fill="${T.fruit}"/><circle cx="-1" cy="-1" r="1.1" fill="#fff" opacity=".45"/>${T.crown ? '<path d="M-1.300,-3l.4,-1.800l.9,1.200l.9,-1.200l.4,1.800z" fill="#A61026"/>' : '<path d="M-1.600,-3.1h3.2l-1.600,1.300z" fill="#5A7A2E"/>'}`); });
  if (o.laundry) { const L = [['#FDFAEF', 'M-4,0h8v9h-8z'], ['#E01A3C', 'M-5,0h10l-1.500,3l-1.500,-1v7h-4v-7l-1.500,1z'], ['#3A7FCC', 'M-3,0h6v7h-6z'], ['#F5B820', 'M-4.500,0h9v6h-9z']];
    s += `<path class="ll" d="M128,-138Q150,-124 174,-132" fill="none" stroke="#5A4735" stroke-width=".7" opacity="${on}"/>` + L.map((g, i) => G('lg', 136 + i * 9.5, -132.5 + [0.6, 2.2, 2.6, 1.4][i], on, `<path d="${g[1]}" fill="${g[0]}" stroke="#15100A" stroke-opacity=".18" stroke-width=".5"/>`)).join(''); }
  if (o.cat && P.cat) s += G('cat', P.cat[0], P.cat[1], 1, `<path d="M-5.500,0q-1.500,-9.500 3,-10.500q5.500,-.5 5.500,6v4.500z" fill="${o.catC}"/><circle cx="2" cy="-12.2" r="3.4" fill="${o.catC}"/><path d="M-.8,-14l.6,-3.600l2.200,2.200zM3,-15.200l2.200,-2.400l.4,3.400z" fill="${o.catC}"/><path d="M-5.200,-1q-5,.5 -4.200,-6.500" fill="none" stroke="${o.catC}" stroke-width="1.6" stroke-linecap="round"/>`, ` opacity="${on}"`);
  s += [0, 1, 2].map(() => G('sm', P.chim[0], P.chim[1], 1, '<circle r="4.500" fill="#FBF6EC"/>', ' opacity="0"')).join('');
  s += [0, 1, 2].map(() => G('bd', P.bird[0], P.bird[1], 1, '<path d="M-4.500,0q2.200,-3.400 4.500,0q2.300,-3.400 4.500,0" fill="none" stroke="#3A2B1F" stroke-width="1.2" stroke-linecap="round"/>', ' opacity="0"')).join('');
  return s;
}
function doorOpen(P, sk) {
  const o = P.door, a = o.w * .3;
  return `<g class="dop"><path d="M${o.x - 9},${o.y0}h${o.w + 18}l10,24h${-o.w - 38}z" fill="url(#sh-spill)"/><path d="${doorD(o.x, o.y0, o.w, o.h, o.arch)}" fill="url(#sh-inside)"/>`
    + `<path d="M${o.x},${o.y0}v${-o.h + (o.arch ? o.w * .32 : 0)}l${a},${o.arch ? -3 : 3}V${o.y0 - 3}z" fill="${sk ? '#D2C6AD' : '#3A2B1F'}" opacity=".85"/></g>`;
}
// the enamel plate over the door: the lesson's number and its theme
function wrap2(t, lim = 12) {
  const w = t.split(' '); const out = ['']; for (const x of w) { if (out[out.length - 1] && (out[out.length - 1] + ' ' + x).length > lim && out.length < 2) out.push(x); else out[out.length - 1] += (out[out.length - 1] ? ' ' : '') + x; }
  if (out[1] && out[1].length > lim + 3) out[1] = out[1].slice(0, lim + 2).replace(/[\s,.·—]+$/, '') + '…';
  return out;
}
function signSvg(h, P, state) {
  const w = P.signW || 78, hh = 21, x = P.sign[0] - w / 2, y = P.sign[1], cap = h.kind === 'exit' ? 23 : 17, av = w - cap - 5;
  const col = state === 'done' ? ['#FDFAEF', '#0E3F7D', '#1B5FB0', '#15100A'] : state === 'next' ? ['#FDFAEF', '#A61026', '#E01A3C', '#15100A'] : ['#FBF6EC', '#9A8B70', '#A89A80', '#5A4735'];
  let txt = '';
  const cx = x + cap + (w - cap) / 2;
  if (h.theme && h.theme.ka) { const t = h.theme.ka, fs = Math.min(13.5, av / (t.length * .64)); txt = `<text class="ka" x="${r1(cx)}" y="${r1(y + hh / 2 + fs * .36)}" font-size="${r1(fs)}" text-anchor="middle" fill="${col[3]}">${t}</text>`; }
  else { const lines = wrap2(h.label), mx = Math.max(...lines.map((l) => l.length)), fs = Math.min(lines.length > 1 ? 7.4 : 9, av / (mx * .57));
    txt = lines.map((l, i) => `<text x="${r1(cx)}" y="${r1(y + hh / 2 + fs * .36 + (lines.length > 1 ? (i - .5) * (fs + 1) : 0))}" font-size="${r1(fs)}" text-anchor="middle" fill="${col[3]}">${esc(l)}</text>`).join(''); }
  const num = h.kind === 'exit' ? `${h.ex.done}/${h.ex.total}` : String(h.n);
  return `<g class="sg" data-x="${P.sign[0]}" data-y="${y + hh / 2}" transform="translate(${P.sign[0]} ${y + hh / 2}) scale(1)"><g transform="translate(${-P.sign[0]} ${-(y + hh / 2)})">`
    + (P.hang ? `<path d="M${x + 8},${y}v-6M${x + w - 8},${y}v-6" stroke="#5A4735" stroke-width=".9"/>` : '')
    + `<rect x="${x}" y="${y + 1.4}" width="${w}" height="${hh}" rx="5" fill="#15100A" opacity=".16"/><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="5" fill="${col[0]}" stroke="${col[1]}" stroke-width="1.3"/>`
    + `<path d="M${x + 5},${y + .65}h${cap - 5}v${hh - 1.3}h${-(cap - 5)}a4.350,4.350 0 0 1 -4.350,-4.350v${-(hh - 10)}a4.350,4.350 0 0 1 4.350,-4.350z" fill="${col[2]}"/>`
    + (num ? `<text x="${r1(x + cap / 2 + .3)}" y="${r1(y + hh / 2 + (num.length > 3 ? 2.2 : 3.2))}" font-size="${num.length > 3 ? 6.2 : num.length > 1 ? 8.6 : 10}" text-anchor="middle" fill="#FBF6EC">${num}</text>`
      : `<path d="M${x + 5.5},${y + 5.5}v10M${x + 11.5},${y + 5.5}v10M${x + 3.5},${y + 8.5}h10M${x + 3.5},${y + 13}h10" fill="none" stroke="#15100A" stroke-width="1.2" stroke-linecap="round"/>`)
    + txt + '</g></g>';
}

// ---- far layers, painted once on canvases
const vnoise = (R) => { const g = Array.from({ length: 512 }, R); return (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(g[i & 511], g[(i + 1) & 511], u); }; };
const fbm = (n, x, oct) => { let a = 1, s = 0, t = 0, f = 1; for (let o = 0; o < oct; o++) { s += a * n(x * f + o * 17.3); t += a; a *= .5; f *= 2.03; } return s / t; };
function canvas(w, h, dpr) { const c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px'; const g = c.getContext('2d'); g.scale(dpr, dpr); return [c, g]; }
// the Greater Caucasus far away: an uneven ridge of broad shoulders and broken tops, snow above an irregular snow line, haze below
function drawFar(w, h, seed) {
  const [c, g] = canvas(w, h, 1.5), n1 = vnoise(rng(seed)), n2 = vnoise(rng(seed + 9)), n3 = vnoise(rng(seed + 23));
  const H = (x) => clamp(.2 + .78 * Math.pow(fbm(n1, x / 230, 3), 1.25) + (1 - Math.abs(2 * n2(x / 60) - 1)) * .05 + (n3(x / 11) - .5) * .018, .05, .97);
  const Y = (x) => h * (1 - H(x) * .94);
  g.beginPath(); g.moveTo(0, h); for (let X = 0; X <= w; X += 1.5) g.lineTo(X, Y(X)); g.lineTo(w, h); g.closePath();
  const rock = g.createLinearGradient(0, 0, 0, h); rock.addColorStop(0, '#93A8CB'); rock.addColorStop(.6, '#B3C3DB'); rock.addColorStop(1, '#D9E3EA'); g.fillStyle = rock; g.fill();
  g.globalCompositeOperation = 'source-atop';
  // snow: everything above a wandering snow line, its lower edge torn into tongues
  const snowY = (x) => h * (1 - (.5 + (fbm(n3, x / 60, 2) - .5) * .16) * .94) + Math.abs(Math.sin(x / 7.3) + Math.sin(x / 3.1) * .6) * 9;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, snowY(0)); for (let X = 0; X <= w; X += 1.5) g.lineTo(X, snowY(X)); g.lineTo(w, 0); g.closePath(); g.fillStyle = '#FBFDFF'; g.fill();
  // faces: from every top a shaded slope falls to the right and a lit one to the left
  for (let X = 8; X < w - 8; X += 2) { const y = Y(X); let top = true; for (let d = -22; d <= 22 && top; d += 2) if (Y(X + d) < y) top = false; if (!top) continue;
    const r = 50 + n2(X / 9) * 70;
    g.beginPath(); g.moveTo(X, y - 1); g.quadraticCurveTo(X + r * .3, y + (h - y) * .5, X + r * .2, h); g.lineTo(X + r * 1.5, h); g.closePath(); g.fillStyle = 'rgba(86,108,160,.1)'; g.fill();
    g.beginPath(); g.moveTo(X, y - 1); g.lineTo(X - r * 1.2, h); g.lineTo(X - r * .2, h); g.closePath(); g.fillStyle = 'rgba(255,255,255,.06)'; g.fill(); }
  const hz = g.createLinearGradient(0, h * .45, 0, h); hz.addColorStop(0, 'rgba(228,236,242,0)'); hz.addColorStop(.7, 'rgba(232,238,242,.66)'); hz.addColorStop(1, 'rgba(240,238,228,.98)');
  g.fillStyle = hz; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  g.beginPath(); g.moveTo(0, h); for (let X = 0; X <= w; X += 3) g.lineTo(X, h * (1 - (.1 + .3 * fbm(n2, X / 150 + 40, 3)))); g.lineTo(w, h); g.closePath();
  const g2 = g.createLinearGradient(0, h * .6, 0, h); g2.addColorStop(0, '#AFC0D4'); g2.addColorStop(1, '#DCE5EA'); g.fillStyle = g2; g.fill();
  return c;
}
// nearer green hills with a village: pale houses under tiled roofs, cypresses, vineyard rows
function drawHills(w, h, seed) {
  const [c, g] = canvas(w, h, 1.5), n = vnoise(rng(seed + 3)), R = rng(seed + 77);
  const Y1 = (x) => h * (1 - (.3 + .55 * fbm(n, x / 210, 3))), Y2 = (x) => h * (1 - (.12 + .36 * fbm(n, x / 130 + 90, 3)));
  const hill = (Y, a, b) => { g.beginPath(); g.moveTo(0, h); for (let X = 0; X <= w; X += 4) g.lineTo(X, Y(X)); g.lineTo(w, h); g.closePath(); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fill(); };
  hill(Y1, '#B4C6A0', '#DADFC4');
  for (let X = 20; X < w; X += 34 + R() * 70) { const y = Y1(X) + 6 + R() * 14;
    if (R() < .6) for (let i = 0; i < 3; i++) { const hx = X + i * 11 + R() * 3, hy = y + R() * 6; g.fillStyle = '#F6EFDF'; g.fillRect(hx, hy - 6, 8, 6); g.fillStyle = '#C9765A'; g.beginPath(); g.moveTo(hx - 1.5, hy - 6); g.lineTo(hx + 4, hy - 10); g.lineTo(hx + 9.5, hy - 6); g.fill(); }
    else { g.fillStyle = '#6F9479'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(X + i * 6, y - 5 - R() * 3, 2, 7 + R() * 3, 0, 0, 7); g.fill(); } } }
  hill(Y2, '#A9C08E', '#E3DFC4');
  g.strokeStyle = 'rgba(95,130,80,.35)'; g.lineWidth = 1;
  for (let X = 0; X < w; X += 150 + R() * 160) { const y0 = Y2(X + 30) + 10; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(X + i * 9, y0 + i * 1.5); g.lineTo(X + i * 9 + 26, y0 + 20 + i * 1.5); g.stroke(); } }
  return c;
}

// ---- sound: small synthesised bells, pops and rustles. Nothing is created before the first gesture.
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98];
function createSound(enabled) {
  let ctx = null, out = null, noise = null, on = enabled;
  const ok = () => on && ctx && ctx.state === 'running';
  const env = (g, t, peak, dur, att = .004) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur); };
  const osc = (f, t, dur, peak, type = 'sine') => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); env(g, t, peak, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02); return o; };
  const hiss = (t, dur, peak, f0, f1, q = 1) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); env(g, t, peak, dur, dur * .3); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur + .02); };
  const safe = (fn) => (...a) => { if (!ok()) return; try { fn(ctx.currentTime + .005, ...a); } catch (e) { /* a missing sound must never break the street */ } };
  return {
    unlock() {
      if (!on) return;
      try {
        if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); const comp = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = .5; out.connect(comp); comp.connect(ctx.destination);
          noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      } catch (e) { ctx = null; }
    },
    set(v) { on = v; if (v) this.unlock(); }, get on() { return on; },
    bell: safe((t, i, gain = .3, dur = .7) => { const f = PENTA[clamp(i, 0, PENTA.length - 1) | 0]; osc(f, t, dur, gain); osc(f * 4, t, dur * .25, gain * .22); osc(f * 2.01, t, dur * .5, gain * .12); }),
    pop: safe((t, up = 0) => { const o = osc(320 + up * 60, t, .09, .28); o.frequency.exponentialRampToValueAtTime(900 + up * 120, t + .06); }),
    tock: safe((t, f = 700, gain = .22) => { osc(f, t, .05, gain, 'triangle'); hiss(t, .03, gain * .4, 2500, 1800, 2); }),
    rustle: safe((t, dur = .35) => { hiss(t, dur, .1, 5200, 3400, .8); hiss(t + dur * .3, dur * .6, .06, 6800, 4500, 1.2); }),
    whoosh: safe((t, dur = .5) => hiss(t, dur, .12, 2400, 500, .7)),
    chord: safe((t, base = 0, gain = .2) => { [0, 2, 4, 5].forEach((d, j) => { const f = PENTA[clamp(base + d, 0, PENTA.length - 1)]; osc(f, t + j * .028, 1.3, gain); osc(f * 4, t + j * .028, .3, gain * .15); }); osc(261.63, t, 1.3, gain * .8); }),
    destroy() { try { ctx && ctx.close(); } catch (e) { /* ignore */ } ctx = null; },
  };
}

// ---------------------------------------------------------------------------------------------------------------
export function createStreet(root, opts = {}) {
  const st = opts.station, REDUCED = reducedMotion(), open = st.state === 'open';
  if (!document.getElementById('sh-style')) { const s = document.createElement('style'); s.id = 'sh-style'; s.textContent = CSS; document.head.appendChild(s); }
  const sound = createSound(opts.sound !== false);
  const seed0 = hash(st.id);
  // ---- the houses of this street
  const mix = MIX[st.program || st.id] || MIX._;
  const houses = [];
  // The number of a lesson is its number inside its own module: the second module of a station starts from 1 again
  // and is named («Кафе и рынок · урок 1»), the first one stays a plain «Урок N».
  const firstModule = open && st.lessons[0] ? st.lessons[0].moduleId : null;
  if (open) st.lessons.forEach((l, i) => { const n = l.n || i + 1, own = !l.moduleId || l.moduleId === firstModule;
    houses.push({ kind: 'lesson', li: i, n, lesson: l, theme: null, label: l.title || `Урок ${n}`, tag: own || !l.moduleTitle ? `Урок ${n}` : `${l.moduleTitle} · урок ${n}` }); });
  (st.exits || []).forEach((ex) => houses.push({ kind: 'exit', ex, label: ex.title }));
  const passedSet = new Set(); if (open) st.lessons.forEach((l, i) => { if (l.passed) passedSet.add(i); });
  houses.forEach((h, k) => {
    const R = rng(seed0 + k * 7919), type = mix[k % mix.length], pals = PALS[type];
    R();
    const o = { seed: seed0 + k * 31, type, pal: { ...BASE, lampG: '#FCD76D', ...pals[Math.floor(R() * pals.length)] }, tx: 143 };
    o.stair = type === 'tb' && R() < .4; o.laundry = type === 'tb' && !o.stair && R() < .6; o.cat = (type === 'tb' && R() < .5) || (type === 'ma' && R() < .3) || (type === 'od' && R() < .25);
    o.catC = ['#3A2B1F', '#D9822B', '#8A8A8A'][Math.floor(R() * 3)];
    o.tree = o.stair ? 'cypress' : type === 'ma' && R() < .5 ? 'pergola' : ['persimmon', 'pomegranate', 'cypress', 'persimmon'][Math.floor(R() * 4)];
    if (o.stair) o.tx = 160;
    o.lamp = false; o.bench = !o.stair && o.tree !== 'pergola' && R() < .3; o.tap = !o.stair && !o.bench && R() < .25;
    h.k = k; h.o = o;
    h.P = { sk: null, pt: null };
  });
  const lvl = (h) => (h.kind === 'lesson' ? (passedSet.has(h.li) ? 2 : 0) : h.kind === 'exit' ? (h.ex.done >= h.ex.total ? 2 : h.ex.done > 0 ? 1 : 0) : 0);
  const nextK = () => { let k = houses.findIndex((h) => h.kind === 'lesson' && !passedSet.has(h.li)); if (k < 0) k = houses.findIndex((h) => h.kind === 'exit' && h.ex.done < h.ex.total); return k; };
  const stateOf = (h) => (lvl(h) === 2 ? 'done' : h.k === nextK() ? 'next' : lvl(h) === 1 ? 'part' : 'todo');
  const parts = (h, mode) => { const d = drawer(mode, h.o.pal), P = TYPES[h.o.type](d, h.o); return { d, P }; };

  // ---- the scene
  root.innerHTML = '';
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const sh = root.appendChild(el(`<div class="sh" data-no-swipe data-testid="course-street">${DEFS}<i class="sh-sun"></i><div class="sh-far"></div><div class="sh-name"><b></b><span></span></div><div class="sh-hills"></div><div class="sh-low"></div><div class="sh-strip"></div><div class="sh-fg"></div>
    <div class="sh-top"><button class="sh-back" type="button" data-testid="course-street-back"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 3.5L5.5 9l5.5 5.5"/></svg>К карте</button><button class="sh-snd" type="button"></button></div>
    <div class="sh-toast"></div>
    <div class="sh-panel"><div class="sh-mm" role="slider" aria-label="Дома улицы по порядку" aria-valuemin="1"><div class="sh-ticks"></div><span class="sh-cnt"></span></div><div class="sh-t" data-testid="course-street-title"></div><div class="sh-learn" data-testid="course-street-learn"></div><div class="sh-row"><span class="sh-s"><u></u><b></b></span><button class="sh-go" type="button" data-testid="course-street-go"></button></div></div></div>`));
  const $ = (s) => sh.querySelector(s);
  const strip = $('.sh-strip'), farEl = $('.sh-far'), hillsEl = $('.sh-hills'), nameEl = $('.sh-name'), fg = $('.sh-fg'), ticksEl = $('.sh-ticks'), toast = $('.sh-toast'), goBtn = $('.sh-go'), sndBtn = $('.sh-snd'), mm = $('.sh-mm');
  // the Russian name of the street is the big one; the Georgian word of the station stands under it
  nameEl.lastChild.textContent = st.ka || '';
  ticksEl.innerHTML = houses.map(() => '<i class="sh-tick"></i>').join('') + '<i class="sh-thumb"></i>';
  const ticks = [...ticksEl.querySelectorAll('.sh-tick')], thumb = ticksEl.querySelector('.sh-thumb');
  mm.setAttribute('aria-valuemax', houses.length);
  const paintSnd = () => { sndBtn.setAttribute('aria-label', sound.on ? 'Звук включён' : 'Звук выключен'); sndBtn.innerHTML = `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.500 7h2.500L9 3.500v11L5 11H2.500z" fill="currentColor"/>${sound.on ? '<path d="M11.500 6.500a3.500 3.500 0 0 1 0 5M13.500 4.500a6.300 6.300 0 0 1 0 9"/>' : '<path d="M12 7l4 4M16 7l-4 4"/>'}</svg>`; };
  paintSnd();

  let vw = 390, H = 760, S = 1.1, slot = 180, groundY = 540, levelPassed = !!opts.levelPassed, busy = false, dead = false;
  const cx = (k) => k * slot + 65 * S;             // where the camera stands to look at house k
  const cam = spring(0, { stiffness: 130, damping: 23 });
  let focusK = -1, lastCam = NaN, dragging = false;
  const slots = new Map();

  function layout() {
    vw = root.clientWidth || 390; H = root.clientHeight || 760;
    S = opts.scale || clamp(vw / 300, .95, 1.45); slot = SW * S;
    const panelH = $('.sh-panel').offsetHeight || 150;
    groundY = Math.round(H - panelH - 10 - 22 - 38 * S);
    strip.style.top = groundY + 'px';
    $('.sh-low').style.height = (H - groundY - 38 * S + 1) + 'px';
    const travel = Math.max(0, cx(houses.length - 1) - cx(0));
    farEl.innerHTML = ''; hillsEl.innerHTML = '';
    const fw = Math.min(1500, Math.ceil(vw + travel * .05 + 40)), fh = Math.round(Math.min(340, groundY * .62));
    farEl.appendChild(drawFar(fw, fh, seed0 & 1023)); farEl.style.top = (groundY - 34 * S - fh) + 'px';
    const hw = Math.min(2400, Math.ceil(vw + travel * .2 + 40));
    hillsEl.appendChild(drawHills(hw, 120, seed0 & 1023)); hillsEl.style.top = (groundY - 116) + 'px';
    toast.style.top = (groundY - 250 * S) + 'px';
    slots.forEach((s) => s.el.remove()); slots.clear(); lastCam = NaN;
  }
  // ---- one slot: house + yard + ground, built for the state the house is in now
  // Layers of a slot, each its own compositor layer so that what moves never repaints the textured walls:
  //   a — the sketch; b — the painted house inside a window (.sh-pw) that slides down over the sketch (the paint wave is
  //   two opposite translations, no clipping); c — everything alive (pots, vine, tree, cat, birds, smoke) and the plate.
  function renderSlot(sl, live) {                 // live: { from } — the painted layer starts above the house, life at zero
    const h = sl.h, o = h.o, level = lvl(h), state = stateOf(h), sk = parts(h, 'sk'), from = live ? live.from : level;
    sl.P = sk.P;
    const needSk = level === 0 || (live && live.from === 0), needPt = level > 0 || live;
    sl.a.innerHTML = needSk ? yardStatic(sk.d, o, sk.P) + sk.P.back + sk.P.front : '';
    sl.a.style.display = needSk ? '' : 'none';
    let life = '';
    if (needPt) { const pt = parts(h, 'pt'); sl.b.innerHTML = yardStatic(pt.d, o, pt.P) + pt.P.back + windowsDyn(pt.P, o.pal, from >= 1 ? 1 : 0) + pt.P.front; life = lifeDyn(pt.P, o, from >= 2 ? 1 : 0); } else sl.b.innerHTML = '';
    sl.pw.style.display = needPt ? '' : 'none';
    const up = live && live.from === 0 ? (TOP + BOT) * S : 0;
    sl.pw.style.transform = up ? `translate3d(0,${-up}px,0)` : ''; sl.b.style.transform = up ? `translate3d(0,${up}px,0)` : '';
    sl.gnd.innerHTML = groundStatic(drawer(level > 0 && !up ? 'pt' : 'sk', o.pal)); sl.gnd.style.opacity = '';
    const show = state === 'next' || sl.doorOpen;
    sl.c.innerHTML = (show ? doorOpen(sk.P, level === 0) : '') + life + signSvg(h, sk.P, state === 'part' ? 'done' : state);
    const d = sk.P.door;
    sl.glow.style.display = show ? '' : 'none';
    if (show) { const g = 70 * S, gs = sl.glow.style; gs.left = `${(d.x + d.w / 2) * S - g / 2}px`; gs.top = `${(d.y0 - d.h * .45) * S - g / 2}px`; gs.width = gs.height = `${g}px`; }
    sl.hit.setAttribute('aria-label', `${h.kind === 'lesson' ? `${h.tag}. ` : ''}${h.label}`);
    sl.state = state; sl.hit.dataset.state = state;
    if (levelPassed && !sl.gar) addGarland(sl, 1);
  }
  // the state changed but the walls did not: only the door, its glow and the plate are redrawn (no wall is repainted)
  function refresh(sl, dropSketch) {
    const h = sl.h, state = stateOf(h), show = state === 'next' || sl.doorOpen, old = sl.c.querySelector('.dop'), sg = sl.c.querySelector('.sg');
    if (dropSketch) { sl.a.innerHTML = ''; sl.a.style.display = 'none'; }
    if (old) old.remove(); if (sg) sg.remove();
    if (show) sl.c.insertAdjacentHTML('afterbegin', doorOpen(sl.P, lvl(h) === 0));
    sl.c.insertAdjacentHTML('beforeend', signSvg(h, sl.P, state === 'part' ? 'done' : state));
    const d = sl.P.door; sl.glow.style.display = show ? '' : 'none';
    if (show) { const g = 70 * S, gs = sl.glow.style; gs.left = `${(d.x + d.w / 2) * S - g / 2}px`; gs.top = `${(d.y0 - d.h * .45) * S - g / 2}px`; gs.width = gs.height = `${g}px`; }
    sl.state = state; sl.hit.dataset.state = state;
  }
  function mount(k) {
    const h = houses[k], vb = `viewBox="0 ${-TOP} ${SW} ${TOP + BOT}"`, box = `width:${slot}px;height:${(TOP + BOT) * S}px`;
    const e = el(`<div class="sh-slot" data-k="${k}" style="left:${k * slot}px;width:${slot}px"><svg class="sh-gnd" viewBox="0 0 ${SW} ${BOT}" style="top:0;width:${slot}px;height:${BOT * S}px"></svg><div class="sh-in"><svg class="sh-a" ${vb} style="top:${-TOP * S}px;${box}"></svg><div class="sh-pw" style="top:${-TOP * S}px;left:${-14 * S}px;width:${slot + 28 * S}px;height:${(TOP + BOT) * S}px"><svg class="sh-b" ${vb} style="top:0;left:${14 * S}px;${box}"></svg></div><svg class="sh-c" ${vb} style="top:${-TOP * S}px;${box}"></svg><i class="sh-glow"></i></div><button class="sh-hit" type="button" data-testid="course-house-${k}" data-state="" style="left:${4 * S}px;top:${-205 * S}px;width:${132 * S}px;height:${(205 + 30) * S}px"></button></div>`);
    const q = (c) => e.querySelector(c);
    const sl = { k, h, el: e, gnd: e.firstChild, inn: q('.sh-in'), a: q('.sh-a'), pw: q('.sh-pw'), b: q('.sh-b'), c: q('.sh-c'), glow: q('.sh-glow'), hit: q('.sh-hit'), gar: null, shown: true };
    renderSlot(sl);
    strip.appendChild(e); slots.set(k, sl);
    return sl;
  }
  // ---- garlands: a sagging wire from roof to roof with bulbs and little flags
  const GC = ['#E01A3C', '#F5B820', '#3A7FCC', '#3FA96A', '#FDFAEF'];
  function addGarland(sl, on) {
    const a = sl.P.aL, b = sl.P.aR, nx = houses[sl.k + 1], c = nx ? (() => { const p = parts(nx, 'sk').P.aL; return [p[0] + SW, p[1]]; })() : null;
    const seg = (p, q, sag) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2 + sag; return { d: `M${p[0]},${p[1]}Q${mx},${r1(my)} ${q[0]},${q[1]}`, at: (t) => [lerp(lerp(p[0], mx, t), lerp(mx, q[0], t), t), lerp(lerp(p[1], my, t), lerp(my, q[1], t), t)], len: Math.hypot(q[0] - p[0], q[1] - p[1]) }; };
    const segs = [seg(a, b, 22)]; if (c) segs.push(seg(b, c, 16));
    let wire = '', items = '', ha = '', hb = '', i = sl.k * 3;
    segs.forEach((sg) => { wire += `<path class="gw" d="${sg.d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - on}" fill="none" stroke="#3A2B1F" stroke-width=".9" stroke-linecap="round"/>`;
      const n = Math.max(3, Math.round(sg.len / 11)); for (let j = 0; j < n; j++, i++) { const [x, y] = sg.at((j + .5) / n), col = GC[i % 5];
        if (i % 3 === 2) items += G('gf', x, y, on, `<path d="M-3.200,0h6.400l-3.200,7.500z" fill="${col}" stroke="#15100A" stroke-opacity=".2" stroke-width=".4"/>`);
        else { items += `<g class="gb" opacity="${on ? 1 : .3}"><path d="M${r1(x)},${r1(y)}v2.500" stroke="#3A2B1F" stroke-width=".8"/><circle cx="${r1(x)}" cy="${r1(y + 5)}" r="2.700" fill="${col}"/><circle cx="${r1(x - .8)}" cy="${r1(y + 4.2)}" r=".9" fill="#fff" opacity=".7"/></g>`;
          const halo = `<circle cx="${r1(x)}" cy="${r1(y + 5)}" r="6.500" fill="${col}" opacity=".34"/>`; if (i % 2) ha += halo; else hb += halo; } } });
    const vb = `viewBox="0 ${-TOP} ${SW} ${TOP + BOT}"`, css = `top:${-TOP * S}px;width:${slot}px;height:${(TOP + BOT) * S}px;`, hid = on ? '' : 'visibility:hidden';
    const e = el(`<div class="sh-gar"><svg ${vb} style="${css}">${wire}${items}</svg><svg class="sh-ha" ${vb} style="${css}${hid}">${ha}</svg><svg class="sh-hb" ${vb} style="${css}${hid}">${hb}</svg></div>`);
    sl.inn.appendChild(e); sl.gar = e;
  }
  // ---- timelines: every animated chain is a list of beats driven from the one loop
  const anims = new Set();
  const play = (steps, total) => new Promise((res) => anims.add({ t: 0, steps, total, res }));
  const wait = (s) => play([], s);
  const tf = (e, sx, sy = sx, dx = 0, dy = 0, rot = 0) => e.setAttribute('transform', `translate(${r1(+e.dataset.x + dx)} ${r1(+e.dataset.y + dy)})${rot ? ` rotate(${r1(rot)})` : ''} scale(${r1(sx * 100) / 100} ${r1(sy * 100) / 100})`);

  // the house comes alive: paint runs down the walls, shutters swing, windows light, pots pop out along the rail,
  // the vine creeps, the tree buds, leafs and fruits, smoke rises, birds go up or the cat lands on the rail
  function bloom(sl, from, to) {
    const h = sl.h, q = (s) => [...sl.inn.querySelectorAll(s)], T = [], type = h.o.type, m = [[0, 2, 3, 5], [1, 2, 4, 5], [0, 3, 4, 6], [2, 3, 5, 7]][h.k % 4];
    const add = (at, dur, fn, on) => T.push({ at, dur, fn, on });
    let t0 = 0;
    if (from === 0) {
      const up = (TOP + BOT) * S;
      add(0, .55, (p) => { const y = r1(up * (1 - ease.inOutCubic(p))); sl.pw.style.transform = `translate3d(0,${-y}px,0)`; sl.b.style.transform = `translate3d(0,${y}px,0)`; }, () => { sound.whoosh(.5); sound.bell(m[0], .26); });
      const sL = q('.sl'), sR = q('.sr'), lt = q('.lt');
      sL.forEach((e, i) => { add(.36 + i * .06, .34, (p) => { const v = 1 - 2 * pop(p); tf(e, v, 1); tf(sR[i], v, 1); }, () => sound.tock(620 + i * 90)); });
      lt.forEach((e, i) => add(.6 + i * .06, .22, (p) => e.setAttribute('opacity', r1(p)), i ? null : () => sound.bell(m[1], .26)));
      add(.46, .2, (p) => { sl.gnd.style.opacity = r1(.4 + .6 * p); }, () => { sl.gnd.innerHTML = groundStatic(drawer('pt', h.o.pal)); });
      t0 = .82;
    }
    if (to === 2) {
      const treeFirst = type === 'od' || type === 'sv';
      const tp = t0 + (treeFirst ? .42 : 0), tt = t0 + (treeFirst ? 0 : .4);
      q('.p').forEach((e, i) => add(tp + i * .08, .3, (p) => tf(e, pop(p)), () => sound.pop(i)));
      const v = sl.c.querySelector('.v'); add(tp + .1, .5, (p) => v.setAttribute('stroke-dashoffset', r1(1 - ease.outCubic(p))), () => sound.rustle(.4));
      q('.vl').forEach((e, i) => add(tp + .16 + i * .05, .26, (p) => tf(e, pop(p)), type === 'ma' && i % 3 === 2 ? () => sound.pop(4) : null));
      q('.b').forEach((e, i) => add(tt + i * .07, .42, (p) => tf(e, p < .3 ? .28 * ease.outCubic(p / .3) : .28 + .72 * pop((p - .3) / .7)), i ? null : () => { sound.rustle(.45); sound.bell(m[2], .24); }));
      q('.f').forEach((e, i) => add(tt + .36 + i * .05, .24, (p) => tf(e, pop(p)), i % 2 ? null : () => sound.pop(3 + i)));
      const ll = sl.c.querySelector('.ll'); if (ll) { add(tp + .3, .2, (p) => ll.setAttribute('opacity', r1(p))); q('.lg').forEach((e, i) => add(tp + .36 + i * .07, .3, (p) => tf(e, pop(p), pop(p), 0, 0, (1 - p) * 30), () => sound.tock(900 + i * 60, .1))); }
      const ta = t0 + .82;
      q('.sm').forEach((e, i) => add(ta - .25 + i * .2, .9, (p) => { tf(e, .5 + 1.3 * p, .5 + 1.3 * p, Math.sin(p * 3 + i) * 5, -26 * p); e.setAttribute('opacity', r1(.75 * Math.sin(Math.PI * p))); }));
      const cat = sl.c.querySelector('.cat');
      if (cat) add(ta, .42, (p) => { cat.setAttribute('opacity', 1); const e2 = ease.outCubic(p); tf(cat, 1, p > .85 ? 1 - (1 - p) * 1.2 : 1.08, 24 * (1 - e2), 46 * (1 - e2) - 34 * Math.sin(Math.PI * p)); }, () => { sound.bell(m[3], .22, .4); sound.tock(380, .16); });
      q('.bd').forEach((e, i) => add(ta + i * .07, .7, (p) => { const dir = i % 2 ? -1 : 1; tf(e, 1, Math.cos(p * 22), dir * (18 + 14 * i) * p, -(34 + 10 * i) * ease.outCubic(p)); e.setAttribute('opacity', r1(p < .75 ? 1 : (1 - p) / .25)); }, i || cat ? null : () => sound.bell(m[3], .2, .4)));
    }
    const sg = sl.c.querySelector('.sg'), end = to === 2 ? t0 + 1.28 : t0 + .1;
    add(end, .38, (p) => tf(sg, 1 + .2 * Math.sin(Math.PI * p) * (1 - p * .3)), () => (to === 2 ? sound.chord(m[0] % 2, .2) : sound.bell(m[2], .28)));
    return play(T, Math.min(2.5, end + .42));
  }
  const say = (text) => { toast.textContent = text; toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on'); };

  // a tap on a house (or the button of the panel): the door opens, the house knocks once, and the app opens the real lesson
  async function enter(k) {
    const h = houses[k];
    if (busy || dead || !h) return;
    busy = true;
    focus(k);
    const sl = slots.get(k) || mount(k);
    if (!REDUCED) {
      await play([], Math.abs(cam.value - cam.target) > 40 ? .45 : .05);
      if (!sl.doorOpen && sl.state !== 'next') { sl.doorOpen = true; refresh(sl); sound.tock(420, .18); }
      sl.el.classList.add('play'); sound.tock(520, .16);
      await wait(.34);
      sl.el.classList.remove('play');
    }
    busy = false;
    if (dead) return;
    try { if (opts.onOpen) opts.onOpen(h.kind === 'lesson' ? { kind: 'lesson', moduleId: h.lesson.moduleId, lessonId: h.lesson.lessonId, index: h.li } : { kind: 'exit', moduleId: h.ex.id }); } catch (e) { console.error(e); }
    // we may stay here (the purchase screen came up instead of the lesson): the door closes again
    if (sl.doorOpen) setTimeout(() => { if (!dead && sl.doorOpen) { sl.doorOpen = false; refresh(sl); } }, 700);
  }
  // the station's data has changed (we are back from a lesson): newly passed houses come alive, old topics show their count
  async function sync({ animate = true } = {}) {
    if (dead) return;
    const fresh = []; if (open) st.lessons.forEach((l, i) => { if (l.passed && !passedSet.has(i)) fresh.push(i); });
    if (open) st.lessons.forEach((l, i) => { if (!l.passed) passedSet.delete(i); });
    const was = nextK();
    for (const li of fresh) {
      const k = houses.findIndex((h) => h.kind === 'lesson' && h.li === li), sl = slots.get(k);
      passedSet.add(li);
      if (!sl) continue;
      if (animate && !REDUCED && sl.shown) {
        busy = true;
        renderSlot(sl, { from: 0 }); paintTicks(); paintPanel();
        const done = bloom(sl, 0, 2);
        setTimeout(() => !dead && say('Пройдено'), 500);
        await done; if (dead) return;
        refresh(sl, true);
      } else renderSlot(sl);
    }
    slots.forEach((sl) => { if (sl.h.kind === 'exit' || (sl.h.kind === 'lesson' && !fresh.includes(sl.h.li) && sl.state !== stateOf(sl.h))) renderSlot(sl); });
    paintTicks(); paintPanel();
    const nk = nextK();
    if (fresh.length && was >= 0 && houses[was].kind === 'lesson' && fresh.includes(houses[was].li) && nk >= 0) { if (!REDUCED) await wait(.25); if (dead) return; focus(nk); if (!REDUCED) await wait(.55); }
    busy = false;
  }
  // ---- gathering the garlands across the visible street
  async function garlands(animate) {
    slots.forEach((sl) => { if (sl.gar) { sl.gar.remove(); sl.gar = null; } });
    paintName();
    if (!levelPassed) return;
    const vis = [...slots.values()].filter((s) => s.shown).sort((a, b) => a.k - b.k);
    if (!animate || REDUCED) { slots.forEach((sl) => addGarland(sl, 1)); return; }
    busy = true;
    slots.forEach((sl) => addGarland(sl, vis.includes(sl) ? 0 : 1));
    const T = []; let t = 0, n = 0;
    vis.forEach((sl) => { sl.gar.querySelectorAll('.gw').forEach((w) => { const at = t; T.push({ at, dur: .3, fn: (p) => w.setAttribute('stroke-dashoffset', r1(1 - ease.outCubic(p))), on: () => sound.whoosh(.25) }); t += .2; });
      sl.gar.querySelectorAll('.gf').forEach((f, i) => T.push({ at: t - .3 + i * .04, dur: .3, fn: (p) => tf(f, pop(p)) })); });
    t += .15;
    vis.forEach((sl) => { sl.gar.querySelectorAll('.gb').forEach((b) => { const i = n++; T.push({ at: t, dur: .16, fn: (p) => b.setAttribute('opacity', r1(.3 + .7 * p)), on: i % 3 ? null : () => sound.bell((i / 3) % 8, .16, .5) }); t += .045; });
      const at = t; T.push({ at, dur: .01, on: () => sl.gar.querySelectorAll('.sh-ha,.sh-hb').forEach((e) => { e.style.visibility = ''; }) }); });
    T.push({ at: t + .1, dur: .01, on: () => { sound.chord(1, .22); say('Уровень сдан'); } });
    await play(T, t + .7);
    busy = false;
  }
  // ---- the panel: the only UI of the street
  function paintName() { nameEl.firstChild.innerHTML = `${esc(st.title)}${levelPassed ? '<em>уровень сдан</em>' : ''}`; }
  function paintTicks() { const nk = nextK(); houses.forEach((h, k) => { const s = stateOf(h); ticks[k].className = `sh-tick ${s === 'done' ? 'done' : k === nk ? 'next' : s === 'part' ? 'part' : ''}${k === focusK ? ' foc' : ''}`; });
    $('.sh-cnt').textContent = open ? `${passedSet.size} из ${st.lessons.length}` : `${(st.exits || []).reduce((q, x) => q + x.done, 0)} из ${(st.exits || []).reduce((q, x) => q + x.total, 0)}`; }
  function paintPanel() {
    const h = houses[focusK]; if (!h) return;
    const s = stateOf(h), t = $('.sh-t'), ss = $('.sh-s');
    t.innerHTML = h.kind === 'lesson' ? `<i>${esc(h.tag)} · </i>${esc(h.label)}` : `<i>Тема · </i>${esc(h.ex.title)}${h.ex.ka ? ` <span style="font-family:var(--font-ka)">${esc(h.ex.ka)}</span>` : ''}`;
    { const le = $('.sh-learn'), tx = h.kind === 'lesson' ? h.lesson.learn || '' : ''; le.textContent = tx; le.hidden = !tx; }
    ss.className = `sh-s ${s === 'part' ? 'done' : s}`;
    ss.lastChild.textContent = h.kind === 'exit' ? `${h.ex.done} из ${h.ex.total} ${plural(h.ex.total)}` : s === 'done' ? 'Пройден' : s === 'next' ? 'Следующий по порядку' : 'Не пройден';
    goBtn.textContent = h.kind === 'exit' ? (h.ex.done >= h.ex.total ? 'Открыть ещё раз' : h.ex.done > 0 ? 'Продолжить тему' : 'Открыть тему') : s === 'done' ? 'Пройти ещё раз' : s === 'next' && passedSet.size > 0 ? 'Продолжить' : 'Начать';
    goBtn.classList.toggle('again', s === 'done');
    mm.setAttribute('aria-valuenow', focusK + 1);
  }
  function setFocus(k, quiet) {
    if (k === focusK) return;
    const a = slots.get(focusK), b = slots.get(k);
    if (a) a.el.classList.remove('foc'); if (b) b.el.classList.add('foc');
    if (ticks[focusK]) ticks[focusK].classList.remove('foc'); if (ticks[k]) ticks[k].classList.add('foc');
    focusK = k; paintPanel();
    if (!quiet) sound.tock(1100, .05);
  }
  // a far jump (mini-map) is a cut to four houses before the target and a glide from there: the camera never has to
  // build thirty houses it only rushes past
  function focus(k) { k = clamp(Math.round(k), 0, houses.length - 1); cam.target = cx(k); const far = cam.target - cam.value;
    if (REDUCED) cam.value = cam.target; else if (Math.abs(far) > slot * 4.5) { cam.value = cam.target - Math.sign(far) * slot * 4; cam.velocity = Math.sign(far) * slot * 9; } }

  // ---- foreground: a branch that leans in from the top edge and tufts along the kerb, moving faster than the houses
  const lamp = () => `<svg viewBox="0 0 44 170" width="44" height="170" style="display:block"><path d="M22,170V46" stroke="#2A2018" stroke-width="4.500" stroke-linecap="round"/><path d="M15,170h14l-2,-12h-10z" fill="#2A2018"/><path d="M22,120h0M22,60h0" stroke="#2A2018" stroke-width="7" stroke-linecap="round"/><path d="M13,44h18l4,-26h-26z" fill="#FFE08A" stroke="#2A2018" stroke-width="2.600" stroke-linejoin="round"/><path d="M7,18h30l-5,-9h-20z" fill="#2A2018"/><circle cx="22" cy="6" r="2.800" fill="#2A2018"/><circle cx="22" cy="32" r="19" fill="#FFD768" opacity=".22"/></svg>`;
  const tuft = () => `<svg viewBox="0 0 60 26" width="60" height="26" style="display:block"><path d="M6,26q2,-14 -3,-20M12,26q0,-16 4,-22M18,26q3,-10 9,-14M34,26q-2,-12 2,-18M42,26q2,-10 8,-16M50,26q0,-8 6,-10" fill="none" stroke="#5E9B4B" stroke-width="2.400" stroke-linecap="round"/><circle cx="16" cy="4" r="3.400" fill="#E01A3C"/><circle cx="36" cy="8" r="3" fill="#F5B820"/><circle cx="50" cy="10" r="2.800" fill="#E01A3C"/></svg>`;
  fg.innerHTML = `<i>${lamp()}</i><i>${lamp()}</i><i>${tuft()}</i><i>${tuft()}</i><i>${tuft()}</i>`;
  const fgs = [...fg.children];

  function render() {
    const c = cam.value;
    if (Math.abs(c - lastCam) < .05) return;
    const prevCam = lastCam; lastCam = c;
    const p = c - cx(0);
    strip.style.transform = `translate3d(${r1(vw / 2 - c)}px,0,0)`;
    farEl.style.transform = `translate3d(${r1(-20 - clamp(p * .05, -20, 1500 - vw - 40))}px,0,0)`;
    hillsEl.style.transform = `translate3d(${r1(-20 - clamp(p * .2, -20, 2400 - vw - 40))}px,0,0)`;
    
    const a = Math.max(0, Math.floor((c - vw / 2 - slot * .9) / slot)), b = Math.min(houses.length - 1, Math.ceil((c + vw / 2 + slot * .4) / slot));
    let fresh = 0;                                   // at most two new houses a frame; the rest wait for the next one
    for (let k = a; k <= b; k++) { let s = slots.get(k); if (!s) { if (fresh++ >= 2 && Number.isFinite(prevCam)) { lastCam = NaN; continue; } s = mount(k); } if (!s.shown) { s.el.style.display = ''; s.shown = true; } }
    slots.forEach((s) => { if ((s.k < a - 1 || s.k > b + 1) && s.shown) { s.el.style.display = 'none'; s.shown = false; } });
    setFocus(clamp(Math.round((c - 65 * S) / slot), 0, houses.length - 1), !dragging);
    const fk = slots.get(focusK); if (fk && !fk.el.classList.contains('foc')) fk.el.classList.add('foc');
    const tw = ticksEl.clientWidth || 300, total = houses.length * slot;
    const thW = Math.min(tw, Math.max(14, (vw / total) * tw));   // a street of one house: the frame is the whole strip, not wider
    thumb.style.width = thW + 'px';
    thumb.style.transform = `translate3d(${r1(thW >= tw ? 0 : clamp(((c - vw / 2) / total) * tw, -2, tw - thW + 2))}px,0,0)`;
    for (let j = 0; j < 2; j++) { const sp = slot * 2.4, q = p * 1.2 - vw / 2 - 78 * S * 1.2 + 22, i = Math.floor((q + 60) / sp) + j, x = i * sp - q; fgs[j].style.transform = `translate3d(${r1(x)}px,${Math.round(groundY + 30 * S - 170)}px,0)`; }
    for (let j = 0; j < 3; j++) { const sp = 230, q = p * 1.2, i = Math.floor((q + 70) / sp) + j, x = i * sp - q + ((i * 53) % 60); fgs[2 + j].style.transform = `translate3d(${r1(x)}px,${Math.round(groundY + 38 * S - 14 + (i % 2) * 6)}px,0)`; }
  }
  const stop = loop((dt) => {
    if (dead) return;
    if (!dragging) cam.step(dt);
    render();
    anims.forEach((a) => { a.t += dt; for (const s of a.steps) { if (s.done || a.t < s.at) continue; if (!s.started) { s.started = true; if (s.on) s.on(); } const p = s.dur ? clamp((a.t - s.at) / s.dur) : 1; if (s.fn) s.fn(p); if (p >= 1) s.done = true; }
      if (a.t >= a.total) { anims.delete(a); for (const s of a.steps) if (!s.done) { if (!s.started && s.on) s.on(); if (s.fn) s.fn(1); } a.res(); } });
  });

  // ---- hands: drag the street sideways (it settles on a house), tap a house, drag the mini-map
  let d0 = null, moved = false, vel = 0, lastX = 0, lastT = 0, swallow = false;
  const onDown = (e) => { sound.unlock(); if (e.target.closest('.sh-panel,.sh-top')) return; d0 = { x: e.clientX, c: cam.value }; moved = false; vel = 0; lastX = e.clientX; lastT = performance.now(); };
  const onMove = (e) => {
    if (!d0) return;
    const dx = e.clientX - d0.x;
    if (!moved && Math.abs(dx) < 12) return;   // a finger is not still: a tap may slide a little and stays a tap
    moved = true; dragging = true;
    const lo = cx(0), hi = cx(houses.length - 1); let c = d0.c - dx;
    if (c < lo) c = lo - (lo - c) * .35; if (c > hi) c = hi + (c - hi) * .35;
    const now = performance.now(), dtm = Math.max(1, now - lastT); vel = lerp(vel, (lastX - e.clientX) / dtm * 1000, .5); lastX = e.clientX; lastT = now;
    cam.value = c; cam.velocity = 0;
  };
  const onUp = () => {
    if (!d0) return; d0 = null;
    if (!moved) return;
    dragging = false; swallow = true; setTimeout(() => { swallow = false; }, 0);
    focus((cam.value + clamp(vel * .22, -slot * 3, slot * 3) - 65 * S) / slot);
  };
  const onClick = (e) => {
    if (swallow) return;
    const hit = e.target.closest('.sh-hit'); if (!hit || busy) return;
    const k = +hit.parentNode.dataset.k;
    // the first tap chooses a house, the second opens it — at once, even while the street still glides to it
    if (k === focusK || Math.abs(cam.target - cx(k)) < 1) enter(k); else focus(k);
  };
  let wheelT = 0;
  const onWheel = (e) => { const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0; if (!d) return; cam.target = clamp(cam.target + d, cx(0), cx(houses.length - 1)); clearTimeout(wheelT); wheelT = setTimeout(() => focus((cam.target - 65 * S) / slot), 140); };
  const mmAt = (e) => { const r = ticksEl.getBoundingClientRect(); focus(Math.floor(clamp((e.clientX - r.left) / r.width, 0, .999) * houses.length)); };
  let mmDown = false;
  const onMmDown = (e) => { sound.unlock(); if (busy) return; mmDown = true; mm.setPointerCapture && mm.setPointerCapture(e.pointerId); mmAt(e); };
  const onMmMove = (e) => { if (mmDown) mmAt(e); };
  const onMmUp = () => { mmDown = false; };
  const onKey = (e) => { if (e.key === 'ArrowRight') focus(focusK + 1); else if (e.key === 'ArrowLeft') focus(focusK - 1); };
  sh.addEventListener('pointerdown', onDown); window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
  sh.addEventListener('click', onClick); sh.addEventListener('wheel', onWheel, { passive: true }); sh.addEventListener('keydown', onKey);
  mm.addEventListener('pointerdown', onMmDown); mm.addEventListener('pointermove', onMmMove); mm.addEventListener('pointerup', onMmUp); mm.addEventListener('pointercancel', onMmUp);
  goBtn.addEventListener('click', () => { sound.unlock(); enter(focusK); });
  $('.sh-back').addEventListener('click', () => { if (!busy && opts.onBack) opts.onBack(); });
  sndBtn.addEventListener('click', () => { sound.set(!sound.on); paintSnd(); if (sound.on) sound.bell(2, .2); });
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { if (dead || (root.clientWidth === vw && root.clientHeight === H)) return; const k = Math.max(0, focusK); layout(); cam.value = cam.target = cx(k); render(); }) : null;

  // ---- first frame: stand in front of the next lesson that is not passed
  paintName(); layout();
  const asked = opts.focus ? houses.findIndex((h) => (h.kind === 'lesson' && h.lesson.moduleId === opts.focus.moduleId && (opts.focus.lessonId == null || h.lesson.lessonId === opts.focus.lessonId)) || (h.kind === 'exit' && h.ex.id === opts.focus.moduleId)) : -1;
  { const k = asked >= 0 ? asked : Math.max(0, nextK() >= 0 ? nextK() : 0); cam.value = cam.target = cx(k); if (!REDUCED && houses.length > 1) cam.value -= Math.min(slot * .6, cx(k) - cx(0) + 40); }
  render(); paintTicks(); paintPanel();
  if (ro) ro.observe(root);

  return {
    enter: (i) => enter(i), sync,
    // the house to go on to after this lesson: the next one not passed (then a skipped one before it); a lesson done again — simply its neighbour. -1: the street is over
    after(from, gained) {
      const ls = houses.filter((h) => h.kind === 'lesson'), i = ls.findIndex((h) => h.lesson.moduleId === from.moduleId && h.lesson.lessonId === from.lessonId);
      const h = gained ? ls.slice(i + 1).find((x) => !passedSet.has(x.li)) || ls.find((x) => !passedSet.has(x.li)) : ls[i + 1];
      return h ? h.k : -1;
    },
    next: () => nextK(),
    focus: (i) => focus(i),
    setLevelPassed(on, { animate = true } = {}) { levelPassed = !!on; return garlands(animate); },
    busy: () => busy || anims.size > 0 || Math.abs(cam.value - cam.target) > 1.5,
    houses: () => houses.map((h, k) => ({ k, kind: h.kind, label: h.label, state: stateOf(h), moduleId: h.kind === 'lesson' ? h.lesson.moduleId : h.kind === 'exit' ? h.ex.id : null, lessonId: h.kind === 'lesson' ? h.lesson.lessonId : null })),
    focused: () => focusK,
    destroy() { dead = true; stop(); ro && ro.disconnect(); clearTimeout(wheelT); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); anims.forEach((a) => a.res()); anims.clear(); sound.destroy(); root.innerHTML = ''; },
  };
}
