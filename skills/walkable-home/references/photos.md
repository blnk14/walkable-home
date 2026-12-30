# From photos or a video of a real room

Two different jobs. Photos are good at **what is there and what it looks like**. They are bad at **how big it is**: a doll's house and a house give the same picture. So take the look from the pictures and at least one length from a tape.

## What to ask for

- 4 to 6 photos: from near each corner towards the opposite one (0.5x lens if the phone has it), plus **two straight ones with a whole wall in them from corner to corner, one long wall and one short**. Those two tie the corners together: without them the sizes cannot be settled, however well you mark. Whole furniture in view, and the photos as the phone took them, not cropped or straightened. Or a slow video, 20 to 40 seconds: walk round the edge of the room and film towards the opposite side, tilted down a little so the floor, the rug and the table are in the picture. Turning on one spot in the middle hides what stands next to you: in a test that was the one piece that came out 16 cm wrong.
- **One length with a tape, the longest wall they can reach.** Better: length, width, ceiling height, and each window and door. That takes about five minutes and is more exact than anything below.
- Which pieces stay, and which they would like to change.

You cannot watch a video directly: `node S/frames.mjs walk.mp4 stills` picks the sharpest stills and puts them on one sheet (`--n 32` for more). Mark 5 to 8 of them that overlap: at least one towards each corner, and those that show the furniture best. Film counts as one `lens` name for all stills, without `focal35`. A video shows more corners, it does not bring a scale either. A room-scanning app (iPhone Pro and some others) is a good shortcut if they have one: use its sizes, and still tape what has to fit.

## Their floor plan, as you understand it

People who send a film rarely have a plan, and they see at once whether yours is right. So before you furnish anything, draw your best guess and ask.

1. Go through the stills in the order they were filmed and write down how one gets from room to room: which door leads where, on which side the windows are, what one sees through an open door. That order is the plan; the sizes come after it.
2. Put the rooms into `home.json` with sizes judged from what you know: a bed is 200 long, a kitchen unit 60 wide, a door about 80, a tile often 30 or 60. Rooms that share a wall must line up along it. What nobody filmed is left out, or a room called "Not seen". Mark each such room `"guess": true`.
3. `node S/plan.mjs home.json plan.jpg` draws it as an architect would, with walls, doors, windows and sizes, in a second or two. It needs only rooms and openings.
4. Show it: "This is how I understand your flat. Is anything the wrong way round? And how long is the living room wall with the window?" One length makes all of it right: scale everything by it, then take `guess` away where you now know.

The same drawing is "Where to?" in the finished page.

## Which way to get the sizes

| They give you | Do | Good enough for |
|---|---|---|
| All sizes by tape or plan | use them | buying, after a last check of the tight spots |
| One taped length and photos | mark corners, `measure.mjs` (below) | looks, layout, most furniture. In tests typically 1 cm off with perfect rooms, expect 2 to 5 in real ones, sometimes 10 |
| Photos only | judge by eye from several known things at once (seat height 42 to 46, bench 90 to 92, mattress widths, TV diagonal), and say it is an estimate | the look only. Expect 5 to 15 cm off, sometimes far more |

Never take the scale from one "standard" door: doors differ by up to 30 cm, and in a test that made a room 68 cm too short. If you had to estimate, set `"measured": false` where you can, write it in `note`, and tell the person which one length would settle it. Say "looks right", not "fits".

### Marking corners

Write `picks.json` and run `node S/measure.mjs picks.json check.jpg`. Stand in the room, face one wall and call it A; turning right come B, C, D. Corner 1 is the left end of A, 2 the right end of A, 3 the right end of B, 4 the right end of C.

```json
{ "photos": [
    { "file": "photo-1.jpg", "lens": "wide", "focal35": 13,
      "points": { "c1.ceil": [412, 208], "c2.floor": [1310, 890], "door.tl": [700, 300], "door.br": [820, 760] },
      "lines":  { "A.ceil": [[500, 215], [1200, 160]], "c1.edge": [[415, 500]] } } ],
  "rects": { "door": { "wall": "B", "on_floor": true }, "window": { "wall": "A" } },
  "known": { "A.length": 437 }, "skirting": 1.2 }
```

- One `picks.json` per room. Points are pixels in the full picture. `cN.ceil`; `cN.floor` is the foot of the skirting, where it stands on the floor. Its upper edge is 6 to 15 cm higher: marked by mistake, it made a whole test room 6 cm too low. Foot hidden? Leave the point out. `lines` are any points on a long edge whose ends are hidden: `A.ceil`, `B.floor`, `c1.edge` (upright). `rects`: `tl tr bl br` as seen from inside, in the plane of the wall: where the flat frame on the wall ends and the opening begins. Not the door itself or the window's own frame; they sit deeper in the wall and look smaller (in a test, a door 10 cm too narrow). A framed print works as well as a window, and ties photos of a blank wall together.
- `focal35`: read from the photo file if it is in there. Otherwise usually 13 for the 0.5x lens, 24 to 26 for 1x. Leave it out if unknown; the script then starts from 26 and finds it from the marks, also for film.
- Decide first which corner each photo shows; most mistakes happen there. Two or three wide photos that share an edge or a door are enough for the room. Any photo used for furniture needs its own hold: two corners, or a corner and a door, window or picture frame, plus points on long edges. The script names photos with too few. Enlarge the area around a corner to read it to a few pixels.
- `"folder"` = where the photos are, if not beside `picks.json`. `"room"` = the room's id, `"A"` = which wall of your plan wall A is (N if left out).
- `node S/zoom.mjs photo.jpg zoom.jpg 412,208 1310,890` enlarges those spots with a ruler in pixels, so corners can be read exactly; `--strong` for white wall against white ceiling.
- "NOT SETTLED" means exactly that: the marks agree, but so would another size. Ask for the photo or the length it names.
- It prints sizes in cm, the worst marks, and a picture with the found edges drawn in. If those lines do not lie on the real edges, a mark is wrong. Correct the worst and run it again; when it says the sizes no longer move, stop. Rectangular rooms only.

It takes you a few minutes per room. When the person can tape the four sizes, ask for that instead; marking a photo is then still worth it for the furniture.

### A whole flat

One room at a time, then join them at their doors.

1. Measure the room with the taped wall. For the next room put the ceiling height that came out into `known`: `{ "height": 254.6 }`. In tests with perfect rooms that carried the scale through with less than 1 cm of error. It only holds where the ceiling is the same; bathrooms and halls are often lower, so there use the shared door's height (`"door.height"`), or ask for one more length.
2. Ask for the floor plan from the advert or the lease, even one without sizes: it shows how the rooms lie, which photos cannot. No plan: a door seen from both sides ties two rooms together.
3. Leave the thickness of the wall between two rooms: usually 10 to 15 cm inside a flat. If the rooms then do not add up along a shared outside wall, one of them is wrong; find out which before you go on.
4. An open plan or an L is not one rectangle: tape it, or measure the part that is one and judge the rest.
5. Start with the room they care about. A hall or a store room can stay a plain box with a door.

### Placing the furniture with the same marks

Add `things` to a photo in `picks.json`, and the script says where they are, in the coordinates of `home.json`:

```json
"things": { "sofa.left": [395, 1004], "sofa.right": [818, 798], "rug.nw@floor": [1193, 893], "table.edge@41": [610, 850], "print.tl@C": [479, 445] }
```

- The same point in two photos, taken from different sides, is enough by itself. Seen in one photo, say what it lies on: `@floor`, `@41` (that many cm up), `@C` (flat on that wall).
- Choose points that are really the same spot in both: the foot of a leg, the corner of a rug, the corner of a table top. The rounded edge of a sofa arm is not. For round things (a pot, a stool, a lamp) mark the middle of the foot `@floor` and judge the width from something beside it.
- Points with the same first name get their distances printed (that is the width and depth), and which wall they are nearest to, with the `left` you need for an item on that wall. Expect a few cm of error, more near the rim of a wide photo. Real products come in round sizes, so 158 x 230 is a 160 x 230 rug.

## Making the furniture theirs

Goal: when they open the page they recognise their own room, and every piece in it can be clicked, moved, taken out or swapped.

1. **List** everything in the pictures, piece by piece, and in how many photos you see it. Go round the walls, then the middle, then what hangs and what lies. Count chairs. Mirrors and dark screens show things twice.
2. **Kind, colour, material, shape** for each. The brand and model do not matter; do not guess them. Give it a name they would use: "blue velvet sofa". Take colours from a spot in even light, not in sun or shadow, and correct for a yellow or blue cast by comparing with something white.
3. **Size and place.** With `things` as above. Without marks, compare with things of known size at the same distance; height is easiest against the door, the sill, the skirting. Check that things which touch or line up in the photo do so in the plan.
4. **Write** it as an item with `own: true`, no price. It counts as nothing in the total. If size is only judged, `"measured": false`.
5. **Draw** the two or three most characteristic pieces with a script of their own (`scripts.md`: it is laid over the photo and tuned until it agrees); the rest from kind and details.
6. **Make it swappable:** give the pieces they want to change, or the main three if they did not say, two or three real products as `options` that would fit the same place. Without shopping, an option can also be another arrangement or a `guess`.
7. **Compare:** `node S/shot.mjs index.html beside.jpg --photos cameras-living.json` puts each photo next to your room seen from exactly the same spot (`measure.mjs` writes that file, one per room; with more than four photos add `--only 1,2,3,4`). Without marks, use a view like `at:60,70,135,90`: x, y, direction, height of the picture in degrees; x and y count from the top left of the whole plan, not of the room. The first thing that looks different is the next thing to fix. Then tell them what you could not see, and ask them to correct what is wrong; they will spot it at once.
