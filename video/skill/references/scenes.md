# Writing a scene

One file in `own/`, any name ending in `.js`. It is picked up on the next `deal`, and every scene you write is always used once.

```js
import { scene, clamp, lerp, hash, noise, TAU, C } from '../core.js';

// a fried egg, the mark is the yolk
scene('egg', { read: 3, busy: 0, grounds: ['colour', 'dark'] }, (S) => {
  const n = 9, R = 330 * S.u, p = [];
  for (let k = 0; k < 90; k++) { const a = (k / 90) * TAU, q = R * (1 + 0.13 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5)); p.push(`${S.cx + q * 1.15 * Math.cos(a)},${S.cy + q * Math.sin(a)}`); }
  S.svg(`<polygon points="${p.join(' ')}" fill="#fff"/><circle cx="${S.cx}" cy="${S.cy}" r="${150 * S.u}" fill="${S.P.main}"/>`);
  S.markOn(S.P.main);               // the mark now sits on this colour, so pick its ink for it
});

// a departures board, the mark is on the lit row
scene('board', { read: 8, busy: 1, grounds: ['dark'] }, (S) => {
  const rows = S.B.list, h = 150 * S.u, x = S.cx + S.M.w / 2 + 50 * S.u;
  for (let j = -3; j <= 3; j++) {
    const y = S.cy + j * h, [a, b] = rows[(j + 3) % rows.length];
    if (!j) S.box(S.cx - 110 * S.u, y - h / 2, S.W, h, S.P.main);
    const e = S.text(a, { x, cy: y, size: 64 * S.u, max: 520 * S.u, color: j ? S.fg : C.inkOn(S.P.main, S.P.dark) });
    S.on((t, k) => { e.style.visibility = k >= j + 3 ? 'inherit' : 'hidden'; });   // one row a frame
  }
  S.markOn(S.P.main);
});
```

**meta:** `read` fewest frames it needs (30 a second); `busy` 0 empty to 3 packed; `grounds` any of `colour`, `dark`, `light` or a hex.

**Rules that keep it working:** draw from `S.r()` (seeded), never `Math.random` or the clock, or frames will disagree. Size everything with `S.u` and place it from `S.cx`, `S.cy`, so it works in every frame shape. Build around the mark; never draw your own copy of it at the centre.

## S

| | |
|---|---|
| `W H cx cy u` | frame, its centre, one design pixel (1 at 1080 tall) |
| `M.w M.h M.aspect M.at(x, y)` | the mark's size; is there ink at this 0..1 point |
| `B` | brand.json. `hand` this film's `shape`, `prints`, `glyphs`, `stance` |
| `g fg` | this shot's ground, and the ink that reads on it |
| `P` | `main dark light all colours others` (not the ground) `deep lift` (ground a step darker, lighter) |
| `r()` | seeded random; `r.range(a,b)`, `r.int(a,b)`, `r.pick(list)`, `r.shuffle(list)`, `r.sign()` |
| `svg(body)` `box(x,y,w,h,colour,radius)` `canvas(cell)` | shapes. `canvas(8)` gives hard 8 px cells |
| `text(s, { x, cy or base, size, max, align, color, font })` | `font` is `display`, `text` or `mono`; `max` shrinks to fit |
| `side(s)` | the word that sits beside the mark, on its line |
| `place(thing, width, x, y, { mode, inks, turn })` | a printed picture, by centre. `thing(name)`, `things`, `views` |
| `seat(colour, size)` `markOn(colour)` `markAs('outline')` | a clean spot under the mark; tell it what it stands on |
| `layer()` then `S.into = L` … `S.into = null` | group things so they can move together |
| `go(node, vx, vy)` | steady slide, pixels a second |
| `on((t, k, p) => …)` | every frame: seconds, whole 30 fps frames, 0..1 through the shot |
| `chars(size, (col, row, k, x, y) => [char, colour])` `dither(inks, (x, y, k) => 0..1, cell)` `crayon(points, width, colour)` | character fields, ordered dots, wax lines |

`C` has `mix(a,b,u)`, `shift(hex, light, chroma, hue)`, `inkOn(ground, dark)`, `lum`, `contrast`, `apart`. `engine/scenes.js` holds every stock scene, all written this same way; read one near what you want.

## Finding the idea

Take one thing from their world and ask where a small round-ish mark would already be in it. The cork in a bottle seen from above. The bullseye. The knot in a bow. The stamp on a crate. The drain, the doorbell, the third eye on a peacock feather. Then draw only as much as the idea needs, big enough to be cut by the frame.
