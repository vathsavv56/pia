// the dealer: turns brand.json into film.json. every film draws a different hand, and the dials lean the draw.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import * as C from '../engine/color.js'; import { SCENES, rng, clamp } from '../engine/core.js'; import '../engine/scenes.js'; import '../engine/scenes2.js';

export const FORMATS = { wide: [1920, 1080], square: [1080, 1080], tall: [1080, 1920], feed: [1080, 1350] };
const DECK = {
  stance: { house: (d) => 1.2 - d.loud * 0.8, spark: () => 1, riot: (d) => 0.2 + d.loud * 1.1 + d.play * 0.4, ink: (d) => 1.1 - d.play },
  print: { bayer: () => 1, halftone: () => 1, lines: (d) => 1.2 - d.play * 0.6, pixel: (d) => d.play * 0.9, stencil: (d) => 0.5 + d.hand * 0.7, flat: () => 0.8 },
  shape: { round: () => 1, square: (d) => 1.2 - d.play * 0.8, soft: () => 1, pill: () => 0.8, slab: (d) => 1.1 - d.play * 0.7, star: (d) => 0.2 + d.play * 0.8 },
  glyphs: { ramp: () => 1, slash: () => 0.8, round: () => 0.8, plus: () => 0.8, digits: () => 0.6 },
  rhythm: { unwind: () => 1.4, bursts: (d) => 0.5 + d.loud * 0.8, march: (d) => 1 - d.loud * 0.5, breath: () => 0.9 },
  ending: { 'end-type': () => 1.2, 'end-under': () => 0.9, 'end-scramble': () => 0.8, 'end-flip': (d) => 0.4 + d.loud * 0.6 },
  tick: { click: () => 1, wood: (d) => 0.6 + d.hand * 0.6, key: () => 0.9, shutter: () => 0.7, pop: (d) => d.play, glass: (d) => 1 - d.loud * 0.6, relay: (d) => 1 - d.hand * 0.6 },
  opener: { any: () => 1 },
};
// named starting points: a lean on the dials, some choices held, some scenes favoured
export const LOOKS = {
  seedpacket: { say: 'old print, warm, by hand', dials: { hand: 0.95, play: 0.5, loud: 0.4, clean: 0.6 }, fix: { stance: 'house', prints: ['halftone', 'stencil'], tick: 'wood' }, like: ['flowers', 'cut-paper', 'stamp', 'envelope', 'knit', 'landscape', 'crayon'], avoid: ['glyph', 'window'] },
  timetable: { say: 'exact, calm, engineered', dials: { hand: 0.05, play: 0.1, loud: 0.3, clean: 0.95 }, fix: { stance: 'ink', shape: 'square', prints: ['lines', 'flat'], tick: 'glass', rhythm: 'march' }, like: ['departures', 'dial', 'month', 'list', 'icon', 'rows', 'contours'], avoid: ['crayon', 'flowers', 'cut-paper', 'knit'] },
  flyer: { say: 'loud, late, photocopied', dials: { hand: 0.7, play: 0.8, loud: 1, clean: 0.1 }, fix: { stance: 'riot', prints: ['halftone', 'bayer'], rhythm: 'bursts' }, like: ['wall', 'warp', 'rays', 'giant', 'letters', 'eye', 'dots-burst', 'record'], avoid: [] },
  toybox: { say: 'friendly, chunky, bright', dials: { hand: 0.5, play: 1, loud: 0.8, clean: 0.5 }, fix: { stance: 'riot', prints: ['pixel', 'flat'], tick: 'pop' }, like: ['stickers', 'quilt', 'card', 'bars', 'scatter', 'orbit', 'keys', 'flowers'], avoid: ['contours'] },
  broadsheet: { say: 'big type, few colours, sure of itself', dials: { hand: 0.3, play: 0.15, loud: 0.6, clean: 0.8 }, fix: { stance: 'ink', prints: ['halftone', 'lines'], shape: 'slab', tick: 'key' }, like: ['front-page', 'giant', 'initials', 'wall', 'letters', 'round-text', 'polaroid'], avoid: ['crayon', 'stickers', 'flowers'] },
  fieldguide: { say: 'curious, drawn, scientific', dials: { hand: 0.6, play: 0.3, loud: 0.3, clean: 0.7 }, fix: { stance: 'house', prints: ['lines', 'bayer'], shape: 'round' }, like: ['contours', 'ridges', 'fan', 'pin', 'finder', 'landscape', 'halo-ball', 'thing'], avoid: ['keys', 'warp'] },
  arcade: { say: 'pixels and characters', dials: { hand: 0.2, play: 0.95, loud: 0.8, clean: 0.4 }, fix: { stance: 'riot', prints: ['pixel', 'bayer'], shape: 'square', tick: 'relay' }, like: ['glyph-mark', 'glyph-wave', 'glyph-view', 'dither-sweep', 'dither-clouds', 'tower', 'keys', 'stickers'], avoid: ['cut-paper'] },
  matchbox: { say: 'small labels, two inks, odd charm', dials: { hand: 0.8, play: 0.6, loud: 0.6, clean: 0.6 }, fix: { stance: 'spark', prints: ['stencil', 'halftone'], tick: 'wood' }, like: ['rays', 'eye', 'card', 'stamp', 'sign', 'round-text', 'record', 'envelope', 'ticket'], avoid: ['glyph', 'surface'] },
};
const wpick = (r, table, d, not) => { const e = Object.entries(table).map(([k, f]) => [k, Math.max(0.05, f(d)) * (k === not ? 0.12 : 1)]), s = e.reduce((a, b) => a + b[1], 0); let v = r() * s; for (const [k, w] of e) if ((v -= w) <= 0) return k; return e[0][0]; };

// each hue at the lightness where it is itself: yellow high, blue and violet low. keeps dealt colours out of the mud
const vivid = (h, c) => { h = ((h % 360) + 360) % 360; const K = [[0, 0.64], [35, 0.68], [60, 0.76], [90, 0.87], [115, 0.87], [140, 0.74], [165, 0.7], [200, 0.74], [240, 0.64], [265, 0.55], [295, 0.55], [330, 0.62], [360, 0.64]]; let i = 0; while (K[i + 1][0] < h) i++; const u = (h - K[i][0]) / (K[i + 1][0] - K[i][0]); return C.fromLch(K[i][1] + (K[i + 1][1] - K[i][1]) * u, c, h); };
export function palette(b, stance, r) {
  const main = b.colors.main, dark = b.colors.dark ?? C.fromLch(0.17, Math.min(0.03, C.lch(main)[1] * 0.2), C.lch(main)[2]), light = b.colors.light ?? '#f7f8f8', given = b.colors.accents ?? [], [L, Ch, Hu] = C.lch(main), grey = Ch < 0.04, base = grey ? r.range(0, 360) : Hu, all = [main, ...given];
  const add = (h) => { if (all.every((q) => C.apart(q, h) > 0.13)) all.push(h); };
  const tone = L > 0.78 ? C.shift(main, 0.06, 0.35) : C.shift(main, L > 0.5 ? -0.2 : 0.2); // a light hue taken darker turns to mud, so it goes paler instead
  if (stance === 'house') { if (!grey) { add(tone); add(C.shift(main, L < 0.7 ? 0.24 : L > 0.78 ? -0.5 : -0.34, 0.6)); } else { add('#8c9094'); } }
  if (stance === 'spark' || (stance === 'ink' && !given.length)) { if (!grey) add(tone); if (!given.length) add(vivid(base + r.pick([120, 150, 180, 210, 240]), 0.23)); }
  if (stance === 'riot') { const st = r.pick([[70, 150, 215, 290], [45, 120, 200, 300], [90, 180, 250, 320]]); st.forEach((h) => add(vivid(base + h + r.range(-8, 8), 0.23))); }
  return { main, dark, light, all: [...all, ...(all.some((q) => C.apart(q, light) < 0.08) ? [] : [light])], colours: all };
}
// scene lengths in 30 fps frames
function rhythm(kind, n, total, r) {
  const f = { unwind: (p) => 0.75 * 5.2 ** p, bursts: (p) => (p < 0.3 ? 0.8 : p < 0.42 ? 2.6 : p < 0.66 ? 1 : 1.4 + (p - 0.66) * 8), march: (p) => (p < 0.68 ? 1.3 : 1.7 + (p - 0.68) * 7), breath: (p, i) => (i % 4 === 3 ? 2.6 : 0.95) * (0.8 + p * 1.5) }[kind], w = Array.from({ length: n }, (_, i) => f(i / (n - 1), i) * r.range(0.94, 1.06)), s = w.reduce((a, b) => a + b, 0), l = w.map((v) => Math.max(3, Math.round((v / s) * total)));
  let d = total - l.reduce((a, b) => a + b, 0); for (let i = n - 1; d; i = i > n * 0.4 ? i - 1 : n - 1) { const q = Math.sign(d); if (l[i] + q >= 3) { l[i] += q; d -= q; } } return l;
}
export const has = (b, need) => ({ words: b.words?.length >= 1, words5: b.words?.length >= 5, lines: b.lines?.length >= 2, list: b.list?.length >= 1, list3: b.list?.length >= 3, chat: b.chat?.length >= 2 && b.chat.some((m) => m.from !== 'you'), url: !!b.url, tagline: !!b.tagline?.length, world: b.world?.length >= 1, things3: (b.world ?? []).filter((w) => w.kind !== 'scene').length >= 3, views: (b.world ?? []).some((w) => w.kind === 'scene') })[need] ?? false;
export async function loadOwn(dir) { const p = path.join(dir, 'own'); const files = fs.existsSync(p) ? fs.readdirSync(p).filter((f) => f.endsWith('.js')).sort() : []; if (fs.existsSync(p)) fs.writeFileSync(path.join(p, 'index.json'), JSON.stringify(files)); const before = new Set(Object.keys(SCENES)); for (const f of files) { const src = fs.readFileSync(path.join(p, f), 'utf8').replace(/from\s+['"]\.\.\/core\.js['"]/g, `from '${new URL('../engine/core.js', import.meta.url)}'`); await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64')); } return Object.keys(SCENES).filter((k) => !before.has(k)); }

const GROUND = (P, stance) => ({ colour: P.colours, dark: [P.dark], light: [P.light, ...(stance === 'ink' ? ['#ffffff'] : [])] });
export async function deal(dir, o = {}) {
  const b = JSON.parse(fs.readFileSync(path.join(dir, 'brand.json'))), lk = LOOKS[o.look ?? b.look]; if ((o.look ?? b.look) && !lk) throw new Error(`no look called ${o.look ?? b.look}. there is ${Object.keys(LOOKS).join(', ')}`); if (lk) { b.dials = { ...b.dials, ...lk.dials }; b.fix = { ...lk.fix, ...b.fix }; b.avoid = [...(b.avoid ?? []), ...lk.avoid]; } const own = await loadOwn(dir), seed = o.seed != null ? +o.seed : Math.floor(Math.random() * 1e6), r = rng(seed * 7919 + 13), d = { loud: 0.5, play: 0.5, clean: 0.5, hand: 0.5, ...b.dials };
  const histP = path.join(dir, '.hands.json'), hist = fs.existsSync(histP) ? JSON.parse(fs.readFileSync(histP)) : [], prev = o.seed != null ? {} : hist.at(-1) ?? {}, hand = {};
  for (const k of ['stance', 'shape', 'glyphs', 'rhythm', 'ending', 'tick']) hand[k] = o[k] ?? b.fix?.[k] ?? wpick(r, DECK[k], d, prev[k]);
  const p1 = wpick(r, DECK.print, d, prev.prints?.[0]); hand.prints = o.prints ? o.prints.split(',') : b.fix?.prints ?? [p1, wpick(r, Object.fromEntries(Object.entries(DECK.print).filter(([k]) => k !== p1)), d)];
  if (b.mark.pixel && !hand.prints.includes('pixel') && !hand.prints.includes('bayer')) hand.prints[1] = 'pixel';
  const [W, H] = FORMATS[o.format ?? b.format ?? 'wide'], P = palette(b, hand.stance, r), secs = +(o.seconds ?? b.seconds ?? 7), frames = Math.round(secs * 30), endLen = Math.max(36, Math.round(frames * 0.175)), n = Math.round((frames - endLen) / 7.4 - d.clean * 2), lens = rhythm(hand.rhythm, n, frames - endLen, r), G = GROUND(P, hand.stance);
  const avoid = new Set(b.avoid ?? []), ok = (s) => !avoid.has(s.name) && !avoid.has(s.fam) && (s.needs ?? []).every((q) => has(b, q)) && s.fam !== 'end';
  const pool = Object.values(SCENES).filter(ok), limit = { word: 5, glyph: 2, dither: 2, halftone: 1, sky: 2, hand: 1, grown: 1, geo: 3, line: 1, type: 4, object: 5, surface: 4, picture: 2 }, used = {}, fam = {}, shots = []; let wordN = r.int(0, 50); const last = {};
  // spots that carry the message: the name early, the address past the middle, the line near the end
  const want = {}, first = (min, from, max = 99) => { for (let i = from; i < n; i++) if (lens[i] >= min && lens[i] <= max && !want[i]) return i; for (let i = n - 1; i >= 0; i--) if (lens[i] >= min && !want[i]) return i; return -1; };
  const put = (nm, i) => { if (i >= 0 && pool.some((s) => s.name === nm)) want[i] = nm; };
  put('name', first(3, r.int(2, 4), 8)); put('tagline', first(10, Math.round(n * 0.8))); put('url', first(5, Math.round(n * 0.58), 11)); if (has(b, 'lines')) put('lines', first(9, Math.round(n * 0.86)));
  const mine = r.shuffle(own.filter((k) => ok(SCENES[k]))); mine.forEach((nm, k) => put(nm, first(SCENES[nm].read, Math.round(((k + 0.5) / mine.length) * n * 0.9))));
  const nWords = Math.min(d.clean > 0.6 ? 3 : 4, b.words?.length ?? 0); let run = Math.round(n * 0.26); if (has(b, 'words')) for (let k = 0; k < nWords; k++) { const i = first(4, run, 9); if (i >= 0 && i < n * 0.75) { want[i] = 'word'; run = i + (hand.rhythm === 'march' || r() < 0.4 ? 1 : 2); } }
  let lastG = null; const recent = [];
  for (let i = 0, from = 0; i < n; i++) {
    const len = lens[i], pv = shots.at(-1), pp = pv && SCENES[pv.scene]; let s;
    if (want[i]) s = SCENES[want[i]];
    else {
      const c = pool.filter((q) => q.name !== 'word' && q.fam !== 'own' && !used[q.name] && q.read <= len && q.fam !== pp?.fam && !Object.values(want).includes(q.name) && SCENES[want[i + 1]]?.fam !== q.fam && (fam[q.fam] ?? 0) < (limit[q.fam] ?? 9) && !(q.busy >= 2 && (pp?.busy >= 2 || (i < 5 && q.busy > (d.clean > 0.35 ? 1 : 2)))) && !(q.busy === 3 && d.clean > 0.75));
      const wt = (q) => { let w = 1; if (q.print) w *= hand.prints.includes(q.print) ? 2.2 : ['type', 'hand'].includes(q.print) ? 1 : 0.7; for (const [k, v] of Object.entries(q.dials ?? {})) w *= clamp(0.25 + v * d[k] * 1.5, 0.1, 2); w *= [1 + d.clean * 0.4, 1, 1.2 - d.clean * 0.7, 1.1 - d.clean][q.busy]; w *= 1 / (1 + (fam[q.fam] ?? 0) * 0.6); if (q.read >= 8 && len >= 8) w *= 2.2; if (q.read < 5 && len > 9) w *= 0.2; if ((q.needs ?? []).some((z) => ['world', 'views', 'things3'].includes(z))) w *= 1.8; if (lk?.like.includes(q.name)) w *= 5; return Math.max(0.02, w); };
      const l = c.length ? c : pool.filter((q) => !['word', ...Object.values(want)].includes(q.name) && q.read <= len && q.name !== pv?.scene && q.fam !== pp?.fam); s = SCENES[wpick(r, Object.fromEntries(l.map((q) => [q.name, () => wt(q)])), d)];
    }
    used[s.name] = 1; fam[s.fam] = (fam[s.fam] ?? 0) + 1;
    // a ground that can be told apart from the last one, and is not worn out
    const opts = s.grounds.flatMap((k) => (G[k] ?? [k]).map((h) => ({ h, w: (k === 'colour' ? (h === P.main ? 2.4 : 1) * (hand.stance === 'ink' ? 0.5 : 1) : k === 'dark' ? (hand.stance === 'ink' ? 1.5 : 1.1) : hand.stance === 'ink' ? 1.5 : 1) * (lastG && C.apart(h, lastG) < 0.14 ? 0.001 : 1) * 0.45 ** recent.slice(-4).filter((q) => q === h).length }))), tot = opts.reduce((a, q) => a + q.w, 0); let v = r() * tot, g = opts[0].h; for (const q of opts) if ((v -= q.w) <= 0) { g = q.h; break; }
    const sh = { scene: s.name, from, len, hex: g, seed: r.int(1, 99999), pick: s.name === 'word' ? wordN++ : r.int(0, 50) }; shots.push(sh); recent.push(g); lastG = g; from += len; last[s.fam] = i;
  }
  const from = frames - endLen, eg = [P.dark, P.light, P.main].filter((h) => C.apart(h, lastG) > 0.14); shots.push({ scene: hand.ending, from, len: endLen, hex: b.fix?.endGround ?? (eg.includes(P.dark) && r() < 0.55 ? P.dark : r.pick(eg)), seed: r.int(1, 99999), pick: 0 });
  const F = { seed, ...(lk ? { look: o.look ?? b.look } : {}), W, H, frames, hand, palette: P, shots }; fs.writeFileSync(path.join(dir, 'film.json'), JSON.stringify(F, null, 1)); hist.push({ seed, ...hand }); fs.writeFileSync(histP, JSON.stringify(hist.slice(-20))); return F;
}
export async function swap(dir, i, to, o = {}) {
  await loadOwn(dir); const p = path.join(dir, 'film.json'), F = JSON.parse(fs.readFileSync(p)), b = JSON.parse(fs.readFileSync(path.join(dir, 'brand.json'))), r = rng(Math.floor(Math.random() * 1e9)), sh = F.shots[i - 1]; if (!sh) throw new Error(`there is no shot ${i}`);
  if (to && !SCENES[to]) throw new Error(`no scene called ${to}`); const end = i === F.shots.length;
  if (to !== sh.scene || !to) { const there = new Set(F.shots.map((s) => s.scene)), near = [F.shots[i - 2], F.shots[i]].map((s) => s && SCENES[s.scene].fam); const c = Object.values(SCENES).filter((s) => (s.fam === 'end') === end && !there.has(s.name) && s.read <= sh.len && !near.includes(s.fam) && (s.needs ?? []).every((q) => has(b, q)) && !(b.avoid ?? []).some((a) => a === s.name || a === s.fam)); sh.scene = to ?? r.pick(c).name; }
  sh.seed = r.int(1, 99999); sh.pick = r.int(0, 50); delete sh.opts; const s = SCENES[sh.scene], G = GROUND(F.palette, F.hand.stance), nb = [F.shots[i - 2]?.hex, F.shots[i]?.hex].filter(Boolean), gs = s.grounds?.flatMap((k) => G[k] ?? [k]) ?? [sh.hex], good = gs.filter((g) => nb.every((q) => C.apart(q, g) > 0.14)); if (o.ground) sh.hex = F.palette[o.ground] ?? o.ground; else if (!good.includes(sh.hex)) sh.hex = r.pick(good.length ? good : gs); fs.writeFileSync(p, JSON.stringify(F, null, 1)); return sh;
}
