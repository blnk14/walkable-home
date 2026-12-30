# What the page cannot do yet

The page walks, swaps, moves, counts, compares and shows the evening. The question somebody really has is often one step further. Does the wardrobe door hit the bed? What does row ten see of the stage? Can two people change the set in thirty seconds? Where does the robot get stuck? For that the page gets a part written for these people alone: `extend.js`, beside `home.json`. It can move things, measure, explain, react to a finger, play a scene, or make something quite different of the page. You write plain JavaScript; the page itself stays as it is.

It is worth it when something has to **do** something. What only has to be there belongs in `home.json`, and how it looks in a small script (`scripts.md`).

## Start

`"extend": "extend.js"` at the top of `home.json`, with detail `detailed` or `showpiece`. The file ends with one function and gets one object:

```js
// Two doors for the wardrobe. They open until something is in the way, and say what it is
export default async page => {
  const robe = page.piece('wardrobe'), half = robe.w / 2;
  // side -1 is the left door, 1 the right one. A thing turns round its own 0, 0, so the shape begins at the hinge
  const leaf = side => (kit, [w, d, h]) => ({
    materials: { front: { kind: 'painted', color: '#d9d4c8' }, grip: { kind: 'metal', color: '#7d7a74' } },
    parts: [kit.box('front', [-side * w / 2, 0, 0], [w - .4, h, d]), kit.box('grip', [-side * (w - 5), h * .45, d / 2 + 1], [1.2, 24, 2])],
  });
  const doors = [-1, 1].map(side => page.draw(leaf(side), { x: side * half, y: robe.d / 2 + 1, up: 6 },
    { with: 'wardrobe', name: side < 0 ? 'left door' : 'right door', size: [half, 2, robe.h - 8], tap: () => swing() }));
  await Promise.all(doors.map(d => d.ready));

  let open = false;
  const swing = () => {
    open = !open;
    const way = doors.map((door, i) => { let a = 0; while (open && a < 110 && !page.hits(door, { turn: (i ? -1 : 1) * (a + 2) }).length) a += 2; return a; });
    doors.forEach((door, i) => door.to({ turn: (i ? -1 : 1) * way[i] }, .9));
    button.on(open);
    const least = Math.min(...way), i = way.indexOf(least);
    if (open) page.say(least < 90 ? `A door stops at ${least}°: ${page.hits(doors[i], { turn: (i ? -1 : 1) * (least + 2) }).join(', ')} is in the way` : 'Both doors open all the way');
  };
  const button = page.button('Doors', swing);
};
```

A piece from `home.json` keeps its own closed front. For a wardrobe that shows its shelves when it opens, draw the body without doors as its script, and the doors here.

## How to think about it

- **Answer their question.** A number or a sentence ("it stops at 62°, the bed is in the way") is worth more than the movement. Show it, then say it.
- **What stands still costs least.** At rest the page draws a fine picture once and then stops. While something of yours moves, it draws a quick one again and again, with the sun's shadow following. So let things come to rest, move small things, up to some dozens, and give `live: true` to what never stops: it throws no shadow and lets the rest of the room be.
- **Nothing runs when nothing happens.** A function in `page.every` ends itself with `return false`. A page at rest needs no power.
- **As true as the rest.** A door takes a second, a robot drives 30 cm a second, a lift needs its time. What you assumed, say in the card or in your answer.
- **Small steps.** Get one thing right, look at it with `play.mjs`, then the next.

## On the screen

What you add looks like the rest by itself. Where it goes, how much of it is too much, and what a phone needs that a desk does not: `page.md`. In short: one to three buttons at rest, one thing first in a card, 44 px to touch, and take away with `page.hide` what this page has no use for.

## Places

Centimetres and degrees, as in `home.json`. `x` to the right and `y` down on the plan of the whole home, `up` from the floor. `turn` goes clockwise seen from above, `tilt: 90` tips a thing over towards its front, `roll: 90` to its left, `scale` is 1. A place is any of these:

`{x: 320, y: 140, up: 0, turn: 90}` on the whole plan · `{room: 'living', x: 40, y: 200}` from the corner of that room · `'sofa'` where that piece stands · `'living'` the middle of the room · a thing you drew. What you leave out stays as it is.

Outside, one looks at things through a window from a darker room, so they turn out much paler than their colour says: take it about a third darker, and look. For something longer than 7 m draw it small and give the place a `scale`.

With `with: 'wardrobe'` a place is counted from the middle of that piece, seen from its front: `x` to the right, `y` towards you, `up` from its foot. The thing then goes wherever the piece goes.

## What `page` can do

| | |
|---|---|
| **See** | `piece(id)` gives id, name, option, x, y, up, turn, w, d, h, price, item · `pieces()` · `rooms` · `openings`: every door and window with x, y, up, turn, w, h, in, to; `leaf` on a sliding glass door is the panel that is left out so one can walk through, and `leaf.aside` where it goes when it is open · `me` (x, y, look, eye, in) · `view` (walk, above, outside) · `evening` · `total()` · `home` (all of home.json) |
| **Check** | `hits(piece or thing, place)`: what it would run into there, a list of ids, `wall` among them · `gap(a, b)`: centimetres between two · `free(place, radius)`: can somebody that wide stand there · `way(from, to, radius)`: the way round the furniture, a list of places, or `null` |
| **Change** | `pick(id, n)` · `move(id, place, seconds)` · `takeOut(id)` · `putBack(id)` · `add({kind, name, size, price, room, x, y})` · `arrange(layout)` · `wear(look)`, and `look` says which one is on · `undo()`. The total and Undo follow |
| **Look** | `go(room)` · `walkTo(place)` · `lookAt(place)` · `stand({x, y, eye, at, wide})`: from one spot, with the eyes `eye` cm high (child 95, sitting 118, wheelchair 120, standing 155, up to 1500), looking `at` a place, a piece or a thing. `wide: 860` lets 860 cm fit across the picture there, on a phone as on a desktop; `lens: 40` says it in degrees (60 is usual). Without `at`: `look` 0 is north, 90 east, `tilt` is up or down. Whoever walks off gets the usual lens back · `show('above')`, `'walk'`, `'outside'` · `setEvening(true)` |
| **Draw** | `draw(shape, place, {name, size, item, with, live, tap, drag})`. The shape is a function `(kit, size, item) => ({materials, parts})` as in `scripts.md`, or a kind with a size: `{kind: 'plant', size: [60, 60, 140]}`, `{kind: 'person', size: [50, 30, 172]}`. `live: true` is for what never rests |
| a thing | `put(place)` at once · `to(place, seconds)` gliding · `follow(way, cmPerSecond)` · `change({size, item, shape})` · `show(true)` · `remove()` · `at` · `ready`. `tap` is a function, `drag` is `true` or a function `(place, end)` |
| **Mark** | `line(from, to, {color, thick})` · `flat([w, d], (g, w, d) => …, place)` paints on a canvas in centimetres, lying on the floor, or standing with `tilt: 90` · `label(text, place or id or thing, {tap})` |
| **Time** | `film(name, seconds, t => …)`: below · `between(t, [[0, place], [4, place]])`: where something is at second `t` on its way from place to place (numbers work too) · `along(way, cm)`: where one is after so many centimetres on a way · `every((dt, t) => …)` for each picture · `await wait(seconds)`. `to`, `follow`, `walkTo` can be awaited |
| **Talk** | `button(text, fn, {main})` · `choose([words], value, fn)`: one out of a few, always in sight · `card(title, …)` with sentences and `slider(name, {min, max, step, value, unit}, fn)`, `choice(name, [words], value, fn)`, `tiles([{name, note, color or paint: (g, w, h) => …}], value, fn)`, `toggle(name, value, fn)`, `action(text, fn, {main})`, `fold(title, …)` or any element · `say(text, seconds)` · `hide(…)` what this page does not need (names in `page.md`) · `open('rooms')`, `'looks'`, `'list'` or a piece: that card |
| **Listen** | `on('tap', t => …)`: `t` has x, y, up, in, piece, thing, surface. Give `true` back and the page does nothing more with it · `on('change')` · `on('room')` · `on('view')` · `on('evening')` |
| **Keep** | `keep(name, value)` and `keep(name)`: stays on this device, follows Undo, and is part of "Copy my changes" · `cost(id, {name, price, guess})`: one more line in the list and the total |

A slip does not break the page: it is told once, by the build and by `play.mjs`, with the line it is in.

## Try it like a visitor

```
node S/play.mjs index.html play.jpg "go bedroom" "press Doors" "film 1" "tap wardrobe" "rest"
```

uses the page and puts a picture of every step on one sheet, taken right away. `rest` waits until light and shade are finished and takes one more: judge the look by that one. It says what failed, how smoothly it ran and whether it came to rest. `--phone` does the same with a thumb on a small screen: look at that one too (`--phone --size 844x390` is a phone on its side). `hits` runs every film in small steps and says what bumps into what, and when. `drag`, `set`, `walk`, `key`, `evening` and `run <code>` are there as well (`--help`).

## Five patterns

**Something that finds its own way.** `way` knows the furniture as it stands now, also after somebody moved it.

```js
export default page => {
  const robot = page.draw((kit, [w, d, h]) => ({ materials: { dark: { kind: 'plastic', color: '#2b2c2e' }, lid: { kind: 'plastic', color: '#d8d6d1' } },
    parts: [kit.turned('dark', [[0, 1], [w / 2, 2], [w / 2, h - 1], [0, h - 1]]), kit.turned('lid', [[0, h - 1], [w * .38, h - 1], [w * .36, h], [0, h]])] }), { room: 'living', x: 60, y: 330 }, { name: 'robot', size: [34, 34, 9] });
  const home = robot.at;
  const button = page.button('Robot', async () => {
    button.on(true);
    for (const goal of [...page.rooms.map(r => r.id), home]) {
      const way = page.way(robot, goal, 18);
      if (way) await robot.follow(way, 30); else page.say(`It cannot get to ${goal}: less than 36 cm wide somewhere`);
    }
    button.on(false);
  });
};
```

**A door that slides.** The page leaves one panel of a sliding glass door open for good, or nobody could walk out. This puts the panel in, and it opens when somebody taps it or goes outside.

```js
export default page => {
  const door = page.openings.find(o => o.leaf), { leaf } = door;
  const panel = page.draw((kit, [w, d, h]) => ({ materials: { frame: { kind: 'painted', color: '#f7f6f2' }, glass: { kind: 'glass', color: '#eef4f2' } },
    parts: [kit.pair(s => kit.box('frame', [s * (w / 2 - 2), 0, 0], [4, h, d])), kit.box('frame', [0, 0, 0], [w - 8, 6, d]), kit.box('frame', [0, h - 5, 0], [w - 8, 5, d]), kit.box('glass', [0, 6, 0], [w - 8, h - 11, .6])] }),
    leaf, { name: 'balcony door', size: [leaf.w, 3.4, leaf.h], tap: () => slide(!open) });
  let open = false;
  const slide = to => { open = to; button.on(open); return panel.to(open ? leaf.aside : leaf, 1.2); };
  const button = page.button('Balcony door', () => { page.lookAt({ x: door.x, y: door.y, up: 115 }); slide(!open); });
  page.on('room', id => { if (id === door.to) slide(true); });
};
```

**Something they turn themselves**, with its price. What is kept decides, and one function draws it: so Undo works as well, and so does opening the page again tomorrow. The old shape stays until the new one is there, so a slider may do this all the time.

```js
export default page => {
  const width = () => page.keep('width') || 120;
  const shelf = page.draw((kit, [w, d, h]) => { const n = Math.max(1, Math.round(w / 60)); return { materials: { oak: { kind: 'oak', color: '#c9a273' } },
    parts: [kit.range(n + 1, i => kit.box('oak', [-w / 2 + 1 + i * (w - 2) / n, 0, 0], [2, h, d])), [0, .33, .66, 1].map(t => kit.box('oak', [0, t * (h - 2), 0], [w, 2, d]))] }; }, { room: 'living', x: 300, y: 380 }, { name: 'shelf', size: [width(), 30, 90] });
  const show = () => { shelf.change({ size: [width(), 30, 90] }); page.cost('shelf', { name: `Oak shelf, ${width()} cm`, price: 180 + width() * 2.4, guess: true }); };
  page.on('change', show); show();
  page.button('Shelf', () => page.card('Shelf', page.slider('Width', { min: 60, max: 240, step: 5, value: width(), unit: 'cm' }, w => page.keep('width', w))));
};
```

**A film.** One function puts everything where it is at second `t`, and gives back the words for that moment. So the visitor can stop it, draw it back, and walk round it at any moment, and you can check it: nothing in it depends on what came before.

```js
export default page => {
  const ann = page.draw({ kind: 'person', size: [50, 30, 168], color: '#8d9c86' }, 'living', { name: 'Ann' });
  const box = page.draw(kit => ({ materials: { card: { kind: 'paper', color: '#b98f62' } }, parts: [kit.box('card', [0, 0, 0], [50, 40, 35])] }), 'living', { name: 'box' });
  const way = page.way(page.me, 'sofa', 30) || [page.me, 'sofa'], { total } = page.along(way, 0);
  const film = page.film('Moving in', 10, t => {
    const p = page.along(way, page.between(t, [[0, 0], [6, total]])), a = p.turn * Math.PI / 180;
    ann.put(p);
    box.put({ x: p.x - Math.sin(a) * 38, y: p.y + Math.cos(a) * 38, turn: p.turn, up: page.between(t, [[6, 80], [7, 0]]) });
    return t < 6 ? 'She carries it in' : 'and puts it down';
  });
  page.button('Moving in', () => film.play());
};
```

What simply comes one after the other, such as a tour, needs no film: `for (const r of page.rooms) { await page.walkTo(r.id); page.say(r.name, 2); await page.wait(2); }`.

**A place that is no home.** A stage, a shop, a stand at a fair, a cabin: whatever has a size and people in front of it can be a room and items with other names. In `home.json`: a raised floor is a `box`, and what stands on it says `"on": "stage"`; `person` sets the scale and fills the seats; a scene is an arrangement (`layouts`) with its own `lights`, so all scenes are lit beforehand. Then hide what does not belong, and show what counts there:

```js
export default page => {
  page.hide('rooms', 'list', 'undo', 'evening', 'above');
  const stage = page.piece('stage'), sit = row => page.stand({ x: stage.x, y: stage.y + stage.d / 2 + 60 + row * 90, eye: 118, at: { x: stage.x, y: stage.y, up: stage.h + 80 }, wide: stage.w * 1.1 });
  page.choose(['Row 1', 'Row 5', 'Row 10'], 'Row 1', name => sit(+name.slice(4)));
  sit(1);
};
```

## Deeper

Files of your own beside it can be imported (`import { robot } from './robot.js'`); one-file pages stay one file. A shape is a plain function, so the same file can serve a piece in `home.json` (`scripts.md`), `page.draw`, and a small check of your own in Node. `document`, `window` and CSS are yours as on any page; put your elements into `document.body`, and keep clear of the corners.

`page.three` is three.js: `{THREE, scene, camera, renderer, live}`. `page.draw` also takes a mesh, a group or points you made yourself (`new THREE.Mesh(geometry, material)`, in metres, `BufferGeometry` with your own numbers, `ShaderMaterial` with your own GLSL): smoke, water, a flag, a graph in the middle of the room. What such a shader writes to `gl_FragColor` is the colour on the screen; the room's light is not in it. What makes light and movement good, and what they cost: `three.md`. Add-ons of three.js (loaders, controls, physics) are not in the page; a few lines of your own usually do, and the web's own `AudioContext` for a click. Without internet a small stand-in draws the page (`planner.drawnBy` says which): it knows the usual maths, Box, Plane and Sphere, instances, points, lines, canvas and data textures. If your part needs more than that, say so when you hand the page over.
