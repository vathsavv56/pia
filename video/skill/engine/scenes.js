// stock scenes. each one is a different medium, built round the fixed mark. no brand lives in here:
// words, colours, shapes and things all come from brand.json and the hand dealt in film.json.
import { scene, clamp, lerp, rng, hash, noise, fbm, TAU, C } from './core.js';

const poly = (pts) => pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// one unit of this film's own shape, as svg, centred on x,y with radius r
const unit = (shape, x, y, r, fill, turn = 0, extra = '') => {
  const t = `transform="rotate(${turn} ${x} ${y})" ${extra}`;
  if (shape === 'round') return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  if (shape === 'pill') return `<rect x="${x - r * 1.35}" y="${y - r * 0.6}" width="${r * 2.7}" height="${r * 1.2}" rx="${r * 0.6}" fill="${fill}" ${t}/>`;
  if (shape === 'soft') return `<rect x="${x - r * 0.9}" y="${y - r * 0.9}" width="${r * 1.8}" height="${r * 1.8}" rx="${r * 0.42}" fill="${fill}" ${t}/>`;
  if (shape === 'slab') return `<rect x="${x - r * 1.2}" y="${y - r * 0.7}" width="${r * 2.4}" height="${r * 1.4}" fill="${fill}" ${t}/>`;
  if (shape === 'star') return `<polygon points="${poly(Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * TAU, q = k % 2 ? r * 0.62 : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }))}" fill="${fill}" ${t}/>`;
  return `<rect x="${x - r * 0.85}" y="${y - r * 0.85}" width="${r * 1.7}" height="${r * 1.7}" fill="${fill}" ${t}/>`;
};
const GLYPHS = { ramp: ' .:-=+*#%@', slash: ' .,/|\\xX%#', round: ' .:;oO0@&#', plus: ' ..--++**##', digits: ' 1724356980' };
const glyph = (S, v) => { const g = GLYPHS[S.hand.glyphs] ?? GLYPHS.ramp; return g[Math.min(9, Math.max(0, Math.floor(v * 10)))]; };
const name = (S) => S.B.name;
const letters = (S) => S.B.name.replace(/\s+/g, '') || 'x';
const alphaCol = (h, a) => { const [r, g, b] = C.rgb(h); return `rgba(${r},${g},${b},${a.toFixed(2)})`; };

// ================= characters =================
scene('glyph-fade', { fam: 'glyph', read: 2, busy: 1, print: 'type' }, (S) => {
  const up = S.r() < 0.5, fg = S.fg, sweep = S.r.range(-0.3, 0.3);
  S.chars(34 * S.u, (c, r, k, x, y) => { let v = y / S.H + sweep * (x / S.W - 0.5); if (up) v = 1 - v; v = clamp(v + (hash(c, r) - 0.5) * 0.2 + 0.05 * Math.sin(c / 5 + k * 0.6)); return [glyph(S, v), alphaCol(fg, 0.25 + 0.7 * v)]; });
});
scene('glyph-mark', { fam: 'glyph', read: 2, busy: 2, grounds: ['light', 'dark'] }, (S) => {
  const w = Math.min(S.W * 0.62, S.H * 0.92 * S.M.aspect), h = w / S.M.aspect, st = S.r.shuffle(S.P.colours).slice(0, 4), L = letters(S), dir = S.r() < 0.5;
  S.chars(26 * S.u, (c, r, k, x, y) => { const fx = (x - S.cx) / w + 0.5, fy = (y - S.cy) / h + 0.5; if (S.M.at(fx, fy) < 0.5) return null; return [L[(c + r * 3 + k) % L.length], C.ramp(st, dir ? fy : fx)]; }, { w: 600 });
});
scene('glyph-wave', { fam: 'glyph', read: 3, busy: 2, grounds: ['dark', 'colour'] }, (S) => {
  const a = S.r.range(5, 9), b = S.r.range(3, 6), L = letters(S), hot = S.P.others[0], byName = S.r() < 0.5;
  S.chars(24 * S.u, (c, r, k) => { const v = 0.5 + 0.5 * Math.sin(c / a + Math.sin(r / b + k * 0.14) * 1.7 + k * 0.2); if (v < 0.22) return null; const t = v * v; return [byName ? L[(c + r) % L.length] : glyph(S, t), t > 0.86 ? (S.C.lum(S.g) < 0.05 ? hot : S.fg) : alphaCol(S.fg, 0.2 + 0.6 * t)]; });
});
scene('glyph-view', { fam: 'glyph', read: 4, busy: 2, grounds: ['dark'], needs: ['world'] }, (S) => {
  const w = S.views.length ? S.r.pick(S.views) : S.thing(), full = S.views.length > 0, cv = document.createElement('canvas'); cv.width = 240; cv.height = 135; const x = cv.getContext('2d', { willReadFrequently: true });
  const iw = w.img.naturalWidth, ih = w.img.naturalHeight, s = full ? Math.max(240 / iw, 135 / ih) : Math.min(200 / iw, 128 / ih); x.drawImage(w.img, 120 - (iw * s) / 2, 67 - (ih * s) / 2, iw * s, ih * s);
  const d = x.getImageData(0, 0, 240, 135).data, st = [C.shift(S.P.main, -0.15), S.P.main, '#ffffff'];
  S.chars(18 * S.u, (c, r, k, X, Y) => { const px = Math.min(239, Math.max(0, Math.floor((X / S.W) * 240))), py = Math.min(134, Math.max(0, Math.floor((Y / S.H) * 135))), i = (py * 240 + px) * 4, v = ((0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255) * (d[i + 3] / 255); if (v < 0.07) return null; const col = C.ramp(st, v); return hash(c >> 2, r, k) > 0.985 ? [glyph(S, v), S.g, col] : [glyph(S, 0.3 + 0.7 * v), C.ramp(st, 0.15 + v)]; }, { w: 600 });
});

// ================= dither and halftone =================
scene('dither-sweep', { fam: 'dither', read: 2, busy: 1, grounds: ['colour'], print: 'bayer' }, (S) => {
  const st = [S.g, S.g, ...S.r.shuffle(S.P.others.filter((c) => C.lum(c) > 0.03)).slice(0, S.hand.stance === 'riot' ? 3 : 1)], tilt = S.r.range(-0.5, 0.5), f = S.r.range(6, 14);
  S.dither(st, (x, y, k) => y * 1.05 + tilt * (x - 0.5) + 0.06 * Math.sin(x * f + k * 0.35) + 0.014 * k, S.r.pick([6, 10, 14])); S.seat(S.g, 1.7);
});
scene('dither-clouds', { fam: 'sky', read: 4, busy: 1, grounds: ['colour'], print: 'bayer' }, (S) => {
  const s = S.r.int(1, 999), top = C.shift(S.g, -0.14), low = C.shift(S.g, 0.05), c = 5, a = [C.rgb(top), C.rgb(S.g), C.rgb(low)], W = S.W / S.H;
  const back = S.canvas(1); const gr = back.createLinearGradient(0, 0, 0, S.H); gr.addColorStop(0, top); gr.addColorStop(0.55, S.g); gr.addColorStop(1, low); back.fillStyle = gr; back.fillRect(0, 0, S.W, S.H);
  const cell = Math.max(3, Math.round(c * S.u)), x = S.canvas(cell), BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], w0 = Math.ceil(S.W / cell) + 80, h0 = x.canvas.height, F = new Float32Array(w0 * h0);
  for (let y = 0; y < h0; y++) for (let X = 0; X < w0; X++) F[y * w0 + X] = clamp((fbm((X / h0) * 3.1, (y / h0) * 4.4, s, 5) - 0.53) * 6);
  const near = (X, y) => clamp((Math.hypot((X * cell - S.cx) / (S.M.w * 1.5), (y * cell - S.cy) / (S.M.h * 1.35)) - 0.8) * 2.2);
  S.step((k) => S.each(x, (X, y, w) => (F[y * w0 + Math.min(w0 - 1, X + Math.round(k * 1.4))] * near(X, y) > (BY[y % 4][X % 4] + 0.5) / 16 ? [255, 255, 255] : null))); S.markOn(S.g); void a; void W;
});
scene('halo-ball', { fam: 'dither', read: 3, busy: 1, grounds: ['dark', 'colour'], print: 'bayer' }, (S) => {
  // a lit sphere behind the mark, ordered dots, light moving round it
  const R = S.r.range(0.3, 0.44), col = C.lum(S.g) < 0.05 ? [C.shift(S.P.main, -0.2), S.P.main, C.shift(S.P.main, 0.2, 0.6)] : [C.shift(S.g, -0.18), C.shift(S.g, 0.08), '#ffffff'], cell = Math.max(3, Math.round(S.r.pick([5, 7, 9]) * S.u)), x = S.canvas(cell), I = col.map(C.rgb), a0 = S.r.range(0, TAU), BY = (X, Y) => ((X % 2) * 2 + (Y % 2) * 3) % 4 / 4 + (((X >> 1) % 2) * 2 + ((Y >> 1) % 2) * 3) % 4 / 16 + 0.03;
  S.step((k) => S.each(x, (X, Y, w, h) => { const dx = (X - w / 2) / h / R, dy = (Y - h / 2) / h / R, q = dx * dx + dy * dy; if (q > 1) return null; const z = Math.sqrt(1 - q), a = a0 + k * 0.06, l = clamp(0.1 + 0.95 * (dx * Math.cos(a) * 0.75 + dy * Math.sin(a) * 0.75 + z * 0.45)) * 2, j = Math.min(1, Math.floor(l)); return I[l - j > BY(X, Y) ? j + 1 : j]; })); S.markOn(col[1]);
  S.seat(col[0], 1.5, 'round');
});
scene('dots-burst', { fam: 'halftone', read: 2, busy: 2, grounds: ['colour', 'light'], print: 'halftone' }, (S) => {
  const x = S.canvas(1), p = S.r.range(38, 62) * S.u, col = S.r.pick(S.P.others), inv = S.r() < 0.5, tw = S.r.range(0, 0.5), R = Math.hypot(S.W, S.H) / 2;
  S.step((k) => { x.clearRect(0, 0, S.W, S.H); x.fillStyle = col; for (let a = -R; a < R; a += p) for (let b = -R; b < R; b += p) { const X = S.cx + a * Math.cos(tw) - b * Math.sin(tw), Y = S.cy + a * Math.sin(tw) + b * Math.cos(tw), d = Math.hypot(a, b) / R; if (d < 0.17 && !inv) continue; let q = inv ? clamp(1.15 - d * 1.5) : clamp(d * 1.25 - 0.12); q *= 0.9 + 0.1 * Math.sin(d * 14 - k * 0.7); if (q < 0.05) continue; x.beginPath(); x.arc(X, Y, p * 0.66 * q, 0, TAU); x.fill(); } });
  if (inv) S.markOn(col); if (inv) S.seat(col, 1.9);
});
scene('dots-mark', { fam: 'halftone', read: 2, busy: 1, print: 'halftone' }, (S) => {
  // the mark at three times the frame, as dots, cut by every edge
  const x = S.canvas(1), p = S.r.range(20, 30) * S.u, col = C.lum(S.g) < 0.05 || C.lum(S.g) > 0.6 ? (C.apart(S.P.main, S.g) > 0.2 ? S.P.main : S.r.pick(S.P.colours)) : S.P.deep, w = S.W * S.r.range(1.15, 1.5), h = w / S.M.aspect, ox = S.r.range(-0.12, 0.12) * S.W, oy = S.r.range(-0.15, 0.15) * S.H; x.fillStyle = col;
  for (let Y = p / 2, j = 0; Y < S.H; Y += p, j++) for (let X = (j % 2) * p * 0.5; X < S.W; X += p) { const v = S.M.at((X - S.cx - ox) / w + 0.5, (Y - S.cy - oy) / h + 0.5), q = v > 0.5 ? 0.46 + 0.14 * noise(X / 200, Y / 200, 3) : 0.1; x.beginPath(); x.arc(X, Y, p * q, 0, TAU); x.fill(); } S.seat(S.g, 1.6);
});

// ================= grown and drawn by hand =================
scene('crayon', { fam: 'hand', read: 2, busy: 1, grounds: ['light'], print: 'hand' }, (S) => {
  const { u, cx, cy, W, H, r } = S, cols = r.shuffle(S.P.colours), ring = [], a0 = r.range(0, TAU), rr = Math.max(S.M.w, S.M.h) * 0.95, n = 90, kind = r.pick(['ring', 'box', 'rays']);
  const x = S.canvas(1);
  if (kind === 'ring') { for (let k = 0; k <= n * 2.15; k++) { const a = a0 + (k / n) * TAU, q = rr * (1.05 + 0.08 * Math.sin(k / 21) + 0.05 * (k / n)); ring.push([cx + q * 1.1 * Math.cos(a), cy + q * Math.sin(a)]); } S.crayon(ring, 11 * u, cols[0], x); }
  else if (kind === 'box') { for (let t = 0; t < 2; t++) { const j = () => r.range(-10, 10) * u, q = rr * 1.05; S.crayon([[cx - q + j(), cy - q + j()], [cx + q + j(), cy - q + j()], [cx + q + j(), cy + q + j()], [cx - q + j(), cy + q + j()], [cx - q + j(), cy - q - 14 * u]], 11 * u, cols[0], x); } }
  else for (let k = 0; k < 14; k++) { const a = a0 + (k / 14) * TAU, b = r.range(-0.05, 0.05); S.crayon([[cx + rr * 1.15 * Math.cos(a), cy + rr * 1.15 * Math.sin(a)], [cx + rr * r.range(1.9, 2.3) * Math.cos(a + b), cy + rr * r.range(1.9, 2.3) * Math.sin(a + b)]], 14 * u, cols[0], x); }
  const shapes = { spiral: (X, Y, R) => Array.from({ length: 150 }, (_, k) => { const a = k / 8.5, q = R * (0.06 + k / 160); return [X + q * Math.cos(a), Y + q * Math.sin(a)]; }), flower: (X, Y, R) => Array.from({ length: 121 }, (_, k) => { const a = (k / 120) * TAU, q = R * (0.66 + 0.34 * Math.cos(5 * a)); return [X + q * Math.cos(a), Y + q * Math.sin(a)]; }), zig: (X, Y, R) => Array.from({ length: 12 }, (_, k) => [X - R + (k / 11) * 2 * R, Y + (k % 2 ? -1 : 1) * R * 0.45]), star: (X, Y, R) => Array.from({ length: 11 }, (_, k) => { const a = -TAU / 4 + (k / 10) * TAU, q = k % 2 ? R * 0.45 : R; return [X + q * Math.cos(a), Y + q * Math.sin(a)]; }), loops: (X, Y, R) => Array.from({ length: 130 }, (_, k) => [X - R * 1.1 + (k / 130) * 2.2 * R + R * 0.28 * Math.sin(k / 5), Y + R * 0.42 * Math.cos(k / 5)]) };
  const ks = r.shuffle(Object.keys(shapes)), spots = r.shuffle([[0.08, 0.14], [0.92, 0.88], [0.9, 0.12], [0.09, 0.88]]).slice(0, 2);
  spots.forEach(([a, b], k) => S.crayon(shapes[ks[k]](W * a, H * b, r.range(230, 300) * u), 30 * u, cols[(k + 1) % cols.length], x));
});
scene('flowers', { fam: 'grown', read: 2, busy: 1, print: 'flat', dials: { hand: 1, play: 1 } }, (S) => {
  const { r, W, H, u } = S, n = r.pick([8, 11, 14]), pet = C.lum(S.g) > 0.6 ? S.r.pick(S.P.colours) : '#ffffff', eye = C.lum(S.g) > 0.6 ? S.P.dark : S.P.others.find((c) => C.lum(c) > 0.15 && c !== '#ffffff') ?? S.P.main, notch = r() < 0.5, slim = r.range(0.2, 0.34);
  const flower = (x, y, R, turn) => { let s = ''; for (let k = 0; k < n; k++) { const l = R * (0.9 + 0.12 * hash(k, Math.round(x), 2)), w = R * slim; s += `<path transform="rotate(${turn + (k * 360) / n} ${x} ${y})" d="M${x} ${y} C${x + w} ${y - l * 0.35},${x + w} ${y - l * 0.95},${x + (notch ? w * 0.4 : 0)} ${y - l} ${notch ? `L${x} ${y - l * 0.93} L${x - w * 0.4} ${y - l}` : ''} C${x - w} ${y - l * 0.95},${x - w} ${y - l * 0.35},${x} ${y}Z" fill="${pet}" stroke="${S.g}" stroke-width="${3 * u}"/>`; } return s + `<circle cx="${x}" cy="${y}" r="${R * 0.24}" fill="${eye}"/>`; };
  const L = S.layer(); S.into = L; const N = r.int(6, 8), a0 = r.range(0, 360); let s = '';
  for (let k = 0; k < N; k++) { const a = ((a0 + (k * 360) / N + r.range(-9, 9)) * Math.PI) / 180; s += flower(S.cx + W * 0.43 * Math.cos(a), S.cy + H * 0.47 * Math.sin(a), r.range(150, 260) * u, r.range(0, 60)); } S.svg(s); S.into = null; L.style.transformOrigin = 'center'; S.on((t) => { L.style.transform = `rotate(${8 * t}deg)`; });
});
scene('cut-paper', { fam: 'hand', read: 2, busy: 2, print: 'hand', dials: { hand: 1, play: 1 } }, (S) => {
  // scissor shapes in flat paper: one soft weed, round fingers on a stem, turned and scaled round the edge
  const { r, W, H, u } = S, cols = r.shuffle(S.P.others), n = r.int(3, 5), lean = r.range(0.35, 0.8), weed = (x, y, R, t, f) => { let d = `M0 ${R} Q${R * 0.12} 0 0 ${-R}`; for (let k = 0; k < n; k++) { const y0 = R * (0.75 - (1.45 * k) / n), l = R * (0.78 - 0.32 * Math.abs(k / (n - 1) - 0.4)) * r.range(0.85, 1.1); d += ` M0 ${y0} Q${l * 0.6} ${y0},${l} ${y0 - l * lean} M0 ${y0} Q${-l * 0.6} ${y0},${-l} ${y0 - l * lean}`; } return `<path d="${d}" transform="translate(${x} ${y}) rotate(${t})" fill="none" stroke="${f}" stroke-width="${(R * 1.05) / n}" stroke-linecap="round"/>`; };
  let s = ''; r.shuffle([[0.08, 0.2], [0.12, 0.86], [0.32, 0], [0.36, 1.02], [0.66, -0.01], [0.68, 1], [0.91, 0.2], [0.89, 0.84]]).forEach(([a, b], k) => { s += weed(W * a, H * b, r.range(170, 235) * u, r.range(0, 360), cols[k % Math.min(3, cols.length)]); }); S.svg(s);
});
scene('landscape', { fam: 'sky', read: 5, busy: 1, print: 'flat' }, (S) => {
  // the mark stands on something: a hill, a dune, a sea, peaks. sun or moon behind it
  const { r, W, H, u, cx, cy } = S, kind = r.pick(['hill', 'sea', 'peaks', 'dunes']), cell = S.hand.prints.includes('pixel') ? Math.round(26 * u) : 2, sky = C.lum(S.g) < 0.05 ? [S.g, C.mix(S.g, S.P.main, 0.45)] : [S.g, C.shift(S.g, C.lch(S.g)[0] > 0.8 ? -0.06 : 0.16, 0.7)];
  const sun = r.pick(S.P.others.filter((c) => C.apart(c, S.g) > 0.22).concat('#ffffff')), landBase = r.pick(S.P.others.filter((c) => c !== sun && C.lum(c) < 0.8 && C.apart(c, S.g) > 0.2).concat(S.P.deep)), sR = r.range(0.24, 0.34) * H, bands = r.int(5, 8), foot = cy + S.M.h / 2, sd = r.int(1, 99), I = Array.from({ length: bands }, (_, k) => C.rgb(C.mix(sky[0], sky[1], k / (bands - 1)))), sunC = C.rgb(sun), L1 = C.rgb(landBase), L2 = C.rgb(C.deepen(landBase, 0.1)), L3 = C.rgb(C.shift(landBase, 0.1));
  const line = { hill: (x) => foot + ((x - cx) ** 2 / (W * W)) * H * 1.7, sea: () => foot, dunes: (x) => foot + Math.abs(x - cx) * 0.12 + 40 * u * Math.sin((x - cx) / (190 * u)) * Math.min(1, Math.abs(x - cx) / (300 * u)), peaks: (x) => { const d = Math.abs(x - cx); return foot + Math.max(0, d - S.M.w * 0.42) * 0.72 - 260 * u * clamp((d - 420 * u) / (500 * u)) * (1.2 + Math.sin(x / (120 * u))) * 0.9; } }[kind];
  S.each(S.canvas(cell), (X, Y) => { const x = (X + 0.5) * cell, y = (Y + 0.5) * cell, l = line(x); if (y > l) { if (kind === 'sea') { const d = (y - l) / (H - l), w = Math.sin(x / (60 * u) + 9 * Math.sin(y / (17 * u)) + sd) > 1.15 - 0.55 * (1 - d) - (Math.abs(x - cx) < sR * (1 + d) ? 0.75 : 0); return w ? (Math.abs(x - cx) < sR * (1 + d) ? sunC : L3) : L1; } return y > l + 120 * u + 30 * u * Math.sin(x / (140 * u) + sd) ? L2 : L1; } if (Math.hypot(x - cx, y - (foot - sR * 0.35)) < sR) return sunC; return I[Math.min(bands - 1, Math.floor((y / foot) * bands))]; });
  S.markOn(sun);
});

// ================= hard geometry =================
scene('rays', { fam: 'geo', read: 2, busy: 2, print: 'flat' }, (S) => {
  const n = S.r.pick([12, 16, 24, 36]), R = Math.hypot(S.W, S.H), col = S.r.pick(S.P.others.filter((c) => C.apart(c, S.g) < 0.45).concat(S.P.deep)), L = S.layer(), bend = S.r() < 0.35 ? S.r.range(0.3, 0.7) : 0; S.into = L; let s = '';
  for (let k = 0; k < n; k++) { const a = (k / n) * TAU, b = a + TAU / n / 2; const p = (q, an) => [S.cx + q * Math.cos(an), S.cy + q * Math.sin(an)]; const A = [], Z = []; for (let j = 0; j <= 14; j++) { const q = (R * j) / 14, tw = bend * (j / 14) * 2; A.push(p(q, a + tw)); Z.unshift(p(q, b + tw)); } s += `<polygon points="${poly([...A, ...Z])}" fill="${col}"/>`; } S.svg(s); S.into = null; const dir = S.r.sign() * 26; S.on((t) => { L.style.transform = `rotate(${dir * t}deg)`; }); S.seat(S.g, 1.9);
});
scene('rings', { fam: 'geo', read: 2, busy: 2 }, (S) => {
  const col = S.r.pick(S.P.others), x = S.canvas(1), shp = S.hand.shape, w = S.r.range(34, 60) * S.u, R = Math.hypot(S.W, S.H) / 2 + w * 2, wob = shp === 'star' ? 0.05 : 0; x.lineWidth = w * 0.5; x.strokeStyle = col;
  S.on((t) => { x.clearRect(0, 0, S.W, S.H); for (let q = Math.max(S.M.w, S.M.h) * 0.95 + ((t * 170 * S.u) % w); q < R; q += w) { x.beginPath(); if (shp === 'round' || shp === 'star') for (let k = 0; k <= 120; k++) { const a = (k / 120) * TAU, e = q * (1 + wob * Math.sin(a * 9)); x.lineTo(S.cx + e * Math.cos(a), S.cy + e * Math.sin(a)); } else x.roundRect(S.cx - q, S.cy - q, q * 2, q * 2, shp === 'square' || shp === 'slab' ? 0 : q * 0.45); x.stroke(); } });
});
scene('warp', { fam: 'geo', read: 2, busy: 3, dials: { loud: 1 } }, (S) => {
  // a checker or stripe field pulled toward the mark
  const a = C.rgb(S.g), b = C.rgb(S.r.pick(S.P.others)), n = S.r.range(9, 14), stripe = S.r() < 0.5, x = S.canvas(2), pull = S.r.range(0.5, 0.9) * S.r.sign();
  S.step((k) => S.each(x, (X, Y, w, h) => { const dx = (X - w / 2) / h, dy = (Y - h / 2) / h, d = Math.hypot(dx, dy), q = 1 + pull * Math.exp(-d * d * 5), u = dx * q * n + (stripe ? Math.sin(dy * 7 + k * 0.3) * 0.7 : k * 0.08), v = dy * q * n; return (stripe ? Math.floor(u * 1.4) & 1 : (Math.floor(u + 99) + Math.floor(v + 99)) & 1) ? b : a; })); S.seat(S.g, 2);
});
scene('quilt', { fam: 'geo', read: 3, busy: 3, print: 'flat' }, (S) => {
  // tiles of quarter turns, one flat ink each. the mark owns one tile
  const T = Math.max(S.M.w, S.M.h) * 1.85, cols = S.r.shuffle(S.P.all.filter((c) => C.apart(c, S.g) > 0.1)).slice(0, 4).concat(S.g), nx = Math.ceil(S.W / T / 2) + 1, ny = Math.ceil(S.H / T / 2) + 1, shp = S.r.pick(['q', 'h', 'd', 'mix']); let s = '';
  for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) { const x = S.cx + (i - 0.5) * T, y = S.cy + (j - 0.5) * T; if (!i && !j) { s += `<rect x="${x}" y="${y}" width="${T + 1}" height="${T + 1}" fill="${S.g}"/>`; continue; } const A = S.r.pick(cols), Z = S.r.pick(cols.filter((c) => c !== A)), k = S.r.int(0, 3) * 90, m = shp === 'mix' ? S.r.pick(['q', 'h', 'd', 'c']) : shp; s += `<g transform="rotate(${k} ${x + T / 2} ${y + T / 2})"><rect x="${x - 0.5}" y="${y - 0.5}" width="${T + 1}" height="${T + 1}" fill="${A}"/>` + (m === 'q' ? `<path d="M${x} ${y} h${T} a${T} ${T} 0 0 1 ${-T} ${T}Z" fill="${Z}"/>` : m === 'h' ? `<path d="M${x} ${y} a${T / 2} ${T / 2} 0 0 0 ${T} 0Z" fill="${Z}"/>` : m === 'd' ? `<path d="M${x} ${y} L${x + T} ${y} L${x} ${y + T}Z" fill="${Z}"/>` : `<circle cx="${x + T / 2}" cy="${y + T / 2}" r="${T * 0.32}" fill="${Z}"/>`) + '</g>'; } S.svg(s);
});
scene('contours', { fam: 'line', read: 3, busy: 1, print: 'lines' }, (S) => {
  // a map of somewhere, the mark on its summit
  const sd = S.r.int(1, 99), g = S.canvas(1), n = 12 * S.u, cols = Math.ceil(S.W / n) + 1, rows = Math.ceil(S.H / n) + 1, F = (x, y) => { const d = Math.hypot(x - S.cx, y - S.cy) / S.H; return 1.15 * Math.exp(-d * d * 3.2) + 0.95 * fbm(x / (430 * S.u), y / (430 * S.u), sd, 3); }, V = []; for (let j = 0; j <= rows; j++) { V.push([]); for (let i = 0; i <= cols; i++) V[j].push(F(i * n, j * n)); }
  const col = C.lum(S.g) < 0.05 ? S.P.main : S.fg; for (let l = 0.25, q = 0; l < 2; l += 0.075, q++) { g.beginPath(); g.strokeStyle = alphaCol(col, q % 4 ? 0.55 : 1); g.lineWidth = (q % 4 ? 1.6 : 3.4) * S.u; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = V[j][i], b = V[j][i + 1], c = V[j + 1][i + 1], d = V[j + 1][i], P = []; if (a > l !== b > l) P.push([i + (l - a) / (b - a), j]); if (b > l !== c > l) P.push([i + 1, j + (l - b) / (c - b)]); if (d > l !== c > l) P.push([i + (l - d) / (c - d), j + 1]); if (a > l !== d > l) P.push([i, j + (l - a) / (d - a)]); for (let z = 0; z + 1 < P.length; z += 2) { g.moveTo(P[z][0] * n, P[z][1] * n); g.lineTo(P[z + 1][0] * n, P[z + 1][1] * n); } } g.stroke(); } S.seat(S.g, 1.7, 'round');
});
scene('fan', { fam: 'line', read: 3, busy: 2, print: 'lines' }, (S) => {
  // one outline turned many times about the mark
  const n = S.r.int(26, 48), L = S.layer(), rx = S.r.range(0.3, 0.48) * S.W, ry = S.r.range(0.12, 0.3) * S.H, col = C.lum(S.g) < 0.05 ? S.r.pick(S.P.colours) : S.fg, sq = S.hand.shape === 'square' || S.hand.shape === 'slab'; S.into = L; let s = ''; for (let k = 0; k < n; k++) { const t = `transform="rotate(${(k * 180) / n} ${S.cx} ${S.cy})" fill="none" stroke="${col}" stroke-width="${1.8 * S.u}"`; s += sq ? `<rect x="${S.cx - rx}" y="${S.cy - ry}" width="${rx * 2}" height="${ry * 2}" ${t}/>` : `<ellipse cx="${S.cx}" cy="${S.cy}" rx="${rx}" ry="${ry}" ${t}/>`; } S.svg(s); S.into = null; S.on((t) => { L.style.transform = `rotate(${12 * t}deg)`; }); S.seat(S.g, 1.55, 'round');
});
scene('scatter', { fam: 'geo', read: 2, busy: 1, print: 'flat' }, (S) => {
  // this film's shape, sized by how far it sits from the mark, a few in the odd colour
  const { r, W, H, u } = S, cols = r.shuffle(S.P.others), N = 9, M = Math.round((N * H) / W), T = W / N, L = S.layer(); S.into = L; let s = ''; for (let j = -1; j <= M; j++) for (let i = -1; i <= N; i++) { const x = (i + 0.5 + (j % 2) * 0.5) * T, y = (j + 0.5) * (H / M), d = Math.hypot(x - S.cx, y - S.cy) / (W / 2); if (d < 0.2) continue; const long = S.hand.shape === 'pill' || S.hand.shape === 'slab'; s += unit(S.hand.shape, x, y, T * clamp(d * (long ? 0.36 : 0.52), 0.05, long ? 0.36 : 0.5), hash(i, j, 5) > 0.82 ? cols[1 % cols.length] : cols[0], long ? 0 : 45 * ((i + j) & 1)); } S.svg(s); S.into = null; S.go(L, r.sign() * 60, 0); void u;
});

// ================= type =================
scene('name', { fam: 'word', read: 3, busy: 0, words: 1 }, (S) => { S.side(name(S)); });
scene('url', { fam: 'word', read: 5, busy: 0, needs: ['url'], words: 1 }, (S) => {
  const night = C.lum(S.g) < 0.05, hi = night ? C.mix(S.g, S.P.main, 0.7) : C.shift(S.g, 0.1), lo = night ? S.g : C.shift(S.g, -0.1), x = S.canvas(1), g = x.createLinearGradient(0, 0, 0, S.H), t = S.r() < 0.5; g.addColorStop(0, t ? lo : hi); g.addColorStop(0.5, S.g); g.addColorStop(1, t ? hi : lo); x.fillStyle = g; x.fillRect(0, 0, S.W, S.H); S.side(S.B.url);
});
scene('word', { fam: 'word', read: 4, busy: 1, needs: ['words'], words: 1 }, (S, o) => {
  // one job, one thing from their world, cut by the frame. the thing named in brand.json words[].thing if there is one
  const w = o.word ?? S.B.words[S.shot.pick % S.B.words.length], s = typeof w === 'string' ? w : w.word, t = (typeof w === 'object' && w.thing) || o.thing; const under = S.H > S.W;
  if (!S.things.length) { S.svg([0, 1, 2].map((k) => unit(S.hand.shape, S.W * (under ? 0.5 : 0.17), S.H * (under ? 0.17 : 0.5), (430 - k * 130) * S.u, [S.P.deep, S.P.lift, S.g][k], 12)).join('')); S.side(s); return; }
  S.side(s);
  const th = S.thing(t), tall = S.H > S.W, ar = th.img.naturalWidth / th.img.naturalHeight, wd = tall ? Math.min(S.W * 0.8, S.H * 0.36 * ar) : Math.min(S.W * 0.44, S.H * 0.98 * ar), c = S.place(th, wd, tall ? S.W * 0.42 : S.W * 0.2, tall ? S.H * 0.22 : S.H * S.r.range(0.44, 0.58), { turn: S.r.range(-9, 9) }); const b = c.style.transform; S.go(c, S.r.sign() * 46, S.r.range(-30, 30), b);
});
scene('giant', { fam: 'type', read: 2, busy: 2 }, (S) => {
  const sz = S.H * S.r.range(0.34, 0.46), n = name(S), one = S.measure(n + '  ', sz, { ls: -0.03 }).w, s = Array(Math.ceil(S.W / one) + 3).fill(n).join('  '), mk = (base, sg) => { const L = S.layer(); S.into = L; S.text(s, { x: -one * 1.3, base, size: sz, ls: -0.03, quiet: 1, color: S.fg }); S.into = null; S.go(L, sg * 420, 0); }, d = S.r.sign(), cap = S.measure('H', sz).a;
  mk(cap * 0.72, d); mk(S.H + cap * 0.18, -d);
});
scene('wall', { fam: 'type', read: 3, busy: 3, dials: { loud: 1 } }, (S) => {
  // the name set solid, row on row, the mark in the gap
  const rows = S.r.pick([5, 7, 9]), rh = S.H / rows, sz = rh * 0.98, n = name(S), one = S.measure(n + ' ', sz, { ls: -0.03 }).w, hot = S.r.pick(S.P.others), odd = S.r.int(0, rows - 1); for (let j = 0; j < rows; j++) { const L = S.layer(); S.into = L; const e = S.text(Array(Math.ceil(S.W / one) + 4).fill(n).join(' '), { x: -one * (1 + ((j * 0.37) % 1)), base: rh * (j + 0.5) + S.measure('H', sz).a / 2, size: sz, ls: -0.03, quiet: 1, color: j === odd ? hot : S.fg }); void e; S.into = null; S.go(L, (j % 2 ? 1 : -1) * 90, 0); } S.seat(S.g, 1.85);
});
scene('lines', { fam: 'type', read: 9, busy: 1, grounds: ['colour', 'light'], needs: ['lines'], words: 2 }, (S) => {
  const n = S.B.lines.length, a = S.B.lines[S.shot.pick % n], b = S.B.lines[(S.shot.pick + 1) % n], tall = S.H > S.W, T = S.len / 30, gap = '      '; [[a, S.H * (tall ? 0.3 : 0.29), 1], [b, S.H * (tall ? 0.74 : 0.9), -1]].forEach(([s, base, d]) => { const sz = Math.max(84 * S.u, S.fit(s, S.W * 0.93, 180 * S.u, { ls: -0.04 })), w = S.measure(s, sz, { ls: -0.04 }).w, run = Math.max(220 * S.u, w - S.W * 0.86), lead = S.measure(s + gap, sz, { ls: -0.04 }).w, e = S.text([s, s, s].join(gap), { x: S.cx - w / 2 - lead, base, size: sz, ls: -0.04 }); S.words[S.words.length - 1] = { s, x: S.cx - w / 2, y: base - sz * 0.75, w, h: sz }; S.on((t) => { e.style.transform = `translateX(${(d * run * (0.5 - t / T)).toFixed(1)}px)`; }); });
});
scene('letters', { fam: 'type', read: 8, busy: 3, needs: ['lines'], words: 0 }, (S) => {
  // a real line broken into boxed letters, three hard states
  const LINE = S.B.lines.join(' ') + ' ', RH = Math.round(S.M.h), CW = Math.round(RH / 2), c0 = Math.ceil(S.cx / CW) + 1, r0 = Math.ceil(S.cy / RH) + 1, span = Math.ceil(S.M.w / CW / 2), r = S.r, hot = r.pick(S.P.colours), mid = C.mix(S.P.dark, S.P.light, 0.62), Ls = [0, 1, 2].map(() => S.canvas(1)), sz = RH * 0.68, w = S.measure('H', sz); let p = 0;
  const f = (x) => { x.font = `500 ${sz}px ${getFam(S)}`; x.textAlign = 'center'; }; Ls.forEach(f);
  for (let j = -r0; j <= r0; j++) for (let i = -c0; i < c0;) { let n = 1, ch = ''; const mk = j === 0 && i >= -span && i < span; if (mk) n = span - i; else if (r() < 0.16) n = r.int(2, 5); else ch = LINE[p++ % LINE.length]; if (j === 0 && i < -span) n = Math.min(n, -span - i); const x = S.cx + i * CW, y = S.cy + j * RH - RH / 2, W = n * CW, base = y + RH / 2 + w.a / 2, g = r(), g2 = r(), keep = r();
    const [a, b, c] = Ls; a.strokeStyle = alphaCol(S.fg, 0.75); a.lineWidth = 2; a.strokeRect(x, y, W, RH); a.fillStyle = S.fg; if (ch.trim()) a.fillText(ch, x + W / 2, base);
    const gr = !mk && g < 0.62; if (gr) { b.fillStyle = mid; b.fillRect(x, y, W, RH); } b.strokeStyle = S.P.dark; b.lineWidth = 2; b.strokeRect(x, y, W, RH); b.fillStyle = gr ? S.P.dark : S.fg; if (ch.trim()) b.fillText(ch, x + W / 2, base);
    if (!mk && g2 < 0.14) { c.fillStyle = g2 < 0.07 ? hot : C.mix(S.P.dark, '#ffffff', 0.24); c.fillRect(x, y + 8, W, RH - 16); } if (ch.trim() && keep < 0.38) { c.fillStyle = '#ffffff'; c.fillText(ch, x + W / 2, base); } i += n; }
  const cut = [Math.max(2, Math.round(S.len * 0.2)), Math.round(S.len * 0.55)]; S.on((t, k) => { const s = k < cut[0] ? 0 : k < cut[1] ? 1 : 2; Ls.forEach((x, q) => { x.canvas.style.visibility = q === s ? 'inherit' : 'hidden'; }); S.host.style.background = s === 2 ? S.P.dark : S.g; S.mark.mode = S.B.mark.keepColor ? 'own' : C.inkOn(s === 2 ? S.P.dark : S.g, S.P.dark) === '#ffffff' ? 'light' : 'dark'; });
});
const getFam = (S) => { const e = S.text('x', { x: -999, base: -999, size: 10, quiet: 1 }); const f = e.style.fontFamily; e.remove(); return f; };
scene('list', { fam: 'type', read: 7, busy: 1, grounds: ['colour', 'dark', 'light'], needs: ['words5'], words: 4 }, (S, o) => {
  // their words in a column; the mark is the bullet in the middle, the column steps one row
  const W = S.B.words.map((w) => (typeof w === 'string' ? w : w.word)), P = 114 * S.u, x = S.cx - S.M.w / 2, op = [1, 0.9, 0.62, 0.36, 0.18], at = Math.round(S.len * 0.45), base = Math.min(4, Math.floor(W.length / 2)), it = W.map((s) => S.text(s, { x, cy: S.cy, size: 60 * S.u, max: S.W - x - 60 * S.u, quiet: 1 })); S.words.push({ s: W.slice(base - 2, base + 2).join(' '), x: 0, y: 0, w: 0, h: 0 });
  if (S.H <= S.W) { if (S.things.length) { const t = S.thing(), ar = t.img.naturalWidth / t.img.naturalHeight; S.go(S.place(t, Math.min(S.W * 0.36, S.H * 0.86 * ar), S.W * 0.21, S.H * 0.52, { mode: 'stencil', inks: [S.P.deep, C.mix(S.P.deep, S.P.lift, 0.5), S.P.lift] }), 0, -50); } else S.svg(unit(S.hand.shape, S.W * 0.2, S.cy, 340 * S.u, S.P.deep, 10)); }
  const lay = (sh) => it.forEach((e, k) => { const q = k - sh - base, slot = q < 0 ? q : q + 1, d = Math.abs(slot); e.style.transform = `translateY(${slot * P}px)`; e.style.opacity = d > 4 ? 0 : op[d]; }); S.on((t, k) => lay(o.still || k < at ? 0 : 1));
});
scene('round-text', { fam: 'type', read: 5, busy: 1 }, (S) => {
  // a line run round the mark like the edge of a coin
  const s = (S.B.lines?.length ? S.r.pick(S.B.lines) : name(S)).replace(/[.\s]+$/, '') + '  ·  ', R = S.r.range(230, 320) * S.u, sz = 52 * S.u, need = TAU * R, one = S.measure(s, sz).w, n = Math.max(1, Math.round(need / one)), all = s.repeat(n), k = need / (one * n), L = S.layer(), f = S.text('x', { x: -999, base: -999, size: 10, quiet: 1 }), w = f.style.fontWeight; S.into = L; S.svg(`<defs><path id="c${S.shot.seed}" d="M${S.cx} ${S.cy - R} a${R} ${R} 0 1 1 -0.01 0"/></defs><text font-family='${f.style.fontFamily.replace(/'/g, '')}' font-weight="${w}" font-size="${sz * Math.min(1.15, k)}" fill="${S.fg}" textLength="${need * 0.995}"><textPath href="#c${S.shot.seed}">${esc(all)}</textPath></text>`); S.into = null; const d = S.r.sign() * 40; S.on((t) => { L.style.transform = `rotate(${d * t}deg)`; });
});
scene('tagline', { fam: 'word', read: 10, busy: 0, grounds: ['dark', 'light', 'colour'], needs: ['tagline'], words: 2 }, (S) => {
  const q = S.M.h / 4, c = alphaCol(S.fg, 0.07), x = S.canvas(1); x.fillStyle = c; for (let X = S.cx % q; X < S.W; X += q) x.fillRect(Math.round(X), 0, 1, S.H); for (let Y = S.cy % q; Y < S.H; Y += q) x.fillRect(0, Math.round(Y), S.W, 1); const n = S.side(name(S), { size: 112 }), y0 = n.under ? n.b.base + 20 * S.u : S.cy + S.M.h / 2 + 20 * S.u; [].concat(S.B.tagline).forEach((s, k) => S.text(s, { x: n.under ? S.cx : S.cx - S.M.w / 2, align: n.under ? 'center' : 'left', base: y0 + (90 + k * 60) * S.u, size: 46 * S.u, max: n.under ? S.W * 0.84 : S.W / 2 }));
});
scene('initials', { fam: 'type', read: 2, busy: 1 }, (S) => {
  // two letters of the name, one each side, taller than the frame
  const L = [...letters(S)], a = L[0], b = L[Math.min(L.length - 1, 1 + S.r.int(0, 2))], tall = S.H > S.W, sz = tall ? S.H * 0.55 : S.H * 1.25, col = S.r() < 0.5 ? [S.P.deep, S.P.deep] : [S.r.pick(S.P.others), S.P.deep], cap = S.measure('H', sz).a, off = S.r.range(-0.06, 0.06) * S.H; const A = S.text(a, { x: tall ? S.W * 0.5 : S.W * 0.2, align: 'center', base: tall ? S.H * 0.3 : S.cy + cap / 2 + off, size: sz, quiet: 1, color: col[0] }), Z = S.text(b, { x: tall ? S.W * 0.5 : S.W * 0.8, align: 'center', base: tall ? S.H * 1.02 : S.cy + cap / 2 - off, size: sz, quiet: 1, color: col[1] }); if (A.b.x + A.b.w > S.cx - S.M.w * 0.7) A.style.color = S.P.deep; if (Z.b.x < S.cx + S.M.w * 0.7) Z.style.color = S.P.deep; S.go(A, 0, -120); S.go(Z, 0, 120);
});
scene('icon', { fam: 'object', read: 2, busy: 1 }, (S) => {
  // an app icon on its construction lines
  const s = Math.max(S.M.w, S.M.h) * 2.25, x = S.cx - s / 2, y = S.cy - s / 2, ln = alphaCol(S.fg, 0.28), w = `fill="none" stroke="${ln}" stroke-width="${1.5 * S.u}"`, col = C.apart(S.P.main, S.g) > 0.12 ? S.P.main : S.r.pick(S.P.others.filter((c) => C.lch(c)[1] > 0.04).concat(S.P.dark)); let l = ''; [0, 0.5, 1].forEach((k) => { l += `<path d="M${x + s * k} 0V${S.H}M0 ${y + s * k}H${S.W}" ${w}/>`; }); l += `<path d="M${S.cx - S.W} ${S.cy - S.W}L${S.cx + S.W} ${S.cy + S.W}M${S.cx - S.W} ${S.cy + S.W}L${S.cx + S.W} ${S.cy - S.W}" ${w}/><circle cx="${S.cx}" cy="${S.cy}" r="${s * 0.5}" ${w}/><circle cx="${S.cx}" cy="${S.cy}" r="${s * 0.707}" ${w}/><circle cx="${S.cx}" cy="${S.cy}" r="${s * 1.3}" ${w}/>`; S.svg(l); S.box(x, y, s, s, col, s * 0.225); S.markOn(col);
});
scene('keys', { fam: 'object', read: 3, busy: 1 }, (S) => {
  // keycaps: the name is typed, the mark is the last key
  const L = [...letters(S)].slice(-7), K = Math.max(S.M.w, S.M.h) * 1.62, gp = K * 0.1, paper = C.lum(S.g) > 0.6 ? S.P.dark : '#ffffff', under = C.mix(paper, S.g, 0.45), cap = (x, y, ch, bg, tx) => { S.box(x, y + K * 0.07, K, K, C.shift(bg, -0.16), K * 0.2); S.box(x, y, K, K, bg, K * 0.2); if (ch) S.text(ch, { x: x + K / 2, align: 'center', cy: y + K / 2, size: K * 0.44, color: tx, quiet: 1, inkOf: 'x' }); }; void under;
  const y = S.cy - K / 2, x0 = S.cx - K / 2, hot = S.r.pick(S.P.colours.filter((c) => C.apart(c, S.g) > 0.12 && C.apart(c, paper) > 0.12).concat(S.P.main)); L.forEach((c, k) => cap(x0 - (L.length - k) * (K + gp), y, c, paper, C.inkOn(paper, S.P.dark))); cap(x0, y, '', hot); S.markOn(hot); [1, 2, 3, 4, 5].forEach((k) => cap(x0 + k * (K + gp), y, '', C.mix(S.g, paper, 0.22))); [-1, 1].forEach((j) => { for (let k = -8; k < 8; k++) cap(x0 + (k + 0.5 * j) * (K + gp), y + j * (K + gp), '', C.mix(S.g, paper, 0.12)); });
});
scene('record', { fam: 'object', read: 3, busy: 1, grounds: ['colour', 'light'] }, (S) => {
  const R = S.H * 0.62, lab = S.r.pick(S.P.others.filter((c) => C.lum(c) > 0.04).concat(S.P.main)), lr = Math.max(S.M.w, S.M.h) * 1.12, L = S.layer(); let s = `<circle cx="${S.cx}" cy="${S.cy}" r="${R}" fill="${S.P.dark}"/>`; for (let q = lr * 1.25; q < R * 0.97; q += 9 * S.u) s += `<circle cx="${S.cx}" cy="${S.cy}" r="${q}" fill="none" stroke="${C.mix(S.P.dark, '#ffffff', hash(q, 1) > 0.8 ? 0.26 : 0.12)}" stroke-width="${1.4 * S.u}"/>`; S.svg(s); S.into = L; S.svg([20, 200].map((a) => `<path d="M${S.cx} ${S.cy} L${S.cx + R * Math.cos((a * TAU) / 360)} ${S.cy + R * Math.sin((a * TAU) / 360)} A${R} ${R} 0 0 1 ${S.cx + R * Math.cos(((a + 24) * TAU) / 360)} ${S.cy + R * Math.sin(((a + 24) * TAU) / 360)}Z" fill="#fff" opacity="0.13"/>`).join('')); S.into = null; S.on((t) => { L.style.transform = `rotate(${-20 * t}deg)`; }); S.svg(`<circle cx="${S.cx}" cy="${S.cy}" r="${lr}" fill="${lab}"/>`); S.markOn(lab);
});
scene('dial', { fam: 'object', read: 3, busy: 1 }, (S) => {
  // a clock face seen close: the mark is the hub
  const R = S.H * S.r.range(0.42, 0.6), face = C.lum(S.g) > 0.6 ? S.P.main : '#ffffff', ink = C.inkOn(face, S.P.dark), hot = S.r.pick(S.P.others.filter((c) => C.apart(c, face) > 0.25).concat(S.P.dark)); let s = `<circle cx="${S.cx}" cy="${S.cy}" r="${R}" fill="${face}"/>`; for (let k = 0; k < 60; k++) { const a = (k / 60) * TAU, b = k % 5 === 0; s += `<path d="M${S.cx + R * 0.93 * Math.cos(a)} ${S.cy + R * 0.93 * Math.sin(a)}L${S.cx + R * (b ? 0.8 : 0.88) * Math.cos(a)} ${S.cy + R * (b ? 0.8 : 0.88) * Math.sin(a)}" stroke="${ink}" stroke-width="${(b ? 12 : 4) * S.u}"/>`; } S.svg(s); const h0 = S.r.range(0, 360), hand = (l, w, c, a, sp) => { const L = S.layer(); S.into = L; S.svg(`<rect x="${S.cx - w / 2}" y="${S.cy - l}" width="${w}" height="${l}" rx="${w / 2}" fill="${c}"/>`); S.into = null; S.on((t, k) => { L.style.transform = `rotate(${a + sp * k}deg)`; }); }; hand(R * 0.55, 22 * S.u, ink, h0, 0.5); hand(R * 0.78, 14 * S.u, hot, h0 + 130, 6); S.svg(`<circle cx="${S.cx}" cy="${S.cy}" r="${Math.max(S.M.w, S.M.h) * 0.86}" fill="${hot}"/>`); S.markOn(hot);
});
scene('stamp', { fam: 'object', read: 3, busy: 1 }, (S) => {
  const w = 560 * S.u, h = 700 * S.u, x = S.cx - w / 2, y = S.cy - h / 2, t = 28 * S.u, paper = C.lum(S.g) > 0.75 ? S.P.main : S.P.light, inn = S.r.pick(S.P.others.filter((c) => C.apart(c, paper) > 0.25).concat(S.P.main)), n = Math.round(w / (t * 1.6)), m = Math.round(h / (t * 1.6)); let s = ''; const one = (dx, dy, a) => { let q = `<g transform="translate(${dx} ${dy}) rotate(${a} ${S.cx} ${S.cy})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${paper}"/>`; for (let k = 0; k <= n; k++) q += [y, y + h].map((Y) => `<circle cx="${x + (k * w) / n}" cy="${Y}" r="${t / 2}" fill="${S.g}"/>`).join(''); for (let k = 0; k <= m; k++) q += [x, x + w].map((X) => `<circle cx="${X}" cy="${y + (k * h) / m}" r="${t / 2}" fill="${S.g}"/>`).join(''); return q + `<rect x="${x + 44 * S.u}" y="${y + 44 * S.u}" width="${w - 88 * S.u}" height="${h - 88 * S.u}" fill="${inn}"/></g>`; }; [-2, -1, 1, 2].forEach((k) => { s += one(k * (w + 60 * S.u), 0, 0) + unit(S.hand.shape, S.cx + k * (w + 60 * S.u), S.cy, 170 * S.u, C.shift(inn, 0.1), 45 * k); }); s += one(0, 0, 0); S.svg(s); const sun = C.shift(inn, 0.1); S.svg(`<circle cx="${S.cx}" cy="${S.cy}" r="${190 * S.u}" fill="${sun}"/>`); const tx = C.inkOn(inn, S.P.dark); S.text(name(S), { x: x + 70 * S.u, base: y + h - 72 * S.u, size: 44 * S.u, max: w * 0.7, color: tx }); S.markOn(sun);
});
scene('polaroid', { fam: 'object', read: 4, busy: 1, needs: ['world'] }, (S) => {
  const w = 620 * S.u, h = 740 * S.u, v = S.views.length ? S.r.pick(S.views) : null, x = S.cx - w / 2, y = S.cy - w / 2 - 4 * S.u, L = S.layer({ transform: `rotate(${S.r.range(-5, 5)}deg)` }), pw = w - 72 * S.u, back = C.lum(S.g) > 0.6 ? S.P.main : S.P.lift; S.into = L; S.box(x, y - 36 * S.u, w, h, '#ffffff', 6 * S.u); const f = S.box(x + 36 * S.u, y, pw, pw, back, 0, { overflow: 'hidden' }); if (v) { const ar = v.img.naturalWidth / v.img.naturalHeight, ww = Math.max(pw, pw * ar); S.place(v, ww, pw / 2, pw / 2, { parent: f }); } else S.place(S.thing(), pw * 1.1, pw * 0.5, pw * 0.98, { parent: f }); S.into = null; const wd = S.B.words?.[0] ? S.B.words[S.shot.pick % S.B.words.length] : name(S); L.appendChild(S.text(typeof wd === 'string' ? wd : wd.word, { x: S.cx, align: 'center', cy: y + pw + 36 * S.u, size: 44 * S.u, color: S.P.dark, max: pw })); S.seat(v ? S.P.dark : back, 1.6);
});
scene('ticket', { fam: 'object', read: 5, busy: 1, needs: ['words'] }, (S) => {
  const w = 1240 * S.u * Math.min(1, S.W / S.H), h = 460 * S.u, stub = S.M.w * 1.9, x = S.cx - stub / 2 - 0, y = S.cy - h / 2, col = C.lum(S.g) > 0.7 ? S.P.main : S.P.light, tx = C.inkOn(col, S.P.dark), d = 46 * S.u, X1 = Math.min(S.W + 60 * S.u, x + w); S.box(x, y, X1 - x, h, col, 26 * S.u); S.svg([[x + stub, y], [x + stub, y + h]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="${d / 2}" fill="${S.g}"/>`).join('') + `<path d="M${x + stub} ${y + d}V${y + h - d}" stroke="${S.g}" stroke-width="${5 * S.u}" stroke-dasharray="${14 * S.u} ${12 * S.u}"/>`); S.box(x - 40 * S.u - stub * 2.2, y, stub * 2.2, h, C.mix(S.g, col, 0.25), 26 * S.u); const tl = x + stub + 60 * S.u; S.text(name(S), { x: tl, base: y + 190 * S.u, size: 132 * S.u, max: Math.min(X1, S.W) - tl - 50 * S.u, color: tx }); const ws = S.B.words.map((q) => (typeof q === 'string' ? q : q.word)); S.text(ws[S.shot.pick % ws.length], { x: tl, base: y + 380 * S.u, size: 50 * S.u, color: tx, max: Math.min(X1, S.W) - tl - 50 * S.u }); S.markOn(col);
});
scene('pin', { fam: 'object', read: 4, busy: 1 }, (S) => {
  // a street plan, the mark is the place
  const r = S.r, ln = C.lum(S.g) > 0.6 ? C.shift(S.g, -0.08) : C.shift(S.g, 0.1), pk = C.mix(S.g, r.pick(S.P.others), 0.35), a = r.range(-30, 30), col = C.apart(S.P.main, S.g) > 0.2 ? S.P.main : S.P.light; let s = `<g transform="rotate(${a} ${S.cx} ${S.cy})">`; const D = Math.hypot(S.W, S.H); for (let p = -D / 2, k = 0; p < D / 2; p += r.range(90, 210) * S.u, k++) s += `<rect x="${S.cx + p}" y="${S.cy - D / 2}" width="${(k % 3 ? 14 : 40) * S.u}" height="${D}" fill="${ln}"/>`; for (let p = -D / 2, k = 0; p < D / 2; p += r.range(90, 230) * S.u, k++) s += `<rect y="${S.cy + p}" x="${S.cx - D / 2}" height="${(k % 4 ? 14 : 40) * S.u}" width="${D}" fill="${ln}"/>`; s += `<rect x="${S.cx + 300 * S.u}" y="${S.cy - 420 * S.u}" width="${420 * S.u}" height="${300 * S.u}" rx="${20 * S.u}" fill="${pk}"/><path d="M${S.cx - D / 2} ${S.cy + 330 * S.u} q${D / 4} ${-160 * S.u} ${D / 2} 0 t${D / 2} 0" stroke="${pk}" stroke-width="${90 * S.u}" fill="none"/></g>`; const R = Math.max(S.M.w, S.M.h) * 0.98; s += `<path d="M${S.cx - R * 0.8} ${S.cy + R * 0.6} L${S.cx} ${S.cy + R * 1.75} L${S.cx + R * 0.8} ${S.cy + R * 0.6}Z" fill="${col}"/><circle cx="${S.cx}" cy="${S.cy}" r="${R}" fill="${col}"/>`; S.svg(s); S.markOn(col);
});
scene('finder', { fam: 'object', read: 3, busy: 1, needs: ['world'] }, (S) => {
  // a camera finder on one of their things
  const x = S.W * 0.11, y = S.H * 0.13, L = 90 * S.u, c = S.fg, w = 7 * S.u, th = S.things.length ? S.thing() : S.views[0], o = S.place(th, S.H * 0.95 * Math.min(1.3, th.img.naturalWidth / th.img.naturalHeight), S.cx + S.W * 0.02, S.cy + S.H * 0.02); S.on((t) => { o.style.transform = `translateX(${-50 * S.u * t}px)`; }); let s = ''; [[x, y, 1, 1], [S.W - x, y, -1, 1], [x, S.H - y, 1, -1], [S.W - x, S.H - y, -1, -1]].forEach(([a, b, i, j]) => { s += `<path d="M${a + i * L} ${b}H${a}V${b + j * L}" fill="none" stroke="${c}" stroke-width="${w}"/>`; }); S.svg(s); S.seat(S.g, 1.6);
});
scene('stickers', { fam: 'object', read: 3, busy: 2, needs: ['things3'], words: 1 }, (S) => {
  // their things, die cut, round the edge of the frame
  const r = S.r, spots = [[0.16, 0.2], [0.5, 0.1], [0.84, 0.2], [0.14, 0.82], [0.5, 0.92], [0.86, 0.8]], order = r.shuffle(S.things), A = S.layer(), Z = S.layer(); spots.forEach(([a, b], k) => { const t = order[k % order.length], ar = t.img.naturalWidth / t.img.naturalHeight, w = 400 * S.u * Math.min(1.35, Math.sqrt(ar)), c = S.place(t, w, S.W * a, S.H * b, { mode: S.hand.prints.includes('pixel') ? 'pixel' : 'flat', inks: [S.P.dark, r.pick(S.P.colours), C.shift(r.pick(S.P.colours), 0.2, 0.6), '#ffffff'], turn: r.range(-10, 10), parent: k % 2 ? A : Z }); const e = 9 * S.u; c.style.filter = [[e, 0], [-e, 0], [0, e], [0, -e]].map(([i, j]) => `drop-shadow(${i}px ${j}px 0 #fff)`).join(' '); }); S.go(A, 0, -90); S.go(Z, 0, 90);
});
scene('orbit', { fam: 'object', read: 5, busy: 1, grounds: ['dark', 'colour'] }, (S) => {
  // siblings going round: their things if there are any, else this film's shape in every colour
  const n = 9, rx = S.W * 0.235, ry = S.H * 0.34, col = S.P.others, th = S.things.length >= 3 ? S.things : null; S.svg([[rx, ry], [rx * 1.85, ry * 1.75]].map(([a, b]) => `<ellipse cx="${S.cx}" cy="${S.cy}" rx="${a}" ry="${b}" fill="none" stroke="${alphaCol(S.fg, 0.16)}" stroke-width="${1.6 * S.u}"/>`).join('')); const mk = (k, m, R1, R2, off, sp, sz) => { let e; if (th) { const t = th[(k + (m ? 1 : 0)) % th.length], ar = t.img.naturalWidth / t.img.naturalHeight; e = S.place(t, sz * Math.min(1.3, Math.sqrt(ar)) * 1.5, S.cx, S.cy, { mode: S.hand.prints.includes('pixel') ? 'pixel' : 'flat', cell: 9 }); } else { const d = sz * 1.6; e = S.box(S.cx - d / 2, S.cy - d / 2, d, d, 'none'); e.innerHTML = `<svg width="${d}" height="${d}" style="overflow:visible">${unit(S.hand.shape, d / 2, d / 2, d * 0.42, col[k % col.length], k * 20)}</svg>`; } S.on((t) => { const a = off + (k / m) * TAU + sp * t; e.style.transform = `translate(${(R1 * Math.cos(a)).toFixed(1)}px, ${(R2 * Math.sin(a)).toFixed(1)}px)`; }); }; for (let k = 0; k < n; k++) mk(k, n, rx, ry, 0.2, 0.5, 92 * S.u); for (let k = 0; k < 11; k++) mk(k, 11, rx * 1.85, ry * 1.75, 0.5, -0.4, 110 * S.u);
});
scene('swatches', { fam: 'object', read: 3, busy: 1, print: 'flat' }, (S) => {
  // a paint fan opened behind the mark, the brand's own colour on top
  const c = S.P.all.flatMap((h) => [h, C.shift(h, C.lch(h)[0] > 0.7 ? 0.1 : 0.14, C.lch(h)[0] > 0.7 ? 0.5 : 0.9)]).filter((h) => C.apart(h, S.g) > 0.06), n = 13, w = Math.max(S.M.w * 1.7, 200 * S.u), piv = S.cy + S.H * 0.6, len = piv - S.cy + w * 0.72, top = C.apart(S.P.main, S.g) > 0.12 ? S.P.main : S.r.pick(S.P.others); let s = ''; for (let k = n; k >= 0; k--) { const a = Math.ceil(k / 2) * (k % 2 ? 1 : -1) * 13.5; s += `<rect x="${S.cx - w / 2}" y="${piv - len}" width="${w}" height="${len + 40}" rx="${18 * S.u}" fill="${k ? c[k % c.length] : top}" stroke="${S.g}" stroke-width="${6 * S.u}" transform="rotate(${a} ${S.cx} ${piv})"/>`; } S.svg(s); S.markOn(top);
});

// ================= product surfaces, filled with their own words =================
const GREY = (S, dark) => (dark ? { bg: C.mix(S.P.dark, '#ffffff', 0.04), row: C.mix(S.P.dark, '#ffffff', 0.12), fg: '#ffffff', sub: C.mix(S.P.dark, '#ffffff', 0.58) } : { bg: '#ffffff', row: C.mix('#ffffff', S.P.dark, 0.06), fg: S.P.dark, sub: C.mix('#ffffff', S.P.dark, 0.5) });
const pairs = (S) => (S.B.list ?? []).map((q) => (typeof q === 'string' ? [q, ''] : Array.isArray(q) ? q : [q.title, q.sub ?? '']));
const backdrop = (S) => { // something of theirs beside a panel, cut by the frame
  if (S.views.length && S.r() < 0.6) { const v = S.r.pick(S.views), ar = v.img.naturalWidth / v.img.naturalHeight, w = Math.max(S.W * 1.08, S.H * 1.08 * ar), c = S.place(v, w, S.cx, S.cy); S.go(c, -50, 0); } else if (S.things.length) { const t = S.thing(), ar = t.img.naturalWidth / t.img.naturalHeight; const c = S.place(t, Math.min(S.W * 0.42, S.H * 0.85 * ar), S.W * 0.2, S.H * 0.54, { turn: S.r.range(-8, 8) }); S.go(c, 40, -40, c.style.transform); } };
const chip = (S, x, y, z, k) => { S.box(x, y, z, z, S.P.colours[k % S.P.colours.length], z * 0.26); const t = S.things.length ? S.things[k % S.things.length] : null; if (t) { const ar = t.img.naturalWidth / t.img.naturalHeight; S.place(t, z * 0.66 * Math.min(1, ar), x + z / 2, y + z / 2, { mode: 'flat', inks: ['#ffffff', '#ffffff', C.shift(S.P.colours[k % S.P.colours.length], 0.2)] }); } else S.svg(unit(S.hand.shape, x + z / 2, y + z / 2, z * 0.24, '#fff', 0)); };
scene('rows', { fam: 'surface', read: 8, busy: 1, grounds: ['dark', 'light', 'colour'], needs: ['list3'], words: 3 }, (S) => {
  // their list; the mark is the icon of the row that is lit
  const L = pairs(S), dark = C.lum(S.g) < 0.4, q = GREY(S, dark), tall = S.H > S.W, x0 = tall ? 0 : S.cx - S.M.w / 2 - 130 * S.u; if (!tall) { backdrop(S); } S.box(x0, -10, S.W - x0 + 10, S.H + 20, q.bg); const P = 216 * S.u, x = S.cx + S.M.w / 2 + 44 * S.u, row = tall ? x0 + 40 * S.u : S.cx - S.M.w / 2 - 50 * S.u; S.box(row, S.cy - 96 * S.u, S.W - row - (tall ? 40 : 150) * S.u, 192 * S.u, q.row, 30 * S.u); for (let k = -2; k <= 2; k++) { const [a, b] = L[(k + 2 + S.shot.pick) % L.length], y = S.cy + k * P; if (k) chip(S, S.cx - 54 * S.u, y - 54 * S.u, 108 * S.u, k + 2); const mx = S.W - x - (tall ? 70 : 180) * S.u; S.text(a, { x, base: b ? y - 6 * S.u : y + 14 * S.u, size: 44 * S.u, font: 'text', w: 600, color: q.fg, max: mx }); if (b) S.text(b, { x, base: y + 44 * S.u, size: 32 * S.u, font: 'text', color: q.sub, max: mx }); } S.markOn(q.row);
});
const phone = (S, dark) => { const k = Math.min(1.22 * S.u, (S.W / 2 + S.M.w / 2 - 24 * S.u) / 674), w = 740 * k, h = Math.max(1240 * k, S.H * 0.95), x = S.cx - S.M.w / 2 - 66 * k, y = S.cy - 460 * k, q = GREY(S, dark), z = Math.max(140 * k, Math.max(S.M.w, S.M.h) * 1.18); S.box(x, y, w, h, C.mix(S.P.dark, '#ffffff', 0.18), 108 * k); S.box(x + 4 * k, y + 4 * k, w - 8 * k, h - 8 * k, '#060607', 104 * k); S.box(x + 18 * k, y + 18 * k, w - 36 * k, h - 36 * k, q.bg, 90 * k); S.box(x + w / 2 - 80 * k, y + 38 * k, 160 * k, 46 * k, '#060607', 23 * k); return { k, x, y, w, h, q, z, L: x + 66 * k, R: x + w - 60 * k, tx: S.cx + z / 2 + 28 * k }; };
scene('phone-list', { fam: 'surface', read: 8, busy: 1, grounds: ['colour', 'light'], needs: ['list3'], words: 3 }, (S) => {
  backdrop(S); const p = phone(S, S.r() < 0.4), { k, q, z, tx } = p, L = pairs(S), mx = S.cx, room = p.R - tx; S.text(name(S), { x: p.L, base: S.cy - 210 * k, size: 58 * k, color: q.fg, max: p.R - p.L }); S.box(mx - z / 2, S.cy - z / 2, z, z, S.P.main, 34 * k); for (let j = 0; j < 4; j++) { const [a, b] = L[(j + S.shot.pick) % L.length], y = S.cy + j * Math.max(186 * k, z * 1.26); if (j) chip(S, mx - z / 2, y - z / 2, z, j); S.text(a, { x: tx, base: b ? y - 8 * k : y + 14 * k, size: 38 * k, font: 'text', w: 600, color: q.fg, max: room }); if (b) S.text(b, { x: tx, base: y + 38 * k, size: 28 * k, font: 'text', color: q.sub, max: room }); } S.markOn(S.P.main);
});
scene('phone-chat', { fam: 'surface', read: 9, busy: 1, grounds: ['colour', 'light', 'dark'], needs: ['chat'], words: 3 }, (S) => {
  // a short real exchange. brand.chat: [{ from: 'you' | 'us', text }]. the mark is the reply's avatar
  backdrop(S); const p = phone(S, S.r() < 0.5), { k, q, z, tx } = p, ch = S.B.chat, us = ch.findIndex((m) => m.from !== 'you'), wrap = (s, max, sz) => { const out = []; let l = ''; for (const w of s.split(' ')) { const t = l ? l + ' ' + w : w; if (S.measure(t, sz, { font: 'text' }).w > max && l) { out.push(l); l = w; } else l = t; } out.push(l); return out; }, sz = 32 * k; S.text(name(S), { x: p.x + p.w / 2, align: 'center', base: S.cy - 330 * k, size: 36 * k, font: 'text', w: 600, color: q.fg }); const blocks = ch.map((m) => { const l = wrap(m.text, m.from === 'you' ? 440 * k : p.R - tx - 56 * k, sz); return { m, l, h: l.length * 44 * k + 36 * k }; }); let y = S.cy - blocks[us].h / 2; const ys = []; ys[us] = y; for (let j = us - 1; j >= 0; j--) { y -= blocks[j].h + 44 * k; ys[j] = y; } y = ys[us] + Math.max(blocks[us].h, z) + 34 * k; for (let j = us + 1; j < blocks.length; j++) { ys[j] = y; y += blocks[j].h + 24 * k; } blocks.forEach(({ m, l, h }, j) => { const you = m.from === 'you', w = Math.max(...l.map((s) => S.measure(s, sz, { font: 'text' }).w)) + 56 * k, x = you ? p.R - w : tx, bg = you ? S.P.main : q.row, at = you || j === us ? 0 : 3 + (j - us) * 2, g = S.layer(); S.into = g; S.box(x, ys[j], w, h, bg, 32 * k); l.forEach((s, i) => S.text(s, { x: x + 28 * k, base: ys[j] + (47 + i * 44) * k, size: sz, font: 'text', color: you ? C.inkOn(bg, S.P.dark) : q.fg })); S.into = null; if (at) S.on((t, f) => { g.style.visibility = f >= at ? 'inherit' : 'hidden'; }); }); S.box(S.cx - z / 2, S.cy - z / 2, z, z, S.P.main, 34 * k); S.markOn(S.P.main);
});
scene('window', { fam: 'surface', read: 6, busy: 1, needs: ['words'], words: 1 }, (S) => {
  // an app opening, the mark is what you see while it does
  backdrop(S); const w = Math.min(1180 * S.u, S.W * 0.86), h = 800 * S.u, x = S.cx - w / 2, y = S.cy - h * 0.48, dark = S.r() < 0.6, q = GREY(S, dark); S.box(x, y, w, h, q.row, 24 * S.u); [0, 1, 2].forEach((k) => S.box(x + (28 + k * 32) * S.u, y + 24 * S.u, 17 * S.u, 17 * S.u, C.mix(q.row, q.fg, 0.28), 9 * S.u)); S.box(x + 12 * S.u, y + 66 * S.u, w - 24 * S.u, h - 78 * S.u, q.bg, 14 * S.u); const bw = 340 * S.u, by = S.cy + S.M.h / 2 + 74 * S.u; S.box(S.cx - bw / 2, by, bw, 7 * S.u, q.row, 4 * S.u); const b = S.box(S.cx - bw / 2, by, bw, 7 * S.u, C.apart(S.P.main, q.bg) > 0.2 ? S.P.main : q.fg, 4 * S.u); b.style.transformOrigin = '0 0'; S.on((t, k, p) => { b.style.transform = `scaleX(${clamp(0.18 + p * 0.8)})`; }); const wd = S.B.words[S.shot.pick % S.B.words.length]; S.text(typeof wd === 'string' ? wd : wd.word, { x: S.cx, align: 'center', base: by + 66 * S.u, size: 32 * S.u, font: 'text', color: q.sub }); S.markOn(q.bg);
});
scene('field', { fam: 'surface', read: 6, busy: 0, needs: ['lines'], words: 1 }, (S) => {
  // one line being typed into a box, the mark is the box's icon
  const s = S.B.ask ?? [...S.B.lines].sort((a, b) => a.length - b.length)[0], h = Math.max(S.M.h, S.M.w) * 1.7, x = S.cx - S.M.w / 2 - h * 0.24, bg = C.lum(S.g) > 0.75 ? S.P.dark : '#ffffff', fg = C.inkOn(bg, S.P.dark), max = S.W - S.cx - S.M.w / 2 - 170 * S.u, W = s.split(' '), two = S.fit(s, max, 62 * S.u, {}) < 44 * S.u && W.length > 2; let c = 1; if (two) while (W.slice(0, c).join(' ').length < s.length / 2) c++; const L = two ? [W.slice(0, c), W.slice(c)] : [W], sz = Math.min(...L.map((l) => S.fit(l.join(' '), max, (two ? 50 : 62) * S.u, {}))); S.box(x, S.cy - h / 2, S.W - x - 60 * S.u, h, bg, S.hand.shape === 'square' || S.hand.shape === 'slab' ? 0 : h * (S.hand.shape === 'soft' ? 0.26 : 0.5)); const E = L.map((l, k) => S.text(l.join(' '), { x: S.cx + S.M.w / 2 + 40 * S.u, cy: S.cy + (two ? (k - 0.5) * sz * 1.3 : 0), size: sz, color: fg, inkOf: 'x' })); S.on((t, k, p) => { let n = Math.max(1, Math.ceil(clamp(0.25 + p * 1.6) * W.length)); E.forEach((e, q) => { e.textContent = L[q].slice(0, n).join(' '); n = Math.max(0, n - L[q].length); }); }); S.markOn(bg);
});
scene('chips', { fam: 'surface', read: 5, busy: 2, needs: ['words5'], words: 2 }, (S) => {
  // rows of tags, the mark holds one of them
  const W = S.B.words.map((w) => (typeof w === 'string' ? w : w.word)), h = Math.max(S.M.h, S.M.w) * 1.45, g = 26 * S.u, sz = 58 * S.u, rad = S.hand.shape === 'square' || S.hand.shape === 'slab' ? 0 : S.hand.shape === 'soft' ? h * 0.26 : h / 2, tone = C.lum(S.g) > 0.6 ? C.shift(S.g, -0.07) : C.shift(S.g, 0.1), hot = S.r.pick(S.P.others), rows = Math.ceil(S.H / (h + g) / 2); let q = S.shot.pick; for (let j = -rows; j <= rows; j++) { const L = S.layer(), y = S.cy + j * (h + g) - h / 2; S.into = L; const put = (x, s, bg) => { const w = s ? S.measure(s, sz).w + 90 * S.u : Math.max(h, S.M.w + 60 * S.u); S.box(x, y, w, h, bg, rad); if (s) S.text(s, { x: x + 45 * S.u, cy: y + h / 2, size: sz, color: C.inkOn(bg, S.P.dark), quiet: j !== 0, inkOf: 'x' }); return w; }; let x = j ? S.cx - (S.r() * 400 - 100) * S.u : S.cx - Math.max(h, S.M.w + 60 * S.u) / 2, l = x - g; if (!j) x += put(x, '', hot) + g; while (x < S.W) x += put(x, W[q++ % W.length], tone) + g; while (l > 0) { const s = W[q++ % W.length], w = S.measure(s, sz).w + 90 * S.u; put(l - w, s, tone); l -= w + g; } S.into = null; if (j) S.go(L, (j % 2 ? 1 : -1) * 90, 0); } S.markOn(hot);
});
scene('month', { fam: 'surface', read: 4, busy: 1 }, (S) => {
  // a calendar page, the mark is today
  const c = Math.max(S.M.w, S.M.h) * 1.55, col = C.lum(S.g) > 0.7 ? S.P.main : '#ffffff', ln = alphaCol(S.fg, 0.25), today = S.r.int(10, 19), nx = Math.ceil(S.W / c / 2) + 1, ny = 4; let s = ''; for (let k = -nx; k <= nx; k++) s += `<path d="M${S.cx + (k - 0.5) * c} 0V${S.H}" stroke="${ln}" stroke-width="${2 * S.u}"/>`; for (let k = -ny; k <= ny; k++) s += `<path d="M0 ${S.cy + (k - 0.5) * c}H${S.W}" stroke="${ln}" stroke-width="${2 * S.u}"/>`; S.svg(s); for (let j = -ny; j <= ny; j++) for (let i = -3; i <= 3; i++) { const d = today + i + j * 7; if (!i && !j) continue; if (d < 1 || d > 31) continue; S.text(String(d), { x: S.cx + i * c, align: 'center', cy: S.cy + j * c, size: 60 * S.u, quiet: 1, op: d < today ? 0.45 : 1, inkOf: '0' }); } S.box(S.cx - c / 2, S.cy - c / 2, c, c, col, S.hand.shape === 'round' || S.hand.shape === 'pill' ? c / 2 : 0); S.markOn(col);
});

// ================= their pictures =================
scene('view', { fam: 'picture', read: 5, busy: 1, needs: ['views'] }, (S) => {
  const v = S.shot.opts?.name ? S.views.find((q) => q.name === S.shot.opts.name) : S.views[S.shot.pick % S.views.length], ar = v.img.naturalWidth / v.img.naturalHeight, w = Math.max(S.W * 1.1, S.H * 1.1 * ar), c = S.place(v, w, S.cx, S.cy); S.go(c, S.r.sign() * 60, 0); if (v.seat !== false) S.seat(S.g, 1.6);
});
scene('thing', { fam: 'picture', read: 3, busy: 1, needs: ['world'] }, (S) => {
  // one of their things, enormous, the mark in front of it
  const t = S.things.length ? S.thing() : S.views[0], ar = t.img.naturalWidth / t.img.naturalHeight, w = S.H * 1.3 * Math.min(1.5, ar), c = S.place(t, w, S.W * S.r.pick([0.22, 0.78]), S.cy + S.H * S.r.range(-0.05, 0.12), { turn: S.r.range(-12, 12), cell: 9 }); S.go(c, 0, S.r.sign() * 80, c.style.transform); S.seat(S.g, 1.7);
});

// ================= endings: the mark may move only here =================
const typed = (S, from, per) => (k) => clamp(Math.floor((k - from) / per) + 1, 0, name(S).length);
const endText = (S, sz) => { const s = S.fit(name(S), S.W * 0.62, sz * S.u); const e = S.text(name(S), { x: 0, cy: S.cy, size: s }); return { e, s, w: (n) => (n ? S.measure(name(S).slice(0, n).trimEnd(), s).w : 0) }; };
scene('end-type', { fam: 'end', read: 24 }, (S) => {
  // alone, then the name types on and the mark steps left so the pair stays centred
  const { e, w } = endText(S, 86), n = name(S).length, per = Math.max(1, Math.min(2, 22 / n)), q = typed(S, 4, per), gap = 32 * S.u, left = (k) => S.cx - (S.M.w + (k ? gap + w(k) : 0)) / 2; S.on((t, k) => { const c = q(k), f = t * 30 - 4 - (c - 1) * per, a = c ? 1 - (1 - clamp(f / per)) ** 3 : 1, x = c ? lerp(left(c - 1), left(c), a) : left(0); S.shiftX = x - left(0); e.textContent = name(S).slice(0, c); e.style.left = x + S.M.w + gap + 'px'; });
});
scene('end-under', { fam: 'end', read: 24 }, (S) => {
  // the mark never moves at all: the name comes in under it a letter at a time
  const s = S.fit(name(S), S.W * 0.7, 92 * S.u), e = S.text(name(S), { x: S.cx, align: 'center', base: S.cy + S.M.h / 2 + 130 * S.u, size: s }), n = name(S).length, q = typed(S, 5, Math.min(2, 22 / n)); S.on((t, k) => { const c = q(k); e.textContent = name(S).slice(0, c); e.style.left = S.cx - S.measure(name(S).slice(0, c).trimEnd() || ' ', s).w / 2 + 'px'; });
});
scene('end-scramble', { fam: 'end', read: 28 }, (S) => {
  // the pair lands at once, the letters are wrong, then settle left to right
  const { e, w } = endText(S, 86), N = name(S), gap = 32 * S.u, full = w(N.length), x = S.cx - (S.M.w + gap + full) / 2, pool = [...new Set(N.toLowerCase().replace(/\s/g, '') + 'oenrstvx')], cells = [...N].map((c, k) => S.text(c, { x: x + S.M.w + gap + (k ? S.measure(N.slice(0, k + 1), e.b.size).w - S.measure(N[k], e.b.size).w : 0), cy: S.cy, size: e.b.size, inkOf: N, quiet: 1 })); e.style.visibility = 'hidden'; S.on((t, k) => { const on = k >= 4; S.shiftX = on ? x - (S.cx - S.M.w / 2) : 0; cells.forEach((c, i) => { c.style.visibility = on ? 'inherit' : 'hidden'; const done = k >= 7 + i * 1.6; c.textContent = done || N[i] === ' ' ? N[i] : pool[Math.floor(hash(i, k) * pool.length)]; c.style.opacity = done ? 1 : 0.5; }); });
});
scene('end-flip', { fam: 'end', read: 28 }, (S) => {
  // the finished pair on three grounds in a row, then the quiet one holds
  const { e, w } = endText(S, 86), gap = 32 * S.u, x = S.cx - (S.M.w + gap + w(name(S).length)) / 2, gs = [...S.r.shuffle(S.P.others).slice(0, 2), S.g]; e.style.left = x + S.M.w + gap + 'px'; S.on((t, k) => { const g = k < 3 ? gs[0] : k < 6 ? gs[1] : S.g, c = C.inkOn(g, S.P.dark); S.host.style.background = g; e.style.color = c; e.style.visibility = k < 3 ? 'hidden' : 'inherit'; S.shiftX = k < 3 ? 0 : x - (S.cx - S.M.w / 2); S.mark.mode = S.B.mark.keepColor ? 'own' : c === '#ffffff' ? 'light' : 'dark'; });
});
