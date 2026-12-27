// colour maths shared by the dealer (node) and the film (browser)
const c01 = (v) => Math.min(1, Math.max(0, v));
export const rgb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const hex = (a) => '#' + a.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
export const lum = (h) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export function lch(h) {
  const [r, g, b] = rgb(h).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}
function lin3(L, C, H) {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
// oklch to hex, giving up chroma until the colour fits in srgb
export function fromLch(L, C, H) { L = c01(L); for (let c = C; c >= 0; c -= 0.004) { const v = lin3(L, c, H); if (v.every((x) => x >= -0.0005 && x <= 1.0005)) return hex(v.map((x) => gam(c01(x)))); } return hex([L * 255, L * 255, L * 255]); }
export const mix = (a, b, u) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, k) => v + (B[k] - v) * c01(u))); };
export const ramp = (stops, u) => { const n = stops.length - 1; if (!n) return stops[0]; const k = Math.min(n - 1, Math.floor(c01(u) * n)); return mix(stops[k], stops[k + 1], c01(u) * n - k); };
export const shift = (h, dL = 0, kC = 1, dH = 0) => { const [L, C, H] = lch(h); return fromLch(L + dL, C * kC, (H + dH + 360) % 360); };
// a darker step that stays clean: yellow leans to orange, lime to green, so neither turns olive
export const deepen = (h, d) => { const [L, C, H] = lch(h), lean = C < 0.05 || L < 0.7 ? 0 : H > 55 && H < 105 ? -((H - 55) / 50) * 42 : H >= 105 && H < 140 ? 28 : 0; return fromLch(L - d - (lean ? 0.04 : 0), C, H + lean); };
// how far apart two colours look, 0 to about 1
export const apart = (a, b) => { const [L, C, H] = lch(a), [l, c, h] = lch(b), t = Math.PI / 180; return Math.hypot(L - l, 1.6 * (C * Math.cos(H * t) - c * Math.cos(h * t)), 1.6 * (C * Math.sin(H * t) - c * Math.sin(h * t))); };
// white where it holds up, else the brand's dark
export const inkOn = (g, dark = '#111111', light = '#ffffff') => (contrast(light, g) >= 2.6 || contrast(light, g) > contrast(dark, g) ? light : dark);
