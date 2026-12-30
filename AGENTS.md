# For AI assistants

**Somebody wants to see, furnish or rearrange a home?** Read `skills/walkable-home/SKILL.md` and follow it. It says which guide to read when. You don't need anything else here.

**Somebody wants to change the skill itself?** Then this is how it fits together.

- `SKILL.md` and `references/` are read by the assistant while it works. Every line costs reading time in every conversation, so say why something matters and keep it short. Long lists belong in `references/`.
- `scripts/build.mjs` checks a `home.json` and packs it with the code from `assets/` into one HTML page. `light.mjs` and `rays.mjs` work out the light. `check.mjs`, `shot.mjs` (pictures), `shop.mjs` (prices), `measure.mjs` (sizes from photos), `frames.mjs` (stills from a film), `zoom.mjs` (a closer look at a photo), `plan.mjs` (the floor plan as a picture), `play.mjs` (uses the finished page like a visitor) and `film.mjs` (a film and pictures of it) are also used alone. `route.mjs` works out where the film's camera goes, `music.mjs` makes the music from notes (no recordings, so that anybody may share a film), and `mp4.mjs` writes the file; the pictures are encoded by the browser. `chrome.mjs` finds and drives the browser.
- `assets/core.js` knows sizes, places and prices and is used by the check and by the page alike. `ui.js` is everything one taps. `plan.js` draws the floor plan, for the page and for `scripts/plan.mjs`. `looks.js` asks an assistant for a new look and reads the answer; `wear` in `core.js` puts a look on, whoever wrote it. `outside.js` knows roofs and facades. `studio/` draws rooms, furniture and materials for the detailed levels, `quick.js` for the quick one. three.js draws. `engine.js` is a small stand-in that knows the same words: it draws when three.js cannot be reached, and builds the furniture in a helper thread, so what `studio/` uses of three.js it has to know too (try a page with `--engine small`). `extend.js` is the door for code that an assistant writes for one home only (`references/extend.md`): what it may use there is a promise, so keep those words working.
- The code in `assets/` travels inside every page, so it is written tightly. The packer in `build.mjs` understands only one-line `import { … } from '…'`, `import * as THREE`, and `export` at the start of a line.
- No packages. Everything runs on Node 18 or newer as it is.

What should stay true:

1. **Never invent.** No made-up products, prices or links. A guess is marked `"guess": true`.
2. **No photos in pages** except pictures people hang on their own wall. No shop photos.
3. **No real homes in this project.** Examples and pictures show made-up homes only.
4. Nothing hangs in the air, sticks through something, or ends short of its wall.
5. It has to run on an ordinary phone.
6. The page is made of parts (`BRICKS` in `core.js`). A new one says when it is there by itself, can be hidden, and is in the table of `references/page.md`. A home with one room must not notice that it exists.

Before you hand over a change: `node tests/all.mjs`. It takes a few minutes; `node tests/checks.mjs` alone takes a second. For anything one can see, look at the pictures it leaves in `tests/out/`.
