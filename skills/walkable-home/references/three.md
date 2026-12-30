# Light and speed in three.js

The page does all of this already. Read it when you draw something of your own (`page.three` in `extend.md`), replace a part of the page, or build a page yourself. These are reasons, not rules: know what a choice costs, then choose. A small idea that suits this home beats a complete list.

## What three.js does by itself, and what it does not

Light is most of what makes a room look real, and here three.js gives you half.

| Light | three.js | So |
|---|---|---|
| Sun and lamps that shine straight on something, and their shadows | yes | one sun with a shadow is plenty. Every further lamp with a shadow draws the home again, a round one six times |
| Light that comes off the floor, the walls and the sky, and fills the rest of the room (global illumination) | **not by itself** | work it out once and keep it. Without it, rooms look flat and grey, or black behind the sofa |
| Mirroring in floors, metal and glass (environment maps, reflection probes) | only what you hand it | a small all-round picture of this room, not of some studio |
| Soft dark lines where things meet (ambient occlusion, contact shadows) | only as an extra pass | worth it in the picture that stands still |

An `AmbientLight` or a `scene.environment` fills the dark too, but equally everywhere, also under the bed and in a room without a window. That evenness is what the eye reads as "computer".

**Ways to get the missing half**, from least to most work:

1. **Take the light the skill works out.** `build.mjs` does it for every detailed page, in seconds for a flat and without a graphics card: day and evening, all bounces, for walls, floors and the air in between, so furniture that is moved gets the light of its new place. For a page of your own: `light(shell(home))` from `scripts/light.mjs` and `assets/studio/room.js`. It returns two pictures of light (`day`, `eve`; a value `v` from 0 to 1 means `2 ** (r[0] + v * (r[1] - r[0]))`), where each surface lies in them (`charts`), numbers for the corners of small parts (`own`), and the light of the air on a grid (`grid`). Not wanted at all? `--level quick` does without.
2. **Let the page work it out while it opens.** Rooms as boxes, a few hundred rounds on the graphics card, blurred a little. It takes seconds on a laptop and longer on a phone, but follows every change of a wall. Newer versions of three.js bring add-ons for it: `LightProbeGrid` (points in the air of the room, with a number of bounces) and `LightMapper` (only for `WebGPURenderer`). They were not tried here, and this page uses r180, so read their pages on threejs.org first.
3. **Pretend.** A pale light from the window side, a warm one from the floor, darker towards ceiling corners. Fine for trying layouts, not for choosing a paint.

Whichever you take: the bounced light depends on walls, openings, big surfaces and lamps, hardly on where a chair stands. So it survives moving furniture, and only the sun's shadow has to follow.

## What makes it believable

- **One exposure for each room, like a camera.** A window is hundreds of times brighter than the wall beside it. Set the brightness for the room one stands in and let it glide when one walks on. Warm lamps look orange unless the white point moves a little with them.
- **A tone curve that is gentle on bright things** (AgX, or one of your own), or windows and lamps turn into white holes.
- **Evening is another light, not a darker day.** Several small warm pools, the window nearly black. Store it as a second set and blend.
- **Real sizes in the material.** Boards 19 cm wide, weave in millimetres, seams where a joiner would put them. Patterns drawn by code stay sharp, cost no download and never repeat visibly.
- **Edges catch light.** A bevel of two or three millimetres does more than a finer texture.
- **Things touch.** A soft dark line where a leg meets the floor is what stops furniture from floating.

## What keeps it smooth

For smooth walking a picture may take 16 thousandths of a second. Nearly all of it is the graphics card's work, not JavaScript's: shapes, dots, and every extra picture for shadows and mirrors.

- **Moving and standing still are two jobs.** While somebody moves, draw one quick picture and let its sharpness follow the time it takes: nobody sees the last dots in motion, everybody sees a stutter. At rest, average a dozen pictures shifted by less than a dot, add the soft shade and the glow, then **stop drawing**. That gives the best picture and spares the battery.
- **Redraw only what changed.** Shadow: `shadowMap.autoUpdate = false`, and `needsUpdate` when something stands elsewhere. All-round pictures: one side per frame, once per room. A mirroring floor: every second picture while one walks, as long as it is looked up with the camera it was drawn from.
- **Few draw calls.** Merge what never moves by material, use instances for what repeats (chairs, slats, leaves), share materials instead of cloning them. This page gets by with some 80 to 140 in a picture for a furnished flat.
- **What is far away may be plain.** Trees and houses outside the window easily have more triangles than all the furniture, for a few dots on the screen.
- **No stutter at first sight.** A new material holds the page for a moment when it is first seen. Have them made ready with `compileAsync`, and use them one after the other behind the first picture.
- **Show something at once.** Six stored pictures round the first spot, laid out as a cube in plain CSS, are there before three.js has loaded; one can look around in them while the rooms are built underneath.
- **Phones have little memory.** Cap the pixel ratio (2 is enough), keep shadow and mirror pictures small, `dispose()` what has been swapped out. A page that fills the memory is closed by the phone without a word.

## Look before you fix

Guesses about speed are wrong surprisingly often. `renderer.info` tells calls, triangles and textures. Hide one group (`visible = false`), draw thirty times, take the fastest time: what gets cheaper is what costs. Look at the longest gap between two pictures, not only at the average, and try it at phone size (`--phone`). A computer that is busy with something else spoils every number.

Then look at the picture itself, from where people stand, by day and in the evening. If something seems off and you cannot say what, it is usually the light: too even, too blue in the shade, or no dark line under the furniture.

## A page of your own

For one special room, or an idea this page would only get in the way of, a page written for it alone with three.js can be the better answer. The rest of the skill still helps: `check.mjs` (does it fit, can one walk past), `shop.mjs` (real prices), `measure.mjs` (sizes from photos), `light.mjs`, `design.md`. What you take on then is everything this page has already sorted out: walking by finger and mouse, not walking through walls, swapping, undo, the list with the total. For a whole home, start from the page and add to it.
