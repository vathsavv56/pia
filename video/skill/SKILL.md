---
name: launch-video
description: Makes a short launch video (about 7 seconds) for any product or brand, where the logo sits dead centre and never moves while the whole world hard-cuts around it, one dry tick per cut, ending on the name. Use it whenever someone wants a launch video, product teaser, logo film, brand video, logo reveal, intro or outro, a video for X, Instagram or a landing page hero, or says things like "make a video where my logo stays still and everything changes", "the fast cut logo video", "a hype video for my product", "animate my logo", or shares a clip of that style and wants one for their own brand. It interviews them about their brand and taste first, deals a different film every time, and renders an mp4 with sound. Not for captions, talking heads, screen recordings or long explainers.
---

# launch video

One mark, dead centre, one size, never moving. Around it, twenty-odd worlds, each cut in hard: a sky, a record, a street map, a wall of type, their own app, a thing off their own shelf. Every cut has one small dry sound. At the end the noise stops, and the name arrives.

It works because of one contrast. The eye locks onto the only thing that holds still, so the mark is sacred, and everything else is allowed to be bold.

**Who does what.** The scripts draw, time, score, check and render. You are the director. Three things only you can do, and they decide whether this is good: find out who this brand really is, bring in things that could only be theirs, and look hard at the result and be honest about it.

**What bad looks like,** so you can steer away from it early: a pile of nice patterns with a logo on top. It cuts well, it renders fine, and it could belong to anyone. If you skip steps 2 and 4 that is exactly what you will get.

`FILM` below means `node <this skill's folder>/scripts/film.mjs`. Run it with no arguments to see every command.

## Which file to read when

| file | read it |
|---|---|
| `references/taste.md` | before step 3, and again with the sheet open. The most important one |
| `references/interview.md` | before you ask them anything |
| `references/worlds.md` | when you are looking for things and scene ideas |
| `references/brand.md` | when you fill in brand.json |
| `references/art.md` | before drawing or preparing a picture |
| `references/scenes.md` | before writing a scene of your own |

---

## 1. Set up

Needs Node 20+, Google Chrome and ffmpeg. First time only, inside this skill's `scripts` folder: `npm i --no-audit --no-fund`.

```
FILM new <folder>      in the person's own project, not inside the skill
```

You get `brand.json`, and empty `art/`, `own/`, `fonts/` and `out/`.

## 2. Learn the brand, then ask once

**Look first.** Read their site, repo, app or brand folder if there is one. Collect the name exactly as they write it, the logo file, the colours actually in use, the typeface, real lines of copy, product screens. Note what they do *not* say about themselves; it is often the interesting part.

**Then ask once,** in one message, with your best guesses filled in so they can answer "yes, but". `references/interview.md` has the questions.

You need three kinds of answer:

- **Facts.** Name, mark, main colour, address, the line under the name, two to five sentences they really say, five to nine short words for what it does.
- **World.** Eight or more physical things, places or textures their customers touch or see. Not benefits, not abstractions. A bakery has a peel and a flour sack. A payroll tool has a payslip, a Friday, a wall clock.
- **Taste.** What they love and hate the look of, and where they sit on four lines: loud or quiet, playful or serious, busy or clean, by hand or by machine.

If they say "you decide", decide, and say what you assumed. Never invent customers, numbers, awards or quotes. Sample content inside their own interface is fine if you tell them it is sample.

**Finish this sentence before going on,** and keep it in front of you: *"This film feels like ___, not like ___."* Things, not adjectives.

## 3. Fill in brand.json

Every field is explained in `references/brand.md`. The choices that change the film most:

- **`mark`.** A one-colour SVG with a clear background is ideal. It must read at about 120 px. If their logo is a long wordmark, ask for the symbol, or use its first letter and say so.
- **`colors.main`.** The one people would name if you asked. Add `accents` only if they are real.
- **Type.** Their own font file, or one that sounds like them: `FILM font <folder> display "Family" 600`. Choose it for this brand. If it is the face you always pick, pick again.
- **`words`.** Short, concrete, tied to a thing: `{ "word": "rye", "thing": "sack" }` puts the sack beside the word.
- **`dials`.** Their four taste answers as numbers. Commit: 0.8 says something, 0.55 does not.
- **`look`** (optional). A named starting point. `FILM looks` lists them:

| look | feels like |
|---|---|
| `seedpacket` | old print, warm, by hand |
| `timetable` | exact, calm, engineered |
| `flyer` | loud, late, photocopied |
| `toybox` | friendly, chunky, bright |
| `broadsheet` | big type, few colours, sure of itself |
| `fieldguide` | curious, drawn, scientific |
| `arcade` | pixels and characters |
| `matchbox` | small labels, two inks, odd charm |

A look leans the dice, it does not fix the film. Their own `fix` and colours always win over it.

## 4. Make their world

This step separates a film from a template. Spend most of your effort here.

**Five to eight things,** as pictures in `art/`, listed in `world`. Their own photos and product shots first. Otherwise draw simple SVGs of real objects, in greys, with a second level of detail; the engine prints them in the brand's inks. Write ten ideas, cross out the first three, keep the ones with different outlines. Look at every one as an image before you use it.

**Three to six scenes of your own** in `own/`, each about something only this product has. The question that finds them: ***what job does the mark have here?***

- the yolk of the egg, the stone in the ring, the lamp in the lighthouse
- the lit window, the empty chair, the last bun on the shelf
- today on the calendar, the punched hole in the ticket, the seal on the letter

`references/scenes.md` has the short API and two complete examples; most scenes are ten to twenty lines. Aim for one that is funny or strange, one that is about how the product works, and one that is a place. They are always used, once each.

## 5. Deal

```
FILM options <folder> 3                            three different deals, a sheet for each
FILM options <folder> 3 --looks flyer,matchbox,toybox
FILM pick <folder> 2                               keep one
FILM deal <folder>                                 or just deal one
FILM deal <folder> --seed 4821                     bring one back
```

Every deal draws a new hand: **colours** (only theirs, theirs plus one spark, a riot, mostly ink), two **prints** (ordered dots, halftone, engraved lines, pixels, stencil, flat), a **shape** that runs through it, a **rhythm** (slows down, comes in bursts, marches, breathes), an **ending**, a **tick**, and which scenes appear in what order.

If they want to choose, show two or three sheets that are honestly different, name each by what it feels like, and say which you would pick and why. If they asked you to just make it, pick yourself and move on.

## 6. Direct it

Open the sheet and actually look. Run the squint tests at the end of `references/taste.md`. Then fix it one shot at a time; do not keep dealing in the hope of a perfect one.

```
FILM swap <folder> 7                  another scene for shot 7, everything else stays
FILM swap <folder> 7 lighthouse       a particular one
FILM swap <folder> 7 --ground dark    another ground: main, dark, light or a hex
FILM frame <folder> 7                 shot 7 at full size
FILM check <folder>                   is the mark legible, do cuts land, can words be read
```

Things worth checking by eye every time:

1. **Shots 1 to 5.** Clean, strange, one idea each, the name in there. Alone, does the first frame make you curious?
2. **Shots that hold longest.** Those are the ones people see. They should be yours or the product's, never a stock pattern.
3. **Every pair of neighbours.** Different medium, different ground, different fullness.
4. **At least eight shots that only this brand could have.** Count them.
5. **The last shot.** Quiet, legible, held for a full second.

Every `FIX` from `check` has to go. Look at each `LOOK` and decide.

You can also edit `film.json` by hand: `len` and `from` are in thirtieths of a second and must keep adding up.

## 7. Render and hand over

```
FILM render <folder>                              out/film.mp4, 60 fps, with sound
FILM render <folder> --as tall --out out/tall.mp4   same film for Reels and Stories (also square, feed)
FILM render <folder> --music song.mp3 --from 42 --level -14
FILM gif <folder>                                 for a README or an email
FILM play <folder>                                watch it with sound, step through frames
```

Check a reshaped film before you send it (`FILM sheet <folder> --as tall`, `FILM check <folder> --as tall`): wide scenes can lose their sides. Only use music they have the right to use.

Look at full-size stills of the first shot, the last, and four in between. Then tell them, briefly: where the file is, what it feels like and why you chose it, what you made up, and what you have not checked. You can see stills but not hear the sound, so say so.

Offer something useful to post with it if they want: one plain sentence, their words, no hashtags.

---

## When they give a note

Change only what they named. Leave everything else exactly as it was; that is what `swap` is for.

| they say | they usually mean | do |
|---|---|---|
| "too much", "too busy" | one or two shots, usually early | swap those for emptier scenes. Take away, never trade one decoration for another |
| "boring", "plain" | too many type and flat shots in a row | bring in one of their things, very large, and one strange scene |
| "too fast" | they could not read something they cared about | lengthen that shot, or cut the shots around it. Use 8 to 9 seconds rather than fewer cuts |
| "looks generic", "looks like a template" | the world is thin | back to step 4. More of their things, more own scenes. New colours will not fix it |
| "doesn't feel like us" | type or colour, before anything else | change the display face, or set stance to `house` |
| "more hype", "more energy" | contrast, not speed | rhythm `bursts`, larger crops, white after colour, one full-frame pattern flash |
| "make it premium" | fewer colours, more empty | stance `ink` or `house`, clean 0.9, tick `glass`, cut the jokes |
| "I like shot 4" | keep it, and they want more like it | keep it untouched, make one cousin of it later on |
| "another one" | a different film | `options` with looks you have not used yet |

If the same note comes back twice, you fixed the symptom. Ask what they pictured, or show two versions of that one shot.

## A worked example

> "launch video for my surf forecast app, tidewell. teal logo of a wave. vibe is calm but fun"

- **Asked once,** with guesses. Learned: people check it at 5 am in a van. They say "leave at six. surf by seven." They hate stock surf photography.
- **Sentence:** "a hand-painted sign at a beach car park, not an energy drink ad."
- **World:** buoy, board, shell, a van with a roof rack, a tide table, a life ring, a lighthouse.
- **Own scenes:** the mark in the middle of a life ring; the mark as the lamp in the lighthouse with the beam going round; the tide curve with the mark sitting on high water.
- **Dealt three.** One was too neon, one was all type. Kept the one with rough pixels and engraved lines.
- **Directed it:** the longest shot was a stock pattern, so it became the tide curve. Two boards in a row, so one became the van beside "parking".
- **Handed over** 23 shots in 7 seconds, a tall cut, and a note that the chat on the phone is sample text.

## When something goes wrong

- **"playwright-core is not installed"**: run `npm i` in this skill's `scripts` folder.
- **"film could not be built"**: the message names the shot and the scene. If it is one of yours, the line is in the trace; common causes are a missing `list` or `words`, or a picture path that does not exist.
- **The mark looks like a blob**: detail closed inside it was cut away or filled. Try `"detail": "flat"`, or supply `light` and `dark` files.
- **The mark is a square**: the picture has a solid background that is not one flat colour. Get a clear PNG or SVG.
- **A scene never turns up**: `FILM scenes <folder>` shows what it is waiting for.
- **Colours look sour**: use `fix: { "stance": "house" }`, or give two real `accents` so none are invented.

## Lines you do not cross

Never another company's logo, art or footage, no copying a shared film shot for shot, no invented facts on screen, no real person's face without their say-so.
