# brand.json

```json
{
  "name": "Corner Loaf",
  "mark": { "file": "mark.svg" },
  "colors": { "main": "#b3261e", "dark": "#1a0f0e", "light": "#f6f3ee", "accents": ["#f2b705"] },
  "fonts": { "display": { "file": "fonts/x.woff2", "weight": 600, "tracking": -0.02 } },
  "url": "cornerloaf.com",
  "tagline": ["bread, seven days", "a week."],
  "lines": ["the oven is on at four.", "bring your own bag.", "sold out is a good sign."],
  "words": ["sourdough", { "word": "rye", "thing": "sack" }, "buns", "coffee", "pies"],
  "list": [["Country loaf", "Out at 7:00"], ["Rye", "Tuesdays and Fridays"], ["Buns", "Until they are gone"]],
  "chat": [{ "from": "you", "text": "Any rye left?" }, { "from": "us", "text": "Two. Want one kept back?" }],
  "world": [{ "name": "sack", "file": "art/sack.svg" }, { "name": "street", "file": "art/street.jpg", "kind": "scene" }],
  "dials": { "loud": 0.4, "play": 0.5, "clean": 0.6, "hand": 0.9 },
  "avoid": ["phone-list"], "format": "wide", "seconds": 7, "fix": {}
}
```

Only `name`, `mark.file` and `colors.main` are required. Anything left empty means the scenes that need it are simply not dealt; `FILM scenes <folder>` shows which and why.

- **mark**: svg or png. It is trimmed, then shown in white, in the dark colour or as an outline. Detail closed inside it (eyes, a counter) is cut out so it still reads in one ink; `"detail": "flat"` turns that off. `light` and `dark` take your own one-colour files. `"pixel": true` keeps hard pixel edges. `"keepColor": true` never recolours it (then pick grounds it survives on). `"scale": 1.2` makes it bigger. `"solid": true` keeps a flat background that is part of the logo.
- **colors**: `dark` and `light` are the near-black and near-white; both are worked out from `main` if missing. `accents` are used before any invented hue.
- **fonts**: `display`, `text` (interface scenes) and `mono` (character scenes). Any missing one falls back.
- **tagline**: one or two short lines. **lines**: each works alone, under about 40 characters. **words**: under about 14 characters. Tie a word to a thing so the right picture shows up beside it.
- **list**: rows for interface scenes, a title and a small second line. **chat**: two or three short messages, `from` is `you` or `us`. Leave either out if the product has no such screen.
- **ask**: the line typed into the input scene, if the shortest of `lines` is wrong for it.
- **world**: `kind: "scene"` for a full picture that fills the frame; leave it off for an object on a clear background. `print` locks one treatment (`raw` leaves a photo untouched).
- **look**: a named starting point, see `FILM looks`. Your own `fix` wins over it.
- **fix**: hold any part of the hand still: `stance` house, spark, riot, ink; `shape` round, square, soft, pill, slab, star; `rhythm` unwind, bursts, march, breath; `ending` end-type, end-under, end-scramble, end-flip; `tick` click, wood, key, shutter, pop, glass, relay; `prints` two of bayer, halftone, lines, pixel, stencil, flat; `endGround` a hex. The same names work as flags on `deal`.

`film.json` is the dealt film: shots with a scene, length, ground and seed. It is safe to edit by hand (keep `from` and `len` adding up). `"mark": "light" | "dark" | "outline" | "own"` on a shot forces the mark's look.
