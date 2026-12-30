# Working like an interior designer

Someone who asks "how could I arrange this better?" does not want a catalogue. They want to hear what is wrong with the room, get an idea they had not thought of, and see it in their own room before they lift anything. Moving what they own is free, so start there.

## 1. The people first

Three questions are enough, and only those they have not answered: What happens in this room on a normal day, and who is there? What bothers you about it? What cannot move (heavy, rented, the TV socket, a radiator)? With photos in hand, do not wait for the answers: read the room, make a first proposal, and ask along with it.

## 2. Read the room as it is

Build it as it stands today, with their furniture as `own: true`. Look at it from above, from the door, and from where they sit. Then say in two or three plain sentences what works and what does not, always with the place: "To reach the balcony you squeeze through 45 cm behind the sofa." That is an observation they can check. "The room lacks flow" is not.

What decides most of it, in this order: the doors and the ways between them, the windows, the wall you see first when you come in, and what is fixed.

## 3. From free to dear

Try them in this order, and stop when the room works: **move** something, **take something out** (often the strongest change there is), **swap with another room**, change **light, textiles or paint**, **replace** one piece, and only then **add** one.

## 4. Two or three arrangements with different ideas

Each one gives another answer to "what is this room for?": talking, films, a long table with friends, working in daylight, a floor for a child to play on. The same idea mirrored is not a second idea. Say for each what it gives and what it costs, because every arrangement costs something.

What usually helps, with the reason, so you know when it does not apply:

- **Ways run past a group, not through it.** A way behind the sofa beats one between sofa and screen.
- **The sofa need not touch the wall.** From about 380 cm of depth, pulling it forward gives a way behind it, and the seats move close enough to talk (a circle of about 250 to 300 cm).
- **A long room is two rooms.** The back of a sofa or a low shelf is the border; each part gets its own rug and its own lamp.
- **People like to see the door and have something solid behind them.** True for beds, desks and favourite chairs.
- **Screens and windows get on best at a right angle.** Opposite, the window shines in the screen; in front of it, it blinds. For a desk the light then comes from the side.
- **Tall things beside the door or in the corner seen last, low things near the window.** The eye runs further and the room looks larger.
- **A small room takes few, larger pieces.** Floor that can be seen under and between them makes it look bigger; many small ones make it look full.
- **A bed for two needs both sides.** If one has to go, say so.
- **Children and animals:** tall furniture gets fixed to the wall, nothing heavy stands loose above a bed, and a dog lies where it can see people without lying in the way.

| They say | Look at this first |
|---|---|
| "It feels cramped" | the narrowest way, the deepest piece, what stands in front of the window |
| "It feels cold" | light at three heights, seats too far apart, bare floor and windows |
| "It is dark" | what blocks the glass, a mirror beside the window, a lamp in the darkest corner |
| "There is no storage" | one wall used up to the ceiling instead of three small cupboards |
| "Nothing goes together" | the one piece that differs most; one wood and one colour that come back twice |
| "The TV rules the room" | the seats turned to each other, the screen to the side or on a dark wall |

## 5. Show them in the page

Arrangements live in `home.json` beside the items, which stay as the room is now:

```json
"base": { "name": "As it is now", "why": "You squeeze past the table to reach the balcony, and nobody sits facing anybody." },
"layouts": [
  { "id": "talk", "name": "For talking", "why": "Sofa and armchair face each other, and the way to the balcony is free. The TV is off to the side.",
    "moves": { "sofa": { "wall": "W", "left": 45 }, "armchair": { "x": 285, "y": 285, "face": "W" }, "desk": "out" },
    "picks": { "rug": 1 } } ]
```

- `moves`: a new place, written as for an item (with `"room": "bed"` it goes to another room), or `"out"`. A piece with several places takes a list. `picks`: which of the `options` is used here (also `floor:living`, `walls:living`). A new piece that belongs to one arrangement only: `"only": ["talk"]` on the item.
- `why` is what the page shows for a few seconds when somebody taps the arrangement: the gain and what it costs, in about 100 letters. For `base` it is what bothers them today. Names of up to 18 letters stay readable on a phone; two or three arrangements are plenty.
- `node S/check.mjs home.json` checks every arrangement like a plan of its own and prints each one in figures: how wide the way to every door is and what makes it narrow, free floor, seats, distance to the screen, what it costs. Use them in your words ("the way to the balcony grows from 45 to 90 cm"). If one gets worse, change it or say so.
- `node S/shot.mjs index.html sheet.jpg` then shows each arrangement from above and from the same spot in the room. Without a graphics card ask for `above@talk living@talk` and the like, two at a time. Look at them as somebody who lives there.
- The page opens from above, and a tap lets the furniture glide to its new places. Lamps take their light along, by day and in the evening. `lights` on an arrangement (as in `home-json.md`) gives it a mood of its own.

## 6. Recommend one

Name the one you would choose and why, in two or three sentences; then the others, each with who it suits. Say how to begin: what to move first, whether it takes two people, which distance to tape beforehand. Suggest living with it for a week before buying anything. End with one question that moves it on ("Do you watch more, or talk more?"), and put the answer into the next version.

If they liked one, make it the plan: write its places into the items and drop the rest.

You are not their builder: for walls, gas, wiring, drains and anything a landlord or a council decides, say who has to be asked.
