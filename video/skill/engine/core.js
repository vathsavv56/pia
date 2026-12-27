// the film: one mark, dead centre, one size, while every hard cut rebuilds the world around it.
// every pixel is a function of time. scenes are registered in scenes.js (stock) and own/*.js (made for this brand).
import * as C from './color.js';
export * as C from './color.js';

export const SCENES = {};
/** meta: { fam, read: fewest 30 fps frames it needs, busy: 0..3, grounds: ['colour','dark','light'], needs: ['words'...], print, dials } */
export const scene = (name, meta, build) => { SCENES[name] = { name, fam: 'own', read: 4, busy: 1, grounds: ['colour', 'dark', 'light'], ...meta, build }; };

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, u) => a + (b - a) * u;
export const TAU = Math.PI * 2;
export function rng(seed) { let a = seed | 0; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (a, b) => a + (b - a) * f(); f.int = (a, b) => Math.floor(a + (b - a + 1) * f()); f.pick = (l) => l[Math.floor(f() * l.length)]; f.sign = () => (f() < 0.5 ? -1 : 1);
  f.shuffle = (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }; return f; }
export const hash = (x, y, k = 0) => { let a = Math.imul((x | 0) + 11, 374761393) ^ Math.imul((y | 0) + 7, 668265263) ^ Math.imul((k | 0) + 3, 1274126177); a = Math.imul(a ^ (a >>> 13), 1274126177); return ((a ^ (a >>> 16)) >>> 0) / 4294967296; };
const sm = (t) => t * t * (3 - 2 * t);
export const noise = (x, y, s = 0) => { const X = Math.floor(x), Y = Math.floor(y), u = sm(x - X), v = sm(y - Y); return lerp(lerp(hash(X, Y, s), hash(X + 1, Y, s), u), lerp(hash(X, Y + 1, s), hash(X + 1, Y + 1, s), u), v); };
export const fbm = (x, y, s = 0, o = 4) => { let a = 0.5, v = 0, n = 0; for (let i = 0; i < o; i++) { v += a * noise(x, y, s + i); n += a; a *= 0.5; x *= 2.03; y *= 2.03; } return v / n; };
export const BAYER = (() => { let b = [[0, 2], [3, 1]]; for (let n = 2; n < 8; n *= 2) { const q = []; for (let y = 0; y < n * 2; y++) { q.push([]); for (let x = 0; x < n * 2; x++) q[y].push(4 * b[y % n][x % n] + [[0, 2], [3, 1]][Math.floor(y / n)][Math.floor(x / n)]); } b = q; } return b.map((r) => r.map((v) => (v + 0.5) / 64)); })();

const isBrowser = typeof document !== 'undefined';
const el = (tag, parent, css = {}, html) => { const d = document.createElement(tag); d.style.position = 'absolute'; Object.assign(d.style, css); if (html != null) d.innerHTML = html; parent?.appendChild(d); return d; };
const px = (v) => v + 'px';
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const loadImg = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
const mc = isBrowser ? mkCanvas(4, 4).getContext('2d') : null;

// ---------- type ----------
let FONT = { display: { fam: 'sans-serif', w: 600, ls: -0.02 }, text: { fam: 'sans-serif', w: 400, ls: 0 }, mono: { fam: 'monospace', w: 500, ls: 0 } };
const face = (o = {}) => { const f = FONT[o.font ?? 'display']; return { fam: f.fam, w: o.w ?? f.w, ls: o.ls ?? f.ls }; };
export const measure = (s, size, o) => { const f = face(o); mc.font = `${f.w} ${size}px ${f.fam}`; mc.letterSpacing = f.ls * size + 'px'; const m = mc.measureText(s); mc.letterSpacing = '0px'; return { w: m.width - f.ls * size, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent, fa: m.fontBoundingBoxAscent, fd: m.fontBoundingBoxDescent }; };

// ---------- the mark ----------
async function makeMark(B, F) {
  const src = await loadImg(B.mark.file), u = Math.min(F.W, F.H) / 1080, ar = (src.naturalWidth || 1) / (src.naturalHeight || 1);
  // trim to the ink, then size by area so a wide mark and a tall one weigh the same
  const T = mkCanvas(ar >= 1 ? 900 : 900 * ar, ar >= 1 ? 900 / ar : 900), tx = T.getContext('2d', { willReadFrequently: true }); tx.drawImage(src, 0, 0, T.width, T.height);
  const im = tx.getImageData(0, 0, T.width, T.height), d = im.data, n = d.length / 4;
  const corner = [0, T.width - 1, (T.height - 1) * T.width, n - 1];
  let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 128) clear++;
  // a flat picture with no see-through part: take the corner colour out
  if (clear / n < 0.002 && corner.every((i) => Math.hypot(d[i * 4] - d[0], d[i * 4 + 1] - d[1], d[i * 4 + 2] - d[2]) < 24) && !B.mark.solid) { const k = [d[0], d[1], d[2]]; for (let i = 0; i < d.length; i += 4) { const q = Math.hypot(d[i] - k[0], d[i + 1] - k[1], d[i + 2] - k[2]); d[i + 3] = 255 * clamp((q - 18) / 60); } }
  let x0 = T.width, x1 = 0, y0 = T.height, y1 = 0;
  for (let y = 0, i = 3; y < T.height; y++) for (let x = 0; x < T.width; x++, i += 4) if (d[i] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  tx.putImageData(im, 0, 0);
  const cut = mkCanvas(x1 - x0 + 1, y1 - y0 + 1); cut.getContext('2d').drawImage(T, -x0, -y0);
  const a = cut.width / cut.height, side = 123 * u * (B.mark.scale ?? 1); let mh = side / Math.sqrt(a), mw = side * Math.sqrt(a);
  if (mw > side * 1.9) { mh *= (side * 1.9) / mw; mw = side * 1.9; }
  mw = 2 * Math.round(mw / 2); mh = 2 * Math.round(mh / 2);
  // inside detail: the smaller tone (eyes, a counter drawn as a shape) is knocked out so one ink still reads
  let sh = 0, sl = 0; const cd = cut.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, cut.width, cut.height), q = cd.data, L = []; let hi = 0, lo = 0;
  for (let i = 0; i < q.length; i += 4) { const l = (0.3 * q[i] + 0.59 * q[i + 1] + 0.11 * q[i + 2]) / 255; L.push(l); if (q[i + 3] > 200) (l > 0.5 ? (hi++, sh += l) : (lo++, sl += l)); }
  const gap = sh / (hi || 1) - sl / (lo || 1), mid = (sh / (hi || 1) + sl / (lo || 1)) / 2, knock = B.mark.detail !== 'flat' && gap > 0.3 && Math.min(hi, lo) / (hi + lo) > 0.015, major = hi >= lo ? 1 : 0;
  // only detail that is closed in by the main tone is cut out. parts that stand on their own stay
  const outer = new Uint8Array(L.length); if (knock) { const cw = cut.width, chh = cut.height, open = (i) => q[i * 4 + 3] < 128 || (major ? L[i] < mid : L[i] > mid), st = []; const add = (i) => { if (!outer[i] && open(i)) { outer[i] = 1; st.push(i); } }; for (let x = 0; x < cw; x++) { add(x); add((chh - 1) * cw + x); } for (let y = 0; y < chh; y++) { add(y * cw); add(y * cw + cw - 1); } while (st.length) { const i = st.pop(), x = i % cw; if (x) add(i - 1); if (x < cw - 1) add(i + 1); if (i >= cw) add(i - cw); if (i < L.length - cw) add(i + cw); } }
  const alpha = new Uint8ClampedArray(L.length); for (let i = 0; i < L.length; i++) { let v = q[i * 4 + 3]; if (knock && !outer[i]) v *= clamp(0.5 + ((major ? L[i] - mid : mid - L[i]) / gap) * 4); alpha[i] = v; }
  const tint = (col) => { const c = mkCanvas(cut.width, cut.height), x = c.getContext('2d'), o = x.createImageData(c.width, c.height), [r, g, b] = C.rgb(col); for (let i = 0; i < alpha.length; i++) { o.data[i * 4] = r; o.data[i * 4 + 1] = g; o.data[i * 4 + 2] = b; o.data[i * 4 + 3] = alpha[i]; } x.putImageData(o, 0, 0); return c; };
  const cache = {};
  const M = { w: mw, h: mh, aspect: mw / mh, src: cut, tint: (c) => (cache[c] ??= tint(c)) };
  M.at = (fx, fy) => { const x = Math.floor(fx * cut.width), y = Math.floor(fy * cut.height); return x < 0 || y < 0 || x >= cut.width || y >= cut.height ? 0 : alpha[y * cut.width + x] / 255; };
  M.modes = {
    light: B.mark.light ? await loadImg(B.mark.light) : M.tint('#ffffff'), dark: B.mark.dark ? await loadImg(B.mark.dark) : M.tint(F.palette.dark), own: cut,
    outline: (() => { const s = 4, w = mw * s, h = mh * s, p = 3 * u * s, c = mkCanvas(w + 2 * p, h + 2 * p), x = c.getContext('2d'); for (let k = 0; k < 32; k++) x.drawImage(M.tint('#ffffff'), p + p * Math.cos((k / 32) * TAU), p + p * Math.sin((k / 32) * TAU), w, h); x.globalCompositeOperation = 'destination-out'; x.drawImage(M.tint('#ffffff'), p, p, w, h); c._pad = 3 * u; return c; })(),
  };
  return M;
}

// ---------- pictures: any drawing or photo pushed to a few flat inks ----------
// mode: bayer | halftone | lines | pixel | stencil | flat | raw. inks run dark to light. returns a canvas shown at w px wide
export function treat(img, w, mode, inks, o = {}) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, crop = o.crop, ar = crop ? crop.w / crop.h : iw / ih, h = w / ar, u = o.u ?? 1;
  const cell = mode === 'bayer' ? Math.max(3, Math.round((o.cell ?? 6) * u)) : mode === 'pixel' ? Math.max(6, Math.round((o.cell ?? 14) * u)) : 1;
  const cw = Math.round(w / cell), ch = Math.round(h / cell), c = mkCanvas(cw, ch), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
  if (crop) x.drawImage(img, crop.x * iw, crop.y * ih, crop.w * iw, crop.h * ih, 0, 0, cw, ch); else x.drawImage(img, 0, 0, cw, ch);
  Object.assign(c.style, { position: 'absolute', width: px(Math.round(w)), height: px(Math.round(h)), imageRendering: cell > 1 ? 'pixelated' : 'auto' }); c.hpx = h; c.wpx = w;
  if (mode === 'raw') return c;
  const im = x.getImageData(0, 0, cw, ch), d = im.data, G = new Float32Array(cw * ch), I = inks.map(C.rgb), n = I.length - 1; let a0 = 1, a1 = 0;
  for (let i = 0; i < G.length; i++) { const g = (0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255; G[i] = g; if (d[i * 4 + 3] > 128) { if (g < a0) a0 = g; if (g > a1) a1 = g; } }
  const con = o.contrast ?? 1.15; for (let i = 0; i < G.length; i++) G[i] = clamp(((G[i] - a0) / Math.max(0.05, a1 - a0) - 0.5) * con + 0.5 + (o.lift ?? 0));
  const put = (i, col, al) => { d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = al; };
  if (mode === 'halftone' || mode === 'lines') {
    const p = (o.pitch ?? 13) * u, an = mode === 'lines' ? (o.angle ?? 0) : 0.785, ca = Math.cos(an), sa = Math.sin(an), dk = I[0], lt = I[n];
    const samp = (X, Y) => { X = Math.round(X); Y = Math.round(Y); return X < 0 || Y < 0 || X >= cw || Y >= ch ? 1 : G[Y * cw + X]; };
    const out = new Uint8ClampedArray(d.length);
    for (let y = 0, i = 0; y < ch; y++) for (let X = 0; X < cw; X++, i++) {
      const a = X * ca + y * sa, b = -X * sa + y * ca; let on;
      if (mode === 'lines') { const bb = (Math.floor(b / p) + 0.5) * p, g = samp(a * ca - bb * sa, a * sa + bb * ca); on = clamp((1 - g) * p * 0.56 - Math.abs(b - bb) + 0.5); }
      else { const aa = (Math.floor(a / p) + 0.5) * p, bb = (Math.floor(b / p) + 0.5) * p, g = samp(aa * ca - bb * sa, aa * sa + bb * ca); on = clamp(Math.sqrt(1 - g) * p * 0.72 - Math.hypot(a - aa, b - bb) + 0.5); }
      for (let k = 0; k < 3; k++) out[i * 4 + k] = lt[k] + (dk[k] - lt[k]) * on; out[i * 4 + 3] = o.open ? d[i * 4 + 3] * on : d[i * 4 + 3];
    }
    d.set(out);
  } else for (let y = 0, i = 0; y < ch; y++) for (let X = 0; X < cw; X++, i++) {
    const v = G[i] * n, j = Math.min(n - 1, Math.floor(v)); let col;
    if (mode === 'bayer') col = I[v - j > BAYER[y % 8][X % 8] ? j + 1 : j];
    else if (mode === 'pixel') col = I[Math.round(v)];
    else { const f = clamp((v - j - 0.5) * 14 + 0.5); col = I[j].map((q, k) => q + (I[j + 1][k] - q) * f); }
    put(i, col, cell > 1 ? (d[i * 4 + 3] > 120 ? 255 : 0) : d[i * 4 + 3]);
  }
  x.putImageData(im, 0, 0); return c;
}

// ---------- what a scene gets ----------
function studio(host, shot, F, B, M, WORLD) {
  const { W, H } = F, u = Math.min(W, H) / 1080, cx = W / 2, cy = H / 2, P = F.palette, g = shot.hex, r = rng(shot.seed);
  host.style.background = g;
  const life = [], fg = C.inkOn(g, P.dark), others = P.all.filter((c) => C.apart(c, g) > 0.16);
  const S = { host, W, H, u, cx, cy, r, B, F, M, g, fg, shot, len: shot.len, hand: F.hand, life, C, words: [] };
  S.mark = { mode: null, seat: g };
  S.P = { ...P, g, fg, paper: P.light, ink: P.dark, others: others.length ? others : [P.main], deep: C.lch(g)[0] > 0.3 ? C.deepen(g, 0.16) : C.shift(g, 0.12), lift: C.shift(g, C.lch(g)[0] < 0.86 ? 0.13 : -0.1, 0.8), colours: P.all.filter((c) => C.lch(c)[1] > 0.05) };
  if (!S.P.colours.length) S.P.colours = [P.main];
  // three inks for a picture on this ground, dark to light
  S.inks = () => (C.lum(g) > 0.6 ? ((c) => [P.dark, c, C.mix(c, '#ffffff', 0.66)])(r.pick(S.P.colours.filter((c) => C.apart(c, g) > 0.2).concat(P.main))) : C.lum(g) < 0.05 ? [C.shift(P.main, -0.12), P.main, '#ffffff'] : [C.deepen(g, 0.22), C.shift(g, 0.16, 0.6), '#ffffff']);
  // motion: fn(t seconds, k whole 30 fps frames, p 0..1) since this scene cut in
  S.on = (fn) => life.push(fn);
  S.go = (node, vx, vy, base = '') => S.on((t) => { node.style.transform = `translate(${(vx * u * t).toFixed(2)}px, ${(vy * u * t).toFixed(2)}px) ${base}`; });
  S.layer = (css = {}) => el('div', S.into ?? host, { left: 0, top: 0, width: px(W), height: px(H), ...css });
  S.box = (x, y, w, h, bg, rad = 0, css = {}, parent) => el('div', parent ?? S.into ?? host, { left: px(x), top: px(y), width: px(w), height: px(h), background: bg, borderRadius: px(rad), boxSizing: 'border-box', ...css });
  S.svg = (body, css = {}, parent) => el('div', parent ?? S.into ?? host, { left: 0, top: 0, width: px(W), height: px(H), ...css }, `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="display:block;overflow:visible">${body}</svg>`);
  // full-frame canvas. cell > 1 draws at low resolution with hard cells
  S.canvas = (cell = 1, parent) => { const c = mkCanvas(Math.ceil(W / cell), Math.ceil(H / cell)); Object.assign(c.style, { position: 'absolute', left: 0, top: 0, width: px(c.width * cell), height: px(c.height * cell), imageRendering: cell > 1 ? 'pixelated' : 'auto' }); (parent ?? S.into ?? host).appendChild(c); return c.getContext('2d', { willReadFrequently: true }); };
  // redraw only when the 30 fps frame changes
  S.step = (fn) => { let last = -1; S.on((t, k, p) => { if (k !== last) { last = k; fn(k, p); } }); };
  S.each = (ctx, fn) => { const w = ctx.canvas.width, h = ctx.canvas.height, im = ctx.createImageData(w, h), d = im.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const c = fn(x, y, w, h); if (c) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c[3] ?? 255; } } ctx.putImageData(im, 0, 0); };
  S.fit = (s, max, size, o) => { const w = measure(s, size, o).w; return w > max ? (size * max) / w : size; };
  S.measure = measure;
  // text by baseline (base) or by optical middle (cy). align left | center | right. words are kept for the read check
  S.text = (s, o) => {
    const f = face(o), size = o.max ? S.fit(s, o.max, o.size, o) : o.size, m = measure(s, size, o); let base = o.base;
    if (base == null) { const k = measure(o.inkOf ?? s.replace(/[.,!?]/g, '') ?? s, size, o); base = o.cy + (k.a - k.d) / 2; }
    const x = o.align === 'right' ? o.x - m.w : o.align === 'center' ? o.x - m.w / 2 : o.x, top = base - ((size - (m.fa + m.fd)) / 2 + m.fa);
    const e = el('div', o.parent ?? S.into ?? host, { left: px(x), top: px(top), font: `${f.w} ${size}px/${size}px ${f.fam}`, letterSpacing: px(f.ls * size), color: o.color ?? fg, whiteSpace: 'pre', opacity: o.op ?? 1 });
    e.textContent = s; e.b = { x, y: base - m.a, w: m.w, h: m.a + m.d, base, size }; if (!o.quiet) S.words.push({ s, ...e.b }); return e;
  };
  // the word that belongs to the mark: right of it, on its middle line. in tall frames it goes under
  S.side = (s, o = {}) => { const room = W - (cx + M.w / 2 + 30 * u) - 70 * u, size = (o.size ?? 68) * u; if (W < H * 1.3 && S.fit(s, room, size) < 54 * u) { const e = S.text(s, { ...o, x: cx, align: 'center', base: cy + M.h / 2 + size * 1.15, size, max: W * 0.8, color: o.color ?? S.P.fg }); e.under = true; return e; } return S.text(s, { x: cx + M.w / 2 + 30 * u, cy, max: room, color: o.color ?? S.P.fg, ...o, size }); };
  // give the mark a clean place to sit on a busy ground, in this film's own shape
  S.seat = (col = g, k = 1.75, shape = F.hand.shape) => { const s = Math.max(M.w, M.h) * k, hw = shape === 'round' ? s : Math.max(s, M.w + 40 * u); S.mark.seat = col; const rad = { round: s, square: 0, soft: s * 0.24, pill: s, slab: 6 * u }[shape] ?? 0; return S.box(cx - hw / 2, cy - s / 2, hw, s, col, rad); };
  S.markAs = (mode) => { S.mark.mode = mode; }; S.markOn = (c) => { S.mark.seat = c; };
  S.nearMark = (x, y, pad = 0) => Math.abs(x - cx) < M.w / 2 + pad && Math.abs(y - cy) < M.h / 2 + pad;
  S.bigMark = (w, col, x = cx, y = cy, parent) => { const c = mkCanvas(w, w / M.aspect); const k = c.getContext('2d'); k.imageSmoothingEnabled = !B.mark.pixel; k.imageSmoothingQuality = 'high'; k.drawImage(M.tint(col), 0, 0, c.width, c.height); Object.assign(c.style, { position: 'absolute', left: px(x - w / 2), top: px(y - w / M.aspect / 2) }); (parent ?? S.into ?? host).appendChild(c); return c; };
  // pictures and things from the brand's world
  S.things = WORLD.filter((w) => w.kind !== 'scene'); S.views = WORLD.filter((w) => w.kind === 'scene');
  S.thing = (name) => (name ? WORLD.find((w) => w.name === name) : null) ?? S.things[S.things.length ? shot.pick % S.things.length : 0];
  S.place = (w, width, cxp, cyp, o = {}) => { const c = treat(w.img, width, o.mode ?? w.print ?? r.pick(F.hand.prints), o.inks ?? S.inks(), { u, ...o }); Object.assign(c.style, { left: px(cxp - width / 2), top: px(cyp - c.hpx / 2), transform: o.turn ? `rotate(${o.turn}deg)` : '' }); (o.parent ?? S.into ?? host).appendChild(c); return c; };
  // a field of characters on a grid the mark sits inside. cell(col,row,k,x,y) returns null or [char, colour, block colour?]
  S.chars = (size, cell, o = {}) => {
    const cw = size * 0.9, rh = size * 1.24, x = S.canvas(1), cols = Math.ceil(W / cw) + 1, rows = Math.ceil(H / rh) + 1, X0 = cx - Math.ceil(cols / 2) * cw, Y0 = cy - Math.ceil(rows / 2) * rh, f = FONT.mono, pad = o.pad ?? size * 0.7;
    S.step((k) => { x.clearRect(0, 0, W, H); x.font = `${o.w ?? f.w} ${size}px ${f.fam}`; x.textAlign = 'center';
      for (let q = 0; q <= rows; q++) for (let c = 0; c <= cols; c++) { const X = X0 + c * cw, Y = Y0 + q * rh; if (o.clear !== false && S.nearMark(X + cw / 2, Y + rh / 2, pad + size * 0.5)) continue; const v = cell(c, q, k, X + cw / 2, Y + rh / 2, cols, rows); if (!v) continue; if (v[2]) { x.fillStyle = v[2]; x.fillRect(X, Y, cw + 0.5, rh + 0.5); } if (v[0] && v[0] !== ' ') { x.fillStyle = v[1]; x.fillText(v[0], X + cw / 2, Y + rh * 0.76); } } });
  };
  // ordered dither between flat inks. val(x,y in 0..1, k) picks where on the ink list a cell sits
  S.dither = (inks, val, cell = 8) => { const x = S.canvas(Math.max(2, Math.round(cell * u))), I = inks.map(C.rgb), n = I.length - 1; S.step((k) => S.each(x, (X, Y, w, h) => { const v = clamp(val(X / w, Y / h, k)) * n, j = Math.min(n - 1, Math.floor(v)); return I[v - j > BAYER[Y % 8][X % 8] ? j + 1 : j]; })); return x; };
  // a wax crayon line through points, with paper showing through it
  S.crayon = (pts, w, col, ctx = S.canvas(1)) => { const q = rng(shot.seed + pts.length); ctx.fillStyle = col; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L / 1.6), nx = -(by - ay) / (L || 1), ny = (bx - ax) / (L || 1); for (let s = 0; s < n; s++) { const X = lerp(ax, bx, s / n), Y = lerp(ay, by, s / n), ww = w * (0.86 + 0.2 * noise(X / 40, Y / 40, 5)); for (let b = 0; b < w / 1.5; b++) { const o = q() - 0.5, gx = X + nx * o * ww, gy = Y + ny * o * ww; if (noise(gx / 3.1, gy / 3.1, 9) * 0.62 + noise(gx / 9, gy / 9, 4) * 0.38 < 0.5 + 0.16 * Math.abs(o) * 2 - 0.13) continue; ctx.fillRect(gx, gy, 2.2, 2.2); } } } return ctx; };
  return S;
}

// ---------- run ----------
export async function run() {
  const get = async (p) => (await fetch(p + '?' + Date.now())).json();
  const B = await get('brand.json'), F = await get('film.json');
  for (const k of ['display', 'text', 'mono']) { const f = B.fonts?.[k]; if (!f?.file) { if (f?.family) FONT[k].fam = f.family; continue; } const ff = new FontFace('hs-' + k, `url(${f.file})`, { weight: f.range ?? '100 900' }); await ff.load(); document.fonts.add(ff); FONT[k] = { fam: `"hs-${k}"`, w: f.weight ?? FONT[k].w, ls: f.tracking ?? FONT[k].ls }; }
  if (!B.fonts?.text?.file) FONT.text = { ...FONT.display, w: Math.min(500, FONT.display.w), ls: 0 };
  const M = await makeMark(B, F);
  const WORLD = await Promise.all((B.world ?? []).map(async (w) => ({ ...w, img: await loadImg(w.file) })));
  const stage = document.getElementById('stage'); Object.assign(stage.style, { width: px(F.W), height: px(F.H) });
  const shots = F.shots.map((shot, i) => {
    const host = el('div', stage, { left: 0, top: 0, width: px(F.W), height: px(F.H), overflow: 'hidden', visibility: 'hidden' }), S = studio(host, shot, F, B, M, WORLD), def = SCENES[shot.scene];
    if (!def) throw new Error(`shot ${i + 1}: no scene called "${shot.scene}"`);
    try { def.build(S, shot.opts ?? {}); } catch (e) { throw new Error(`shot ${i + 1} (${shot.scene}): ${e.message}\n${e.stack}`); }
    if (shot.mark) S.mark.mode = shot.mark; S.mark.mode ??= B.mark.keepColor ? 'own' : C.inkOn(S.mark.seat, F.palette.dark) === '#ffffff' ? 'light' : 'dark';
    return S;
  });
  const mk = el('div', stage, { left: px(F.W / 2 - M.w / 2), top: px(F.H / 2 - M.h / 2), width: px(M.w), height: px(M.h), zIndex: 50 }), faces = {};
  for (const [k, c] of Object.entries(M.modes)) { const p = c._pad ?? 0; const out = mkCanvas((M.w + 2 * p) * 2, (M.h + 2 * p) * 2), x = out.getContext('2d'); x.imageSmoothingEnabled = !B.mark.pixel || k === 'outline'; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, out.width, out.height); Object.assign(out.style, { position: 'absolute', left: px(-p), top: px(-p), width: px(M.w + 2 * p), height: px(M.h + 2 * p) }); mk.appendChild(out); faces[k] = out; }
  let last = -1;
  function render(t) {
    const f = Math.min(F.frames - 1, Math.floor(t * 30 + 1e-4)); let i = shots.length - 1; while (i > 0 && F.shots[i].from > f) i--;
    const S = shots[i], sh = F.shots[i];
    if (i !== last) { shots.forEach((s, k) => { s.host.style.visibility = k === i ? 'visible' : 'hidden'; }); last = i; }
    S.shiftX = 0; const st = Math.max(0, t - sh.from / 30); for (const fn of S.life) fn(st, f - sh.from, clamp((st * 30) / sh.len));
    for (const k in faces) faces[k].style.visibility = k === S.mark.mode ? 'visible' : 'hidden';
    mk.style.transform = `translateX(${S.shiftX.toFixed(2)}px)`;
  }
  render(0);
  Object.assign(window, { render, film: F, brand: B, markBox: { w: M.w, h: M.h }, report: () => shots.map((S, i) => ({ i: i + 1, scene: F.shots[i].scene, len: F.shots[i].len, ground: F.shots[i].hex, mode: S.mark.mode, words: S.words })), ready: true });
}
