# Looks: the same home in another style

A look changes colours, materials, products and, if you want, places in the whole home with one tap, and the total follows. It is the quickest answer to "I don't know what I like": people cannot describe a style, but they know at once which of three they want to live in. You can write one in a minute, because it is a few lines on top of what is there.

```json
"look": { "name": "Oak and linen", "why": "As it is planned: light, calm, easy to live with." },
"looks": [
  { "id": "olive", "name": "Walnut and olive", "why": "Darker wood and a green sofa. Warm in the evening.",
    "tones": { "wood": "#6b4a35", "metal": "#2b2925" },
    "set": { "walls": "#e4ddcf", "floor": { "name": "Smoked oak", "pattern": "plank", "color": "#8a6a4d" },
             "sofa": 2, "rug": "#b9ad94", "kind:cushion": "#8b4a34", "walls:bed": "#5f6a55" } } ]
```

- `look` names what `home.json` already describes. `looks` are the others, two to four of them. Names up to 20 letters; `why` is one sentence: what one will feel, and the catch if there is one.
- `tones` gives all wood and all metal indoors one tone, also in pieces you drew yourself. That alone makes half a look.
- `set` says what else changes. **Key:** a piece's `id`, `kind:sofa` (all of them), `floor` or `walls` (every room but tiled ones), `floor:bed`, `walls:bed`, `outside`, `roof`, `door:1`. **Value:** the number or the name of one of its `options`; a colour; a floor or wall as in `home-json.md`; `"out"`; or an object with what differs (`{"color": "#2f4a3c", "material": "velvet"}`). A whole piece of its own with `name`, `price`, `url`, `size` and `recipe` works too.
- `moves` stands pieces elsewhere in this look, `{"sofa": { "wall": "W", "left": 60 }, "lamp": { "x": 430, "y": 60 } }`, places as for an item. `"only": ["olive"]` on an item brings a piece that is there in this look alone, `["base"]` one that is only there as planned. Do it in the main room for at least one look: a sofa on the other wall is what people remember, and looks that only swap colours feel like one design with filters. Other pictures on the wall and other things on the table help as much. If the best spot to see it from moves too, give the look a `start` of its own, as in `home.json`. While one of the `layouts` is on, its places count and those of the look wait. The check goes through every look as through the plan itself.
- **Prices stay honest.** An option you saw in a shop keeps its price. The same product in a colour you made up becomes a guess by itself. So for what they may really buy, find the options first and let the looks choose among them.
- What the person changes in a look stays with that look, and what they took out stays out.

## What makes a set of looks good

- **Each one is an idea, not a tint.** Say it in a sentence before you pick a colour: "a small hotel in Milan", "a house by the sea, without shells", "everything calm but one red chair". If two answer to the same sentence, drop one.
- **Far enough apart to choose.** One light, one dark, one with colour is a better set than three beiges. One may be further than they dared to ask.
- **The big faces first:** floor, walls, sofa, bed, rug, curtains. Someone must see at a glance that it changed. Small things change only if they now fight with the rest.
- **Few colours in each:** a calm ground, a second one for the large pieces, one accent in two or three small places. One wood, one metal.
- **Light against dark.** A sofa in the colour of its wall or rug disappears. `check.mjs` says when they are too close, and also what each look costs and how many things it changes.
- **What is dear to change** (kitchen, bath, stone) stays, unless it is what they came for. What they own stays in every look.

`node S/shot.mjs index.html looks.jpg living@olive bed@olive` shows a room in a look; without names the sheet has the main room in all of them. Look at each as if you had to move in. The last build also takes a small picture of every look for the page's own card, which takes 10 to 15 seconds per look.

## The visitor makes one

In a wide window the names of up to five looks lie open at the top, one tap each. On a phone, or beside `layouts`, the button "Looks" opens them as pictures with what each costs more or less. When the page can ask an assistant itself (so far only as an artifact in Claude) the button is there without any `looks`. "A look of your own" takes a few words or a picture of a room they like. The assistant answers with the same few lines, the page puts them on, takes a picture of the room and keeps the look beside yours. Everywhere else the question can be copied into any chat and the answer pasted back. "Copy my changes" hands such a look to you, ready for `looks` in `home.json`.
