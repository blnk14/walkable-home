# Drawing one piece yourself

Everything has a good default from its kind and details. This is for the pieces that are not like their kind. With a photo to go by, write a script instead (`scripts.md`): it uses the same shapes and words, and the computer compares it with the photo. A recipe takes you about as long as a paragraph of text; look at the result with `node S/look.mjs home.json ID` (from four sides, without building the page) and correct once.

Give the item (or an option) `"recipe": { "materials": {...}, "parts": [...] }`. `size` still decides how much floor it takes, so draw to that size. What is less than an eighth off is evened out by itself, more is not.

How to go about it: name what makes this piece itself (the line of the back, how the legs meet the seat, where the seams run), and spend the parts there. Real thickness everywhere: a top of 2 to 4 cm, legs of 3 to 5, a gap of 0.3 between doors. Cushions are full and a little uneven, never plain boxes. Show how it is made: a seam, a plinth, a handle. 10 to 40 parts are usually plenty.

```json
"recipe": {
  "materials": { "cloth": { "kind": "boucle", "color": "#e6ddcd" }, "oak": { "kind": "wood", "color": "#b98f62" } },
  "parts": [
    { "shape": "cushion", "mat": "cloth", "at": [0, 14, 2], "size": [86, 28, 80], "round": 9, "puff": 0.3, "seam": true },
    { "shape": "shell", "mat": "cloth", "thick": 10, "net": [ [[-40,34,20],[-36,36,-24],[0,38,-36],[36,36,-24],[40,34,20]], [[-42,58,8],[-38,70,-30],[0,74,-42],[38,70,-30],[42,58,8]] ] },
    { "shape": "tube", "mat": "oak", "path": [[34,0,30],[30,15,26]], "radius": [1.4, 2], "twin": true },
    { "shape": "tube", "mat": "oak", "path": [[34,0,-28],[30,15,-24]], "radius": [1.4, 2], "twin": true } ] }
```

## Materials (`kind`)

- Cloth and skins: fabric, linen, boucle, velvet, chenille, wool, corduroy, leather, suede
- Woven: rattan, cane, rope, paper
- Wood: wood, smokedwood, burl. `cut`: straight, crown, flow, rift
- Stone: marble, travertine, onyx, stone, terrazzo, with `vein` for the second colour; concrete
- Metal: steel, brass, gold, bronze, nickel, chrome, blackmetal
- Others: glass, smoke, mirror, ceramic, painted, lacquer, opal (glowing glass), shade (lampshade), screen, leafy, plain
- With a drawing: canvasart (`art` 0 sea, 1 stones, 2 brush, 3 layers, 4 gold veins, 5 hills, 6 lines, 7 a twig, 8 arches, 9 blocks, 10 ribbons), rugart (`art` 0 shapes, 1 rings, 2 lines, 3 wave, 4 a faded traditional one, 5 with a medallion, 6 and 7 the same for round rugs; the rug lies round x = 0, z = 0), second colour in `color2`

`color` as the material looks in soft daylight; `rough` 0 to 1 if it is shinier or duller than usual.

## Shapes

A RECIPE is { materials: { name: { kind, color, rough } }, parts: [ ... up to 140 ] }. Centimetres. x = right, y = up, z = towards the viewer. The piece stands on y = 0, its middle is x = 0, z = 0.
EVERY PART: shape, mat (name of a material), at [x, y, z], rot [x, y, z] degrees (turned round its own "at" point), twin: true (a mirrored copy on the other side of x = 0),
  grain 'up' | 'across' (timber only; without it the grain runs along the longer side of every face, which is nearly always right. 'up' stands upright, 'across' lies level; sweeps, tubes and round things have it along their length by themselves), bend { r, x, z } (see below).
- **box** size [w, h, d], round (edge radius, .5; .1 or less = sharp and very light, good for hidden backs and shelves). Sits on "at": at = middle of its underside. taper [x, z] size at the top (1 = same), lean cm backwards at the top, bow cm backwards at both ends, arch cm higher in the middle.
  edge 'bull' (fully round), 'bevel' (a flat cut of "round" cm). flutes n: n half-round upright ribs across the front, carried on round both sides ("back: true" also behind).
- **cushion** a filled box: size, round (6; [above, below] for two different edges), puff 0..1 (.4, how full), taper, lean, bow and arch as above. Sits on "at". If it is higher than deep it counts as a back cushion, otherwise as a seat.
  seam true: a piped edge (or a number: its thickness in cm; piping 'material name' for another colour). channels n: n upright quilted channels. tuft [nx, ny]: a grid of padded squares with buttons (buttons: false = only the seams).
  sag 0..1: sat-in dip. loose 0..1 (.35): natural unevenness, 0 = perfectly tight. deep: depth of channels or tufts in cm. folds 0..1 (.45): soft wrinkles in the cloth.
- **blob** a full body without an edge, as round sofas, poufs and stones are: size, full (2.6): 2 an egg, 4 squarish, 8 nearly a box, or [above, below]. loose as above. fine 1..3: more corners, for one that is seen from close by. Sits on "at".
- **pillow** a scatter cushion or bed pillow with thin edges and pointed corners: size [w, h, thickness], stands upright on "at", tilt it with rot [-20, 15, 3]. chop 0..1: the dent in the top edge. seam, piping, loose, folds as above.
- **drape** cloth lying over something, hanging down: size [w, h, d] outside, top at h. hang [sides, front] cm (0 = ends at the edge), round (5) edge radius, puff 0..1 (.3) for a filled duvet, waves cm (1.6) of the folds at the hem, thick (1.2) of the hem. What lies under it has to be 2 x waves + 1.2 x thick + .5 cm narrower on every hanging side.
- **lathe** turned round a standing axis: profile [[radius, y], ...] from bottom to top (start or end at radius 0 to close it), smooth true for a flowing line, oval (depth / width). flutes n: ribs all round. sides n: how many steps round (12 to 48 by itself; 14 is enough for a small vase on a shelf and costs half).
- **tube** path [[x, y, z], ...], radius r or [start, end], section 'square', flat [width, thickness] for bars and straps, closed true, bend n (number) = straight runs with corners of n cm; without it the path is a smooth curve.
- **slab** an outline with thickness: outline [[a, b], ...], thick, plane 'front' (a = x, b = y), 'side' (a = z, b = y), 'top' (a = x, b = z); lies in the middle of "at". round (.4), smooth true for a flowing outline,
  bend_a / bend_b [[position, offset], ...] curve the panel. edge 'bull', 'bevel', 'knife' (undercut, so a thick top looks thin). flutes n: ribs all round the edge.
- **shell** a curved sheet: net = rows of points [[ [x, y, z], ... ], ...] (2..12 rows, 2..12 points), thick. Edges are round from 2 cm up (round: false = square).
- **sweep** a profile moved along a path: profile [[across, up], ...] closed outline in cm, path [[x, y, z], ...], closed, bend n = corner radius of the path (without it: smooth curve), round (.4) corners of the profile, taper [start, end] size.
  "across" points to the right when you look along the path. For curved sofa backs, plinths, frames, ring lamps, mouldings.
- **surface** any smooth surface as a net of points: net = rows of points [[ [x, y, z], ... ], ...], round [along a row, from row to row] true where it closes, thick (0 = a skin seen from both sides), crease: from how many degrees an edge stays sharp (78). A script writes it as a formula, that is far shorter.
- **mesh** corners and faces one by one: points [[x, y, z], ...], faces [[0, 1, 2], ...] against the clock seen from outside, crease (40).
- **contact** a soft shadow on a table top or shelf where a vase, a bowl or books stand: mat = the material of the TOP, at = the spot on it, size [w, d] of the foot, oval true for round things, reach cm (4). Same grain and veins as the top, so only the shadow shows.
CURVED PIECES: draw the sofa straight along x, then give every part the same bend: { r: 220 }. All parts are wrapped round one upright axis that stands r cm in front of the piece: at x, z + r (both 0 unless you say so). Ends come forward. Lengths stay true at depth z: to bend one part by itself, such as a back cushion that stands at z -30, say bend: { r: 95, z: -30 }.
  Lengths are kept at z = 0. A strip L long and T deep then fills  width = 2 (r + T/2) sin(L / 2r),  depth = (r + T/2) - (r - T/2) cos(L / 2r);  its middle lies at z = 0, so move all parts back or forward to centre the piece. Negative r curves the other way.
