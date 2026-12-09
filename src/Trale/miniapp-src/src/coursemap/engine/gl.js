// A small batch renderer for the map: every sprite of art.js lives in a few atlas textures, and a whole frame — sprites,
// ground, line, vehicle, garlands — goes to the video card as ONE list of quads in painter's order (one draw call).
// Colours are premultiplied; coordinates are CSS px. Returns null where WebGL is not to be had: the caller keeps its 2D path.
const PAGE = 2048, GAP = 8, MAXP = 6, MAXQ = 16384, STRIDE = 6;
const VS = 'attribute vec2 a;attribute vec2 t;attribute vec4 c;attribute float p;uniform vec2 k;varying vec2 vt;varying vec4 vc;varying float vp;void main(){gl_Position=vec4(a.x*k.x-1.,1.-a.y*k.y,0.,1.);vt=t;vc=c;vp=p;}';
const FS = `precision mediump float;uniform sampler2D s0,s1,s2,s3,s4,s5;varying vec2 vt;varying vec4 vc;varying float vp;
void main(){vec4 x;if(vp<-.5)x=vec4(1.);else if(vp<.5)x=texture2D(s0,vt);else if(vp<1.5)x=texture2D(s1,vt);else if(vp<2.5)x=texture2D(s2,vt);else if(vp<3.5)x=texture2D(s3,vt);else if(vp<4.5)x=texture2D(s4,vt);else x=texture2D(s5,vt);gl_FragColor=x*vc;}`;

const parsed = new Map();
function parse(css) {
  let v = parsed.get(css); if (v) return v;
  if (css[0] === '#') { const h = css.length === 4 ? css.replace(/[0-9a-f]/gi, '$&$&') : css; v = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), 1]; }
  else { const m = css.match(/[\d.]+/g).map(Number); v = [m[0], m[1], m[2], m.length > 3 ? m[3] : 1]; }
  if (parsed.size < 4000) parsed.set(css, v);
  return v;
}
// a CSS colour (and an extra opacity) as one premultiplied 32-bit number
export function rgba(css, alpha = 1) { const v = parse(css), a = v[3] * alpha; return (((a * 255 + 0.5) | 0) << 24 | ((v[2] * a + 0.5) | 0) << 16 | ((v[1] * a + 0.5) | 0) << 8 | ((v[0] * a + 0.5) | 0)) >>> 0; }
export const white = (alpha) => { const a = (Math.max(0, Math.min(1, alpha)) * 255 + 0.5) | 0; return (a << 24 | a << 16 | a << 8 | a) >>> 0; };
export const WHITE = 0xFFFFFFFF;

export function createGL(canvas, antialias = false) {
  let gl = null;
  try { gl = canvas.getContext('webgl', { alpha: false, antialias, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false }); } catch (e) { gl = null; }
  if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < PAGE || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < MAXP) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = new ArrayBuffer(MAXQ * 4 * STRIDE * 4), F = new Float32Array(buf), U = new Uint32Array(buf);
  const vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
  const idx = new Uint16Array(MAXQ * 6); for (let i = 0, v = 0; i < idx.length; i += 6, v += 4) { idx[i] = v; idx[i + 1] = v + 1; idx[i + 2] = v + 2; idx[i + 3] = v; idx[i + 4] = v + 2; idx[i + 5] = v + 3; }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  const B = STRIDE * 4, loc = (n) => gl.getAttribLocation(prog, n);
  gl.enableVertexAttribArray(loc('a')); gl.vertexAttribPointer(loc('a'), 2, gl.FLOAT, false, B, 0);
  gl.enableVertexAttribArray(loc('t')); gl.vertexAttribPointer(loc('t'), 2, gl.FLOAT, false, B, 8);
  gl.enableVertexAttribArray(loc('c')); gl.vertexAttribPointer(loc('c'), 4, gl.UNSIGNED_BYTE, true, B, 16);
  gl.enableVertexAttribArray(loc('p')); gl.vertexAttribPointer(loc('p'), 1, gl.FLOAT, false, B, 20);
  for (let i = 0; i < MAXP; i++) gl.uniform1i(gl.getUniformLocation(prog, `s${i}`), i);
  const uK = gl.getUniformLocation(prog, 'k');
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  // ---- textures: pages of an atlas. Static pages are packed once; a dynamic page takes slots that are repainted later.
  const pages = [];                                        // {tex, w, h, dirty, x, y, rowH}
  function newPage(w, h, src) {
    if (pages.length >= MAXP) return null;
    const tex = gl.createTexture(), p = { tex, w, h, dirty: false, x: GAP, y: GAP, rowH: 0, i: pages.length };
    gl.activeTexture(gl.TEXTURE0 + p.i); gl.bindTexture(gl.TEXTURE_2D, tex);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    pages.push(p); return p;
  }
  const place = (p, w, h) => {                             // shelf packing; null when the page is full
    if (p.x + w + GAP > p.w) { p.x = GAP; p.y += p.rowH + GAP; p.rowH = 0; }
    if (p.y + h + GAP > p.h) return null;
    const r = [p.x, p.y]; p.x += w + GAP; p.rowH = Math.max(p.rowH, h); return r;
  };
  const rect = (p, x, y, w, h) => ({ p: p.i, u0: x / p.w, v0: y / p.h, u1: (x + w) / p.w, v1: (y + h) / p.h });
  const queue = []; let ok = true;
  const api = {
    lost: false, quads: 0, pages,
    // Flat shapes get their soft edge from a one-pixel fringe that fades out (`fw`, CSS px), not from multisampling: it costs
    // the video card next to nothing and looks the same everywhere. With multisampling on, the fringe is off.
    fw: 0,
    // a sprite of art.js ({img, w, h, ax, ay}) for the atlas. `half`: stored at half size (far, soft things); `tile`: it is
    // drawn side by side with itself, so its edges are smeared outwards instead of fading; a mirrored sprite shares its twin.
    add(sp, o = {}) { if (!sp || sp.g || sp.queued) return sp; sp.queued = true; if (sp.flip) api.add(sp.flip, o); queue.push([sp, o]); return sp; },
    build() {
      const own = queue.filter(([sp]) => !sp.flip).map(([sp, o]) => ({ sp, o, w: Math.ceil(sp.img.width / (o.half ? 2 : 1)), h: Math.ceil(sp.img.height / (o.half ? 2 : 1)) })).sort((a, b) => b.h - a.h);
      let cv = null, c = null, pg = null;
      const flush = () => { if (!cv) return; const p = newPage(PAGE, PAGE, cv); if (!p) ok = false; cv.width = cv.height = 0; cv = null; };
      for (const it of own) {
        if (it.w + 2 * GAP > PAGE || it.h + 2 * GAP > PAGE) { ok = false; continue; }
        let r = pg && place(pg, it.w, it.h);
        if (!r) { flush(); pg = { w: PAGE, h: PAGE, x: GAP, y: GAP, rowH: 0, i: pages.length }; cv = document.createElement('canvas'); cv.width = cv.height = PAGE; c = cv.getContext('2d', { willReadFrequently: true }); r = place(pg, it.w, it.h); }
        if (it.o.tile) { c.drawImage(it.sp.img, r[0] - 2, r[1], it.w, it.h); c.drawImage(it.sp.img, r[0] + 2, r[1], it.w, it.h); c.clearRect(r[0], r[1], it.w, it.h); }
        c.drawImage(it.sp.img, r[0], r[1], it.w, it.h);
        it.sp.g = rect(pg, r[0], r[1], it.w, it.h);
      }
      flush();
      for (const [sp] of queue) if (sp.flip && sp.flip.g) { const g = sp.flip.g; sp.g = { p: g.p, u0: g.u1, v0: g.v0, u1: g.u0, v1: g.v1 }; }
      queue.length = 0;
      return ok && !gl.isContextLost();
    },
    // a place that is repainted later: a 2D canvas of w×h px and its home in a texture. Paint on `c`, then call up().
    slot(w, h, kind = 'dyn', pw = PAGE, ph = 1024) {
      let p = pages.find((q) => q.kind === kind), r = p && place(p, w, h);
      if (!r) { p = newPage(pw, ph); if (!p) return null; p.kind = kind; r = place(p, w, h); if (!r) return null; }
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const s = { g: rect(p, r[0], r[1], w, h), cv, c: cv.getContext('2d', { willReadFrequently: true }), up() { gl.activeTexture(gl.TEXTURE0 + p.i); gl.texSubImage2D(gl.TEXTURE_2D, 0, r[0], r[1], gl.RGBA, gl.UNSIGNED_BYTE, cv); p.dirty = true; } };
      return s;
    },
    resize(w, h, dpr) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(uK, 2 / w, 2 / h); api.fw = antialias ? 0 : 1 / dpr; },
    begin() { n = 0; api.quads = 0; for (const p of pages) if (p.dirty) { p.dirty = false; gl.activeTexture(gl.TEXTURE0 + p.i); gl.generateMipmap(gl.TEXTURE_2D); } },
    end() { flushQuads(); },
    // ---- quads. Corners go round: top-left, top-right, bottom-right, bottom-left.
    quad(x0, y0, x1, y1, x2, y2, x3, y3, col) { put(x0, y0, 0, 0, col, -1); put(x1, y1, 0, 0, col, -1); put(x2, y2, 0, 0, col, -1); put(x3, y3, 0, 0, col, -1); },
    quad4(x0, y0, x1, y1, x2, y2, x3, y3, c0, c1, c2, c3) { put(x0, y0, 0, 0, c0, -1); put(x1, y1, 0, 0, c1, -1); put(x2, y2, 0, 0, c2, -1); put(x3, y3, 0, 0, c3, -1); },
    rect(x, y, w, h, col) { api.quad(x, y, x + w, y, x + w, y + h, x, y + h, col); },
    vgrad(x, y, w, h, top, bottom) { api.quad4(x, y, x + w, y, x + w, y + h, x, y + h, top, top, bottom, bottom); },
    // a flat convex quad with soft edges (a triangle when two corners coincide)
    quadAA(x0, y0, x1, y1, x2, y2, x3, y3, col) {
      api.quad(x0, y0, x1, y1, x2, y2, x3, y3, col); if (!api.fw) return;
      const cx = (x0 + x1 + x2 + x3) / 4, cy = (y0 + y1 + y2 + y3) / 4;
      fringe(x0, y0, x1, y1, cx, cy, col); fringe(x1, y1, x2, y2, cx, cy, col); fringe(x2, y2, x3, y3, cx, cy, col); fringe(x3, y3, x0, y0, cx, cy, col);
    },
    tri(x0, y0, x1, y1, x2, y2, col) { api.quadAA(x0, y0, x1, y1, x2, y2, x2, y2, col); },
    line(x0, y0, x1, y1, w, col) {
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); if (l < 1e-4) return; const ux = -dy / l, uy = dx / l, nx = ux * w / 2, ny = uy * w / 2, f = api.fw;
      api.quad(x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny, col); if (!f) return;
      api.quad4(x0 + nx + ux * f, y0 + ny + uy * f, x1 + nx + ux * f, y1 + ny + uy * f, x1 + nx, y1 + ny, x0 + nx, y0 + ny, 0, 0, col, col);
      api.quad4(x0 - nx, y0 - ny, x1 - nx, y1 - ny, x1 - nx - ux * f, y1 - ny - uy * f, x0 - nx - ux * f, y0 - ny - uy * f, col, col, 0, 0);
    },
    img(g, x, y, w, h, col = WHITE) { if (!g) return; put(x, y, g.u0, g.v0, col, g.p); put(x + w, y, g.u1, g.v0, col, g.p); put(x + w, y + h, g.u1, g.v1, col, g.p); put(x, y + h, g.u0, g.v1, col, g.p); },
    imgQ(g, x0, y0, x1, y1, x2, y2, x3, y3, col = WHITE) { if (!g) return; put(x0, y0, g.u0, g.v0, col, g.p); put(x1, y1, g.u1, g.v0, col, g.p); put(x2, y2, g.u1, g.v1, col, g.p); put(x3, y3, g.u0, g.v1, col, g.p); },
    // an ellipse ring between two radii (a stroked ellipse)
    ring(cx, cy, rxo, ryo, rxi, ryi, col, seg = 40) {
      rxi = Math.max(0, rxi); ryi = Math.max(0, ryi);
      let c0 = 1, s0 = 0; const f = api.fw;
      for (let i = 1; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2, c1 = Math.cos(a), s1 = Math.sin(a);
        api.quad(cx + c0 * rxo, cy + s0 * ryo, cx + c1 * rxo, cy + s1 * ryo, cx + c1 * rxi, cy + s1 * ryi, cx + c0 * rxi, cy + s0 * ryi, col);
        if (f) {
          api.quad4(cx + c0 * (rxo + f), cy + s0 * (ryo + f), cx + c1 * (rxo + f), cy + s1 * (ryo + f), cx + c1 * rxo, cy + s1 * ryo, cx + c0 * rxo, cy + s0 * ryo, 0, 0, col, col);
          if (rxi > f && ryi > f) api.quad4(cx + c0 * rxi, cy + s0 * ryi, cx + c1 * rxi, cy + s1 * ryi, cx + c1 * (rxi - f), cy + s1 * (ryi - f), cx + c0 * (rxi - f), cy + s0 * (ryi - f), col, col, 0, 0);
        }
        c0 = c1; s0 = s1;
      }
    },
  };
  function fringe(ax, ay, bx, by, cx, cy, col) {            // the fading strip outside one edge of a shape whose middle is (cx, cy)
    let nx = by - ay, ny = ax - bx; const l = Math.hypot(nx, ny); if (l < 1e-3) return;
    nx *= api.fw / l; ny *= api.fw / l; if ((ax - cx) * nx + (ay - cy) * ny < 0) { nx = -nx; ny = -ny; }
    api.quad4(ax, ay, bx, by, bx + nx, by + ny, ax + nx, ay + ny, col, col, 0, 0);
  }
  let n = 0;                                               // vertices in the batch
  function put(x, y, u, v, col, pg) { if (n >= MAXQ * 4) flushQuads(); const o = n * STRIDE; F[o] = x; F[o + 1] = y; F[o + 2] = u; F[o + 3] = v; U[o + 4] = col; F[o + 5] = pg; n++; }
  function flushQuads() { if (!n || api.lost) { n = 0; return; } n -= n % 4; gl.bufferSubData(gl.ARRAY_BUFFER, 0, F.subarray(0, n * STRIDE)); gl.drawElements(gl.TRIANGLES, (n / 4) * 6, gl.UNSIGNED_SHORT, 0); api.quads += n / 4; n = 0; }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); api.lost = true; if (api.onLost) api.onLost(); });
  // let the context go when the map is closed: a webview keeps only a few of them alive
  api.destroy = () => { api.onLost = null; api.lost = true; try { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { /* ignore */ } canvas.width = canvas.height = 0; canvas.remove(); };
  return api;
}
