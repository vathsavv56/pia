import { scene, TAU, C } from '../core.js';

// a postmark struck over the request, the mark is the seal
scene('postmark', { read: 6, busy: 1, grounds: ['light', 'dark'] }, (S) => {
  const u = S.u, fg = S.fg, R = 285 * u, L = S.layer();
  S.into = L;
  let s = `<circle cx="${S.cx}" cy="${S.cy}" r="${R}" fill="none" stroke="${fg}" stroke-width="${6 * u}"/>` +
    `<circle cx="${S.cx}" cy="${S.cy}" r="${R + 26 * u}" fill="none" stroke="${fg}" stroke-width="${3.5 * u}"/>`;
  // the wavy cancellation lines, running off the right edge
  for (let k = 0; k < 4; k++) {
    const x0 = S.cx + R + 80 * u + k * 46 * u;
    let d = `M${x0} ${S.cy - 200 * u}`;
    for (let y = S.cy - 200 * u; y < S.cy + 200 * u; y += 25 * u) d += ` q${15 * u} ${12.5 * u} 0 ${25 * u}`;
    s += `<path d="${d}" fill="none" stroke="${fg}" stroke-width="${5.5 * u}" stroke-linecap="round"/>`;
  }
  S.svg(s); S.into = null;
  L.style.transform = 'rotate(-6deg)';
  S.text('200 OK', { x: S.cx, align: 'center', base: S.cy + R + 130 * u, size: 56 * u, font: 'mono', color: fg });
});

// the enter key on a dark board, the mark is the legend on it
scene('enter-key', { read: 7, busy: 1, grounds: ['dark', 'light'] }, (S) => {
  const u = S.u, fg = S.fg, main = S.P.main;
  const w = S.M.w * 2.35, h = Math.max(S.M.h * 1.4, 170 * u), rad = 28 * u;
  const kh = 60 * u, gp = 26 * u, quiet = C.mix(S.g, fg, 0.35);
  const ys = [
    S.cy - h / 2 - gp - kh, S.cy - h / 2 - gp - kh - gp - kh,
    S.cy + h / 2 + gp, S.cy + h / 2 + gp + kh + gp,
  ];
  for (const y of ys) {
    const n = 12, span = n * (kh + gp) - gp, x0 = (S.W - span) / 2;
    let s = '';
    for (let i = 0; i < n; i++) s += `<rect x="${x0 + i * (kh + gp)}" y="${y}" width="${kh}" height="${kh}" rx="${10 * u}" fill="none" stroke="${quiet}" stroke-width="${3 * u}"/>`;
    S.svg(s);
  }
  // the wide enter key, lit in the main colour
  S.box(S.cx - w / 2, S.cy - h / 2, w, h, main, rad);
  S.markOn(main);
  S.text('enter sends it.', { x: S.cx, align: 'center', base: S.cy + h / 2 + 2 * (kh + gp) + 150 * u, size: 56 * u, font: 'mono', color: fg });
});

// a letterbox at night, the mark is the letter going in
scene('letterbox', { read: 6, busy: 1, grounds: ['dark'] }, (S) => {
  const u = S.u;
  const joint = C.mix(S.P.deep, S.P.dark, 0.5);
  let s = `<rect width="${S.W}" height="${S.H}" fill="${S.P.deep}"/>`;
  for (let y = 0, r = 0; y <= S.H; y += 84 * u, r++) {
    s += `<path d="M0 ${y}H${S.W}" stroke="${joint}" stroke-width="${2 * u}"/>`;
    const off = (r % 2) * 130 * u;
    for (let x = 60 * u + off; x < S.W; x += 260 * u) s += `<path d="M${x} ${y}V${y + 84 * u}" stroke="${joint}" stroke-width="${2 * u}"/>`;
  }
  S.svg(s);
  // the slot: a light plate, a warm opening
  const sw = 940 * u, sh = 80 * u;
  S.box(S.cx - sw / 2 - 16 * u, S.cy - sh / 2 - 16 * u, sw + 32 * u, sh + 32 * u, S.P.light, 14 * u);
  S.box(S.cx - sw / 2, S.cy - sh / 2, sw, sh, S.P.main, 8 * u);
  S.markOn(S.P.main);
  const screw = C.mix(S.P.deep, S.P.light, 0.7);
  S.svg(`<circle cx="${S.cx - sw / 2 - 60 * u}" cy="${S.cy}" r="${11 * u}" fill="${screw}"/>` +
    `<circle cx="${S.cx + sw / 2 + 60 * u}" cy="${S.cy}" r="${11 * u}" fill="${screw}"/>`);
  S.text('requests only', { x: S.cx, align: 'center', base: S.cy + sh / 2 + 130 * u, size: 44 * u, font: 'mono', color: C.mix(S.fg, S.g, 0.25) });
});

// a row of ports, one per verb, the mark is the lit one
scene('verb-lights', { read: 8, busy: 2, grounds: ['dark'] }, (S) => {
  const u = S.u, fg = S.fg;
  const blue = S.P.all.find((c) => C.apart(c, '#3b82f6') < 0.09) ?? fg;
  const green = S.P.all.find((c) => C.apart(c, '#22c55e') < 0.09) ?? fg;
  const red = S.P.all.find((c) => C.apart(c, '#ef4444') < 0.09) ?? fg;
  const verbs = [['GET', green], ['POST', blue], null, ['PATCH', fg], ['DELETE', red]];
  // panel rails
  S.svg(`<path d="M60 ${S.cy - 150 * u}H${S.W - 60 * u}" stroke="${S.P.lift}" stroke-width="${4 * u}"/>` +
    `<path d="M60 ${S.cy + 150 * u}H${S.W - 60 * u}" stroke="${S.P.lift}" stroke-width="${4 * u}"/>`);
  const gapx = 300 * u, r = 26 * u;
  for (let i = 0; i < 5; i++) {
    const x = S.cx + (i - 2) * gapx, v = verbs[i];
    if (v) {
      const [name, col] = v;
      S.svg(`<circle cx="${x}" cy="${S.cy}" r="${r}" fill="none" stroke="${C.mix(S.g, fg, 0.4)}" stroke-width="${6 * u}"/>`);
      S.text(name, { x, align: 'center', base: S.cy + 110 * u, size: 48 * u, font: 'mono', color: col });
    } else {
      // the lit port under the mark
      S.svg(`<circle cx="${x}" cy="${S.cy}" r="${92 * u}" fill="none" stroke="${S.P.main}" stroke-width="${7 * u}"/>`);
      S.markOn(S.g);
    }
  }
});
