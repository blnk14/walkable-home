# home.json

Everything in centimetres. On the plan, x runs right and y runs down; N is the top of the drawing, whatever the compass says. `left` always means: from the left corner while you stand in the room facing that wall.

```json
{ "title": "Our flat", "currency": "AUD", "locale": "en-AU", "ceiling": 255, "budget": 9000, "checked": "2026-05-01", "detail": "detailed",
  "style": { "walls": "#f1ebe1", "trim": "#fbf9f5", "doors": "#f1ece2" },
  "rooms": [
    { "id": "living", "name": "Living room", "x": 0, "y": 0, "w": 480, "d": 400,
      "floor": { "name": "Oak boards", "pattern": "plank", "color": "#c69c6d", "own": true } },
    { "id": "bed", "name": "Bedroom", "x": 490, "y": 0, "w": 340, "d": 400, "walls": { "color": "#dfe0d2" } } ],
  "openings": [
    { "kind": "window", "room": "living", "wall": "N", "left": 120, "width": 220, "sill": 60, "height": 160 },
    { "kind": "door", "room": "bed", "wall": "W", "left": 30, "width": 82, "height": 204, "hinge": "left" } ],
  "items": [
    { "id": "sofa", "kind": "sofa", "room": "living", "name": "Alba 3 seater", "shop": "Shop", "url": "https://...", "price": 1499, "seen": "2026-05-01",
      "size": [215, 92, 82], "color": "#7e8b78", "arms": "slim", "wall": "W",
      "options": [ { "name": "Nuage sofa", "shop": "Shop", "url": "https://...", "price": 1899, "seen": "2026-05-01", "size": [230, 98, 78], "color": "#e6dccb", "material": "boucle" } ] },
    { "id": "tvunit", "kind": "tvunit", "room": "living", "name": "Our oak TV unit", "own": true, "size": [180, 40, 50], "color": "#b98a5a", "wall": "E", "left": 60 },
    { "id": "bedside", "kind": "bedside", "room": "bed", "name": "Bedside", "price": 160, "guess": true, "size": [45, 40, 52], "color": "#b98a5a",
      "places": [ { "wall": "E", "left": 45 }, { "wall": "E", "left": 270 } ] } ] }
```

**Rooms.** Inside sizes. Neighbours leave a gap as thick as the wall (`wall` beside `title` if it isn't about 20; up to 45), so a door between them connects both by itself; describe each opening once. L-shapes: `"parts": [{x,y,w,d}, ...]` instead of x, y, w, d. Also `ceiling`, `outdoor: true`, `plan: [w, d]` (the size printed on the plan; the check compares it), and `guess: true` when you know the room only from pictures (the drawn plan then says so).
`floor.pattern`: plank, chevron, herringbone, tile, stone, marble, terrazzo, concrete, carpet, tatami, plain; `tile` in cm. `walls`: a colour, or `{color, feature: {wall: "N", color}}`, or tiles `{color, tile: [7.5, 15], height: 120, paint}` (width, height in cm). Keep the tile's real name: "gloss", "matte", "travertine", "marble", "terrazzo" or "zellige" in it decide how it is drawn. Wide tiles are laid half over half, the others in a grid; `stack: true` or `false` says otherwise. The same goes for tiled floors. Give floor or walls a `name`, `price_m2` (or `own: true`), `url`, `options` and they can be swapped. Their square metres are worked out for you, plus 10% for cuts.
**Openings.** `kind` door, window or opening. Doors: `hinge` left or right (on a sliding door the handle is on the other side; not known? leave it out and say so: a door reaches just as far into the room either way), `swing: "out"`, `slides: true`, `glass: true` (lets daylight in), `panes` for wide glass (its `color`, like that of a window, is the frame's), `color` or a `finish` such as `oakveneer`; with `price` or `options` a door is tapped and swapped like a floor, so people can try colours for the front door (an option with only a `color` is painted, one with a `finish` is wood). An outside door that touches an `outdoor` room leads onto it. One of 200 cm or more without glass is a garage door. When reading coordinates off a plan, `"at": [x1, y1, x2, y2]` replaces room, wall, left and width.
**Where things stand.** Against a wall: `wall`, `left` (left out: centred), `gap`. Free: `x`, `y` of the middle, from the room's top left corner (with `parts`: that of the first part), and `face` N, E, S or W (where the front looks; S if left out). `turn` adds degrees, clockwise. On another piece: `on: "id"` (no `room` needed), with `dx`, `dy`. On a wall: `up` from the floor. Lamps from the ceiling hang by themselves; their height in `size` includes the cord. Several of the same: `places` (`on` always means the first of them, so give each bedside table its own item if both carry a lamp). The page picks its own first view; `start: {room, x, y, look: "N"}` overrides it (or `start: {"view": "above"}`, `"outside"`), and `view: {x, y, look}` on a room sets that room's (`look` also takes degrees, clockwise from N; `"phone": {look, x, y}` inside either is for upright phones).
**Light.** `sun: [x, up, y]` points to the sun, for example `[-1, 0.8, 0.4]` = from the west, a little south (left out: it comes from the side with most glass, which can be wrong: south of the equator the sun stands in the north, and a balcony facing south gets hardly any). Every lamp in `items` really lights the room; `light: 0.5` dims one, 1.7 makes it stronger, `lightColor: "#ffb36b"` tints it. Floor and table lamps shine all round, as through a cloth shade; a reading lamp with a closed shade needs `shines: "down"`, and `bulb: 128` if its light does not sit near the top (cm from the foot). `lights` is light without a thing to buy, for detailed and showpiece homes, in cm of the plan: a strip in a cove, under a cabinet, behind a panel, `{ "from": [x, up, y], "to": [x, up, y], "k": 0.6 }`, or a spot, `{ "at": [x, up, y], "aim": [x, up, y], "beam": 40, "k": 2 }`. Both shine straight down unless `aim` names the point they look at; a strip that should show something upright needs it. `k` is the strength: for a strip 0.3 is a faint glow on the wall behind, 1 a clear one, 2.5 lights the room. `beam` is the width of the cone in degrees (about 50 if left out), `far` how many cm it reaches, `color` works like a coloured sheet in front of it. An arrangement may have its own `lights`: one room for dinner and for a film, one stage with three scenes.
**Arrangements.** `base` and `layouts` let one flip between several arrangements of the same things, each with its own light: `advice.md`.
**Looks.** `look` and `looks` let one flip between several styles of the same home: `looks.md`.
**Parts of the page.** `"hide": ["outside", "evening"]` leaves out what this home has no use for: `page.md`.
**What things do.** `extend: "extend.js"`: code of your own beside this file, for what moves, opens, measures or answers: `extend.md`.
**What was already there.** `own: true` keeps a piece without a price. It is an item like any other, so it can be moved, taken out and swapped as soon as it has `options`. `measured: false` on an item whose size you had to estimate; the page then says so.
**Items.** `size` is width, depth, height of the product, a rug as it lies on the plan: [along x, along y, 1], unless `face` or `turn` turns it. `own: true` for what they keep. An option takes over the place and size of the main piece unless it has its own; price, link, colours and shape are its own, so state them. `kind: "extra"` with a price and `qty` for things that only cost money (taps, delivery).

| kinds | what else you can say |
|---|---|
| sofa | `style: "block"` for low modular ones, `seats`, `chaise` left/right as seen from the front makes it an L: `size` is then the whole outline with the long seat, and the nook counts as free floor; `arms` slim/round/wide/none, `cushionColors` |
| armchair, chair, stool, ottoman, benchseat | armchair `style` soft/tub/frame (open wood)/block (chunky foam); chair `style: "wood"`; `style: "office"` for a desk chair on castors (`arms: "none"` without armrests); ottoman `shape: "round"` for a pouf; for a round stool of wood take `sidetable` with `shape: "round"` |
| coffeetable, sidetable, table, desk | coffee tables come with two books and a vase, `styled: false` leaves them off; `shape` rect/round/oval, `base` legs/drum/pedestal/panels/trestle/sled, `shelf` (a board below), `drawers` under a straight top. Desk `base` legs/panels/trestle/sled, `drawers` 0 = a plain top, 1 or 2 = flat ones under it, 3 or more = a block on `side` left/right as seen from the chair. Legs take the wood of the top unless `legs` or `legColor` says otherwise |
| bed | `material: "wood"` for a wooden frame, else it is upholstered in its colour. `head` panel/slats/none, `bedding`, `throwColor`, `pillow` |
| bedside, wardrobe, sideboard, tvunit, bookshelf | `doors`, `rows` (drawers above each other), `fluted`, `shaker`, `handle` (a hex colour or "none"). Browns come out as wood, white, grey, green, blue and black as paint; `material` "wood" or "paint" decides it the other way round. Bookshelf `shelves`, `style: "open"` = posts and boards, nothing behind (`legs: "metal"` for dark posts), `doors` = a cupboard below, `styled: false` = empty |
| kitchen (a run with benchtop), island, wallcabinet, fridge | `front`, `bench`, `oven`, `doors`; fronts are wood or paint as above |
| toilet, vanity, bath, shower, washer | toilet: higher than 60 it brings its cistern, `hung` on the wall, `bidet: true` for a Japanese one; vanity `front`, `basins` (0 to put your own on top), `hung: false` down to the floor, `tap` (tap `style: "wall"`), shower `glass: ["front","left"]`, bath `fluted`, `shape: "rect"` |
| floorlamp, tablelamp, pendant, walllamp, downlight | floorlamp `style` shade/arc/tripod/globe/paper/reading, `material: "wood"` for a wooden stem in `legColor`; an arc lamp has a metal dome, or a cloth shade once `shade` names its colour; tablelamp `style: "globe"`, `material` of the foot; pendant `style` dome/globe/paper/drum/cone/rattan, `shadeHeight`, `material: "glass"` for milky glass that glows all over; `shade` = colour of the shade, `cord` = colour of the cord |
| rug, art | rug `color` (the ground) and `color2`, or both in `colors`; `pattern` plain/border/stripe/grid/diamond/medallion/ornate (faded, traditional)/wave/shapes, `shape: "round"`; art takes two `colors` (ground, accent), `style` horizon (sea)/hills/layers/shapes/blocks/rings (arches)/swirl/brush/lines/leaf/dark (gold veins), `frame` (a colour or "none"), `edge` (its width in cm), `float: true` (the gap canvases get), `mount` (white border in cm); `image` = their own picture, a file beside `home.json` (`own-things.md`) |
| mirror, shelf, curtain, blind, tv, plant, vase, books, cushion, tap, rail, sink, cooktop | mirror `shape`; plant `size` is over the leaves, `color` the leaves, `pot` the pot (a colour, or false: it grows out of the ground); a cushion `on` a sofa lies on the seat, `up` says where if that is not about 44, `style` big leaves if left out, palm, tree, bush, hedge (in a trough); vase `stems: false` for an empty one; curtain `rod` (a colour): one item per window with two `places` for a pair, its rod spans the window by itself; tv `size` with the feet when it stands on something, without them when it hangs (`up`) |
| person | somebody for scale, a plain figure without a face: `size` [50, 30, 172] says how tall, `pose: "sit"` with `seat` (its height) puts them on a chair. `own: true`, and nothing counts them as furniture in the way |
| box | anything that has no kind of its own, from a doghouse to a piano, a stage or a counter: give it `parts` or a `recipe` |

All take `color` (hex, as the product looks in soft daylight; shop names like "forest" sound stronger than the fabric is). Where a thing has them: `legs` wood/metal/brass/none, `legColor`, `material` fabric/boucle/velvet/leather/wood/stone/marble/travertine/metal/glass/rattan/gloss/paint. If a product looks unlike its kind, give any item `parts` and it is built from those instead (a lamp still lights, a sofa still counts as a sofa): `"parts": [["box", w, d, h, x, y, up, "wood", "#b98a5a"], ["cyl", ...]]`, where x runs right and y to the front, both from the middle of the piece, and up is from the floor.

## Outside

For a terrace, garden or facade. An `outdoor` room, a `style.roof` or a described `style.outside` gives the page an Outside button and a lawn around the house, and people can walk out.

```json
"style": { "walls": "#f1ebe1",
  "outside": { "name": "Red brick", "finish": "brickred", "own": true, "options": [ { "name": "Cream render", "finish": "rendersand", "price_m2": 70, "guess": true } ] },
  "roof": { "name": "Grey tiles", "shape": "hip", "pitch": 24, "finish": "rooftiles", "own": true } },
"rooms": [ { "id": "terrace", "name": "Terrace", "x": 60, "y": 425, "w": 520, "d": 260, "outdoor": true, "floor": { "pattern": "deck", "own": true } } ]
```

- `outside` and `roof` are tapped, swapped and priced by the square metre like a floor; the areas are worked out for you. A plain colour works too.
- `roof.shape` flat, gable, hip, skillion (one slope), `pitch` in degrees, `overhang` in cm, `ridge` "x" or "y" to turn a gable.
- Walls: `brickred`, `brickdark`, `brickcream`, `brickwhite`, `weatherboard`, `renderwhite`, `rendersand`, `woodclad`, `woodblack`, `limeclad`, `travclad`. Roofs: `rooftiles`, `terracotta`, `slate`, `corrugated`, `zinc`, `zincdark`. A `color` beside it wins.
- Floors outdoors: `pattern` deck, grass, gravel, pavers, sand, brick. Outdoor rooms join the house like rooms, a wall's thickness away.
- `style.casing`: flat trim round windows and doors in cm; `style.eaves`: its colour and the gutters'; `style.hedge: false`: no hedge on the horizon (it also shows behind the windows of a flat). The first view from outside is from the side with the most windows and doors; `outside-2` to `-4` each go a quarter further round, always in the order S, E, N, W.
- A path or a slab: an item 1 to 5 cm high (`box`, `material: "stone"`); one walks over it. A whole terrace is a room.
- Trees, bushes and hedges (`plant` with `style`) grow out of the ground; with `pot` they stand in one.
- **A flat** has `"storey": 3` beside `title`: so many floors lie below it, and the view follows: from up there one looks over treetops and roofs, with lit windows in the evening. Left out, the page looks out on a garden, and a flat that does feels wrong. An `outdoor` room is then a balcony with a railing: `rail` "glass", "bars", "wall" or false.

## Levels of detail

`"detail"`: `quick` (plain drawing, about 0.1 to 0.5 MB, builds in a second), `detailed` (stored light, real materials, reflections, about 0.6 to 1 MB), `showpiece` (the same with finer light, about three times the calculating, still well under a minute for a flat). The same file works for all three, so you can start quick and turn it up later. `node S/build.mjs home.json index.html --level quick` overrides it for one build.

Pages are drawn with three.js, which they fetch from the internet (cdnjs). Detailed and showpiece pages also carry a small stand-in that draws the same rooms when three.js cannot be reached. For a page that must never ask the internet, build with `--engine small` (or put `"engine": "small"` in the file).

## Finishes beyond colour (detailed and showpiece)

A floor, wall, feature wall or its option can name a `finish`; the `color` you give still wins, because it is the colour of the real product. Useful ones: walls `limewash`, `plaster`, `microcement`, `grasscloth`, `oakveneer`, `walnutveneer`, `flutedoak`, `flutedwalnut`, `acoustic` (slats), `feltpanel`, `zellige`, `fingertile`, `travertine`, `calacatta`; floors `oakwide`, `oakchevron`, `walnutfloor`, `travfloor`, `limefloor`, `marblefloor`, `darkstone`, `terrazzo`, `carpet`, `tatami`. `size: [w, h]` in cm sets the tile or board.

## Your own recipe for a piece

`parts` above is the quick way. For a piece that has to look like the real one, give the item a `recipe`: read `shapes.md`. A `quick` page draws every kind in its plain way and passes over recipes; only a piece of kind `box` (a doghouse, a piano) keeps its own shape there.

