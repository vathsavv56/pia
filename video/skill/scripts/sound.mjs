// one short dry tick per cut, made from scratch (no samples). quiet while the cuts rattle, clearer as they slow, loudest on the last.
const SR = 48000, TAU = Math.PI * 2;
const VOICE = { // tones: [hz, decay s, level], noise: [decay s, level, brightness 0..1], second: a later knock in s
  click: { tones: [[3100, 0.005, 0.5], [1500, 0.007, 0.4]], noise: [0.0022, 0.8, 0.9] }, wood: { tones: [[760, 0.026, 0.8], [1840, 0.014, 0.45], [2900, 0.007, 0.2]], noise: [0.003, 0.35, 0.5] },
  key: { tones: [[2100, 0.007, 0.4], [420, 0.016, 0.5]], noise: [0.005, 0.8, 0.7], second: 0.034 }, shutter: { tones: [[1250, 0.007, 0.25]], noise: [0.012, 0.9, 0.55], second: 0.046 },
  pop: { tones: [[520, 0.03, 1]], bend: 0.45, noise: [0.0015, 0.25, 0.4] }, glass: { tones: [[2350, 0.075, 0.5], [3920, 0.05, 0.3], [5480, 0.03, 0.16]], noise: [0.0015, 0.3, 0.9] }, relay: { tones: [[1900, 0.004, 0.5], [240, 0.02, 0.6]], noise: [0.003, 0.7, 0.8], second: 0.018 } };
export function ticks(F) {
  const n = Math.round((F.frames / 30) * SR), out = new Float64Array(n), v = VOICE[F.hand.tick] ?? VOICE.click; let sd = F.seed + 1; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; rnd();
  const hit = (t, db, pitch = 1, big = false) => {
    const L = Math.round(0.42 * SR), b = new Float64Array(L); const one = (at, g) => { let lp = 0; for (let i = 0; i + at < L; i++) { const s = i / SR; let y = 0; for (const [f, d, a] of v.tones) { const w = v.bend ? f * pitch * (s - 0.0) * (1 - v.bend * Math.min(1, s / 0.04) * 0.5) : f * pitch * s; y += a * Math.exp(-s / d) * Math.sin(TAU * w); } const z = rnd() * 2 - 1; lp += (z - lp) * v.noise[2]; y += lp * v.noise[1] * Math.exp(-s / v.noise[0]); b[i + at] += y * g * Math.min(1, i / 12); } };
    one(0, 1); if (v.second) one(Math.round(v.second * SR), 0.55);
    if (big) for (let i = 0; i < L; i++) { const s = i / SR; b[i] += 1.5 * Math.exp(-s / 0.085) * Math.sin(TAU * (46 * s + 3.4 * (1 - Math.exp(-s / 0.03)))) * Math.min(1, i / 60); }
    let pk = 0; for (const x of b) pk = Math.max(pk, Math.abs(x)); const g = 10 ** (db / 20) / pk, o = Math.round(t * SR); for (let i = 0; i < L && o + i < n; i++) out[o + i] += b[i] * g * Math.min(1, (L - i) / 400);
  };
  const S = F.shots; S.forEach((s, i) => { const end = i === S.length - 1; hit(s.from / 30, end ? -3 : s.len <= 3 ? -19 : s.len <= 5 ? -16 : s.len <= 8 ? -13.5 : -12, end ? 0.92 : 0.94 + rnd() * 0.12, end); }); hit((S.at(-1).from + 26) / 30, -21, 1.12);
  const b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { const q = Math.round(Math.max(-0.98, Math.min(0.98, out[i])) * 32767); b.writeInt16LE(q, 44 + i * 4); b.writeInt16LE(q, 46 + i * 4); } return b;
}
