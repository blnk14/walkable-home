# One small script per piece

For a piece that must be recognised: a product they chose, something they own, the sofa everybody looks at. You write 15 to 40 lines, and the computer compares them with the photos and turns the numbers. The page draws from the script, so a piece like this costs no more than a standard one, and it can carry detail nobody would type as a list. Pieces at the edge of a room do well with their kind and details, and a recipe (`shapes.md`) is fine for something made of a few boxes.

The script lies beside `home.json`, and the item (or an option) says `"recipe": "pieces/auburn-sofa.js"`:

```js
// Two halves. Back and arm are one thick band that wraps round the seat and slopes down to the front.
export default (kit, [w, d, h], item) => {
  const { cushion, loft, tube, pair, tune } = kit, front = d / 2, back = -d / 2, seatTop = 42;
  const { seat, band, tip, mid } = tune({ seat: [103, 96, 112], band: [26, 20, 34], tip: [33, 20, 40], mid: [64, 56, 72] }); // now, at least, at most
  const a = w / 2 - band / 2, zb = back + band / 2;
  return {
    materials: { cloth: { kind: 'boucle', color: item.color || '#ece3d3' }, foot: { kind: 'painted', color: '#1d1c1b' } },
    parts: pair(s => [
      cushion('cloth', [s * seat / 2, 5, front - 38], [seat + 5, seatTop - 5, 76], { round: [16, 9], puff: .4 }),
      loft('cloth', [[0, 44, zb, band, 65], [70, 44, zb, band, 64], [a - 8, 43, zb + 8, band, 62], [a, 40, 0, band, mid - 16], [a, 34, tip, band, 42]].map(([x, ...r]) => [s * x, ...r])),
      [front - 14, back + 20].map(z => tube('foot', [[s * 88, 0, z], [s * 88, 8, z]], 2.6)),
    ]),
  };
};
```

Centimetres. x to the right, y up from the floor, z towards the viewer, the middle of its floor space at 0, 0. Work from `w`, `d`, `h`, then the same script draws the other sizes too. `item` has its colours and details. A script only draws: no imports, no network, no clock, no chance other than `kit.chance(i)`. It runs while the page is built, and what goes wrong is told in words.

## The way that works

1. **See it from all sides.** `node S/shop.mjs --photos sheet.jpg URL` puts every picture of that page on one sheet, with numbers. Side and back show how it is made; a front view alone hides that. Often one picture has the measurements in it: read them off. Then go close: `node S/zoom.mjs "URL#3" big.jpg --box 40,0,100,50` shows that part of picture 3 as large as it goes. A ridge, a soft edge, the way two parts meet: that is what one knows it by.
2. **Say in one sentence how it is made**, and put that sentence on top of the script. "One bent frame runs from the front leg over the back to the other leg" gives you the parts; "a chair with a round back" does not. One part of the script for one part of the real thing.
3. **Three sorts of numbers.** What the shop says (seat height, height of the arm) is fixed. What follows from something else is worked out: a cushion leans on the back, so its foot follows from where the back is; a leg ends under the frame. Only what is left goes into `tune`, 5 to 30 numbers, with limits as narrow as you can defend. Do not measure these off a photo by hand: what stands further back looks smaller, and you end up 5 to 10 % wrong. Estimate, and let step 4 find them. A depth from the shop runs to the outermost point, on a chair usually the top of the leaning back, not its feet.
4. **Compare and tune:** `node S/match.mjs home.json sofa 1 3 4 5 --tune`. It finds the place each photo was taken from, turns all numbers together until outlines and inner lines agree, writes them into your script, and says what is left. Take the front, a side, the back and one from an angle; what no photo shows, no number can find. Then **look at the sheet**.
5. **You repair the build, the computer turns the numbers.** A red patch is a part you do not have, or one with the wrong shape. A number at its limit, or 90 % that will not rise, says the same: something is missing. Going through the numbers by hand is wasted time.
6. **Then the surface:** colour (the sheet suggests one from all the photos together; the shop's light is not yours, so trust the shade more than the brightness), cloth or grain, seams, piping, the gap between two cushions, screws one really sees. `rough` is how matt it is: .9 wool or raw timber, .7 oiled, .5 satin lacquer, .3 gloss, .1 polished metal. Below about .45 a window shows in it with sharp edges.
7. Two or three rounds. 95 % outline is close to all there is: the very same chair, drawn twice, comes to 96 to 98. But the number is blind to what lies inside the outline, and the ridge one knows a chair by can be missing at 95 %. So the sheet also shows, large, the part where light and shade differ most, the photo first; `--close 60,0,100,40` picks another part. Good means you would point at the right one in the shop. After that look at it in its room, beside the things around it: `node S/shot.mjs index.html room.jpg "from:470,330,150>350,165,60"` stands at the first place and looks at the second (cm on the plan, then height).

In between, `node S/look.mjs home.json sofa` shows the piece alone from four sides in a few seconds, in light that leaves a colour as you wrote it, `sofa@35,20` from 35 degrees to its right and 20 above, and `--near 0,40,10,30` comes close: a spot in the piece's own centimetres and how many centimetres of it fill the picture. Look into bowls, basins and shelves from above, and at one place where parts meet.

Parts that meet run about a centimetre into each other: a leg goes up into the seat, not just as far as it. Two cushions pressed together overlap by some centimetres; the crease between them then comes by itself. `puff` swells a cushion beyond its size, up to a tenth of its shortest side. What hangs in the air is named, with its place and the gap, and so is a cushion that comes out through the wood behind it: the outline looks right all the same. You need not add up to the last centimetre: the finished piece is brought to exactly the size its item says and stood on the floor, as long as it is less than an eighth off. So the size in the item has to be right.

**Their own photo or film** goes the same way, but in a room the thing has to be told from what is around it. `node S/zoom.mjs photo.jpg ruler.jpg` lays a ruler over the photo. Read off 8 to 20 points round the thing (follow a leg or an arm that sticks out on both sides), and the same for what stands in front of it:

```
node S/match.mjs home.json sofa IMG_4123.jpg --trace "392,720 400,672 448,660 ..." --front "560,840 608,780 ..." --tune
```

Rough is enough, the exact edge is found from there. If the sheet shows patches all along the edge, draw it closer. What the front things hide is left out of the comparison (yellow). The lens is read from the photo file; for a still from a film or a screenshot say `--lens 26`, or 13 for the 0.5x lens. A photo has no scale: the size comes from their tape or from `photos.md`. Other things on a plain ground: `--box 10,30,80,95` is enough. Good stills of a film come from `frames.mjs`. With a single photo the machine cannot tell a camera held high from a piece that is low, and it may take the soft shadow on the floor for part of the thing: if a number you know from the shop comes out wrong, fix that number and draw the outline by hand along the bottom edge. No photo, only words: draw it from the words and from similar products, and say so in its `note`. Shop photos and the sheets made of them are for your eyes: they do not go into what you hand over.

**Many pieces at once** can go to helpers side by side, one piece each: give each this file, the item, its link and the words "write only your own script". They take turns with the browser by themselves.

## The tools (`kit`)

`at` is the middle of the underside for box, blob, cushion, pillow and drape, and the middle of the panel for slab. The last argument takes the words of `shapes.md`: `rot: [x, y, z]` in degrees, `round`, `seam`, `grain` and so on. A word a shape does not know is refused, and so is a part that reaches more than 5 m from the middle, so nothing goes wrong in silence.

| | |
|---|---|
| `box(mat, at, [w, h, d], {round})` | boards, tops, plinths, doors |
| `cushion(mat, at, [w, h, d], {round, puff, seam, tuft, channels, sag})` | anything filled. `round: [above, below]` for two different edges. `seat(...)` is the same with a seam |
| `blob(mat, at, [w, h, d], full)` | full bodies without an edge: 2 egg, 3 soft, 6 nearly a box, `[above, below]` |
| `pillow(mat, at, [w, h, thick], {rot})`, `drape(mat, at, size, [sides, front])` | scatter cushions; blankets, bedspreads, tablecloths |
| `loft(mat, [[x, y, z, across, up, turn], ...], {full, ends})` | a body along a flowing line whose section changes on the way: bent chair frames, arms, headboards, shaped legs, handles. `ends` 1 round, .5 half round, 0 cut off, or `[first, last]`. A round end grows narrower and lower over its last centimetres, so what follows the outline there (piping, a seam) has to come in with it |
| `tube(mat, path, r or [r0, r1], {bend, section, flat})` | rods, legs, frames. `bend: 4` for straight runs with bent corners |
| `turned(mat, [[radius, y], ...], {at, smooth})` | everything from a lathe: feet, vases, lampshades, round tables |
| `slab(mat, outline, thick, 'top' / 'front' / 'side', {at, round, smooth})` | cut from a board. The outline is drawn as one sees it: `'front'` x and y, `'side'` z and y, `'top'` x and z. Outlines: `round(w, d, r)`, `oval(w, d, n)`, `pebble(w, d)`, or your own points |
| `sweep(mat, profile, path)`, `shell(mat, rows, thick)` | mouldings, rims and flat boards that run round a corner; bent sheets from a few points. The profile is `[[across, up], ...]` around 0, 0, and that point runs along the path |
| `surface(mat, (u, v) => [x, y, z], {nu, nv, roundU, roundV, thick, crease})` | any surface you can write as a formula, u and v from 0 to 1: folds, shells, pleats, woven bands. Seen from outside, u runs to the right and v up. `roundU` closes it into a tube, whose two ends stay open: let the first and last row shrink to a point, or give it `thick` |
| `mesh(mat, points, faces)` | corners and faces one by one, seen from outside against the clock |
| `shadow(topMaterial, x, y, z, w, d)` | where small things stand on its top. On the floor it comes by itself |
| `legs(mat, w, d, h, r0, r1, splay, inset)`, `back(...)`, `tap(x, y, z, height, reach)` | ready-made |
| `books(x, y, z, seed)`, `row(x, y, z, width, height, seed)` | two books lying on each other; a row of them standing on a shelf. Both bring their own colours |
| `bowl(mat, x, y, z, radius)`, `vase(mat, x, y, z, height)`, `twigs(x, y, z, height, how many, mat)` (mat is `leaf` if left out: name such a material) | small things in a shelf. On top of a piece they count into its height, so there each is better an item of its own (`"on": "table"`) |
| `pair(s => ...)`, `range(n, (i, t) => ...)`, `ring(n, (angle, i) => ...)` | left and right (s = -1, 1), a row, a circle (the angle in radians) |
| `flow(points, n)`, `along(points, n, (p, dir, i, t) => ...)`, `even(points, n)` | a smooth line; things set along it: studs, slats, beads |
| `lerp`, `clamp`, `ease`, `chance(i)`, `mix`, `dark`, `light` | numbers, and colours like `dark('#b98f62', .3)` |

Parts may stand in lists inside lists. Keep it light: what repeats a hundred times is one `surface` or a pattern in the material, not a hundred parts. 1,000 to 8,000 triangles are normal for a piece.

## A pattern of your own

When no `kind` fits (a woven seat, a stripe, an ikat, a terrazzo with large chips), a material can bring its own drawing, a few lines of GLSL:

```js
cord: { kind: 'own', color: '#d8b58c', color2: '#8c6a45', rough: .8, cloth: 'linen', paint: 'vec2 g=q/vec2(1.2,.6); float over=step(.5,fract(g.x*.5+floor(g.y)*.5)); c=mix(a,b,.35*over); h=1.2*over+.5*sin(g.y*6.283);' }
```

It reads `q` (the place on the surface in cm; every part begins at a chance spot, as boards do), `p` (the place in the piece in cm: the one to take where a pattern has to sit exactly, such as a woven seat), `n` (the way it faces), `a` and `b` (the two colours), and sets `c` (colour), `r` (rough), `m` (metal), `h` (height in millimetres, gives relief) and `o` (1 = open to the light, towards 0 in a deep gap). Helpers: `line(d, width)`, `fill(d)`, `vn(x)` for soft noise and `h21(cell)` for chance (both take a vec2). Colours are linear light in there, so write one of your own as `hex(0xb98a4e)`; a bare `vec3(.7,.5,.3)` comes out much lighter. Name your own variables as you like. No loops, and at most four such materials in one home; if there is a slip in it, the plain colour stays and `look.mjs` tells the line.
