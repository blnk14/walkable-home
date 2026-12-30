# What makes a room work, and look real

Numbers are what usually works, in cm, with the reason. Know the reason and you can bend the number.

## Distances

| Where | Usual | Because |
|---|---|---|
| Main way through | 80 to 90, at least 70 | two people pass, or one with a basket |
| Sofa to coffee table | 35 to 50 | reach your cup, still get out |
| Behind a dining chair | 75, 90 if people walk there | the chair slides back about 45 with someone in it |
| Per person at a table | 60 wide | elbows |
| Between kitchen bench and island | 100 to 120 | an open dishwasher is 60 deep and someone passes |
| At a desk | 80 to 90 for the chair, top 120 to 160 wide and 60 to 80 deep | the chair rolls back; two screens need the width |
| Beside a bed | 60, 50 on a second side | making it, and getting up in the dark |
| In front of a wardrobe | 80 to 90, 60 for sliding doors | the door plus you |
| Sofa to TV | 1.2 to 1.6 times the picture's diagonal | fills the view without turning the head |
| In front of basin and toilet | 60 to 75 | bending |

## Size and height

- **Rug:** big enough that at least the front legs of all seats stand on it. A small rug makes the group look adrift. For a three-seater that means about 230 or more along the sofa.
- **Seat and table:** coffee table about as high as the seat or a little lower; dining table 28 to 32 above the chair seat; stools 25 to 30 under the bench.
- **Pictures:** on a free wall, middle around 145 to 155, eye height. Over a sofa the sofa decides: bottom edge 15 to 25 above its back, centred on the sofa and not on the wall. About two thirds of its width looks best; a smaller picture they love goes there all the same, with a second one or a lamp beside it if it looks lost.
- **Lamp over a table:** its underside 70 to 80 above the top: lights faces, blocks nobody.
- **Curtains:** from near the ceiling to the floor and wider than the window. They make it look taller, and the glass stays free.
- **Scale:** one big piece calms a room, many small ones make it restless. Leave some wall empty on purpose.

## Light

Three kinds, at three heights: something general, something to work or read by, something low that only makes it pleasant. Put a lamp where the evening picture is dark, not where the ceiling plan is symmetrical. In a detailed home the lamps in the file are what lights it: a dark corner in the picture is a dark corner in the plan.

## Materials

Start from what cannot change (the floor, the view, what they keep) and choose what flatters it. One main wood, perhaps a second clearly darker or lighter; two near-equal woods look like a mistake. One metal per room. One colour with some courage, used in at least two places. Something living.

A bathroom needs an idea as much as a living room does: one tile with real colour, pattern or shape in the place you see first, calm around it, and tap, mirror and light that belong together.

## What makes a drawn room look real

- **Thickness.** Benchtops, curtains, table edges and rugs have one. Paper-thin things give it away first.
- **Things rest on things.** A picture hangs on a wall, a lamp stands on a table, a rug lies under legs.
- **Small unevenness.** Cushions lean, books differ in height, chairs stand a few degrees off (`turn`).
- **Dressed, not only furnished.** People choose the room that looks lived in, even over one with better light. So before you call a room done: a picture or a pair about two thirds as wide as the sofa below it, something on each table (a bowl, two books, a vase), cushions that do not match, a throw. Three good ones beat ten.
- **Something to look at in each direction,** including the wall behind you and the view into the next room.

When a picture looks wrong and you cannot say why, check in this order: size of the main piece against the door, one light level everywhere, too many small things, two whites that do not match.

## From "something is off" to what to change

People say how it feels. The trade has a word for the cause, and the word leads to the setting. Think in the middle column, talk to them in the first. Big words by themselves ("photorealistic", "ray traced", "8K") change nothing here: the bounced light is worked out anyway, and what helps is one named cause and one thing moved.

| They say, or you see | The trade calls it | Look at |
|---|---|---|
| Flat, like a computer game | no key light, too little contrast | `sun`, so that daylight crosses the room from one side; in the evening several lamps in place of one |
| A cave, a dead corner | no fill, little bounced light | a low lamp there, or a paler rug, wall or floor to throw light back |
| Like a hotel or an office | one layer of light; it needs general, task and accent light | a reading lamp, a strip in a shelf (`lights`), and a weaker ceiling lamp (`light: 0.5`) |
| Cold, or too orange | colour temperature | `lightColor`, much the same for all lamps in one room |
| Like plastic | roughness, and texture at the wrong scale | the right `material`; in a script of your own `rough`, and grain or weave in its real size |
| Like cardboard or a toy | no bevel, no thickness, proportions | soft edges and real thickness (`shapes.md`), and the size once more against the product page |
| It floats | no contact shadow, so usually no contact | `up`, `on`, and what `check.mjs` says about gaps |
| Muddy, everything runs together | value contrast, undertone | the sofa clearly lighter or darker than the wall behind it; whites and woods either the same or clearly different |
| The room looks stretched or huge | focal length, eye height | the picture, not the room: stand further back and take a smaller `lens` (60 is normal, over 70 bends a room) |

If they use such words themselves, take them exactly: somebody who asks for a wall washer or a shadow gap knows what they want to see.

## Showpiece

Build in what an architect would draw: a full-height wall of joinery instead of loose cupboards, a panelled or stone wall behind the main piece, a hidden strip of light (`lights`) washing down it, a bench that runs through under the window. Draw those as items with a `recipe`. One or two such moves per home; the rest stays quiet so they count.
