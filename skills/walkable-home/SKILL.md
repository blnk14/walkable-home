---
name: walkable-home
description: Turns a floor plan, taped sizes, photos or a video into a 3D home people walk through in the browser on a phone or laptop, furnished with real products and things they already own. Everything can be clicked, swapped, moved and taken out while the cost follows, and it can be turned into a walk-through film and pictures to send round. Use it whenever someone wants to see, furnish, rearrange, redecorate or plan a room, flat, house, facade or garden; asks how to lay out a room better, what an interior designer would change, or whether a sofa, bed or table fits; wants to try furniture, finishes or their own painting before buying or drilling; wants a promo video or renders of a home that is only planned; sends a product link or photo of a piece and wonders how it would look at home; or wants to see one object such as a doghouse at its real size. Not only for homes: a stage, a shop, a stand at a fair, and things in it that open, move or answer a question. Use it even if they never say "3D".
license: MIT
compatibility: For any assistant that can run programs. Needs Node 18 or newer, nothing to install. Pictures, films and stills from a video also need Chrome, Edge or Chromium on the computer. Prices need web access, the scripts' own or the assistant's.
---

# Walkable home

Somebody wants to know how a place will feel before they spend money on it or lift the sofa. You describe it in one file, `home.json`; the scripts turn that into one page with the walking, light, furniture, swapping, undo, list and total already working. So your effort goes where only you can add something: reading the space right, choosing well, and making it a room somebody would love.

`S` below is this skill's `scripts` folder.

## Your tools, layer by layer

Go down only as far as the wish needs. Each layer leaves the ones above it working.

| Layer | It says | You write | Guide |
|---|---|---|---|
| `home.json` | what there is, where, what it costs | facts | `home-json.md` |
| a script for a thing | how one thing looks | 15 to 40 lines per piece | `scripts.md` |
| `looks` and `layouts` in it | the same home in other styles, the same furniture in other places | 5 to 10 lines each | `looks.md`, `advice.md` |
| `extend.js` | what things do, and everything the page cannot do yet: doors that open, a robot on its round, a film of how something is done, the view from one seat, a measuring tool, a game | a few dozen lines of JavaScript | `extend.md` |
| three.js | your own meshes, shaders and light, inside `extend.js` or as a page of your own | whatever you can write | `three.md` |

**The page itself is made of parts too:** floor plan, looks, evening, outside, list and so on. Each turns up only when this home has a use for it, and any can be left out or replaced (`page.md`). A page for one sofa should feel as if it had been made for one sofa.

The page in `assets/` is finished and tested, and three.js draws it. Put what is new beside it instead of changing it: then nothing you try can break the walking, and the next version of the skill still fits. The light of the rooms is worked out once by a script and kept, because three.js does not bounce light around a room by itself. That is the ready way, not the only one: `three.md` says what matters about light and speed, so you can do it differently where this home asks for it.

## What they came for

Do as much as the question needs and no more: one wall for a painting, one room for a sofa, the whole flat for a move.

| They want | So you make | Read as well |
|---|---|---|
| To see, furnish or renovate a home | its rooms and openings, with real products and what they keep | `design.md` |
| A better arrangement, or an interior designer's view | the room as it is, then two or three arrangements to flip between, and advice | `advice.md` |
| Another style, or they don't know what they like | the home as it is, and two to four looks to flip between; no shopping needed for a first idea | `looks.md` |
| To know whether one thing fits and suits (a link, a screenshot, a photo of it) | just that room with the thing in it, and as swaps the other sizes or versions it comes in | `own-things.md` |
| Their own picture on a wall, or something unusual: a doghouse, a piano, an aquarium | the spot where it goes. One thing can also stand alone on a patch of lawn | `own-things.md` |
| The outside: facade, roof, terrace, garden | the walls, openings and roof of the house, and the outdoor rooms round it | `own-things.md` |
| The home they live in, from photos or a video | its rooms, with everything in them as pieces that can be moved and swapped | `photos.md` |
| Something to send round: a short film with music that ends on the floor plan, pictures of the home for people who will not open a 3D page | the page first, then a film of it with a route you choose | `film.md` |
| Something the page does not do: a thing that opens or moves, a question only this home has, a place that is no home | the place as usual, and an `extend.js` that does it | `extend.md` |

`references/home-json.md` is always needed: it has the words for `home.json`.

## Ask first, once, in one message

Ask only what changes your work and is not already answered. Often one question is enough. Usually:

1. **What is there to go by?** A plan with sizes, a tape, photos, or a video. With photos or video also one real length, and which furniture stays.
2. **How much detail?** Describe it by what they get, and recommend one:
   - **Quick**: plain shapes and simple light. For trying layouts and sizes; a small page, soonest done.
   - **Detailed** (recommend this): real daylight and lamplight worked out for their rooms, true materials, reflections. For deciding what to buy.
   - **Showpiece**: the same, and you also draw the main pieces and the built-in joinery one by one. For a room they want to fall in love with, or to show others; it takes you clearly longer.
3. **What should it feel like, what may it cost, and in which country do they shop?** A word, a picture or a thing they love is enough. The country decides currency and shops; often it is clear from a link or a price they wrote.

If they are in a hurry or it is clear from the request, go with `detailed`, say so in a line, and start. The level is one word in the file, so it can be changed later without losing anything.

## How to think about it

These are reasons, not rules. Where a room gives you a better reason, follow the room and say why.

- **True before beautiful.** People will buy from this. Sizes, products and prices are real or marked as a guess. One invented price makes the whole list worthless.
- **One idea per room.** Decide in one sentence what this room is about: the view, a long table, a green wall behind the bed. Let one thing be the first the eye lands on, and let the rest support it. A room full of nice things and no idea looks like a catalogue.
- **Rooms are for moving through.** Picture getting up from the sofa, opening the oven, carrying washing to the bed. Every distance follows from a body doing something.
- **Light makes the mood.** Daylight comes from one side, so place things to catch it. After dark a room lives from several small pools of warm light at different heights; one lamp in the middle of the ceiling flattens it.
- **Few materials, used again.** Colour and wood that come back twice look chosen, once looks like an accident. Interest comes from texture and contrast (rough beside smooth, dark beside light) more than from more colours.
- **Start from what they have.** Moving is free, and what they own is part of them. Suggest buying only what moving cannot solve.
- **Swaps should be real choices.** An option that differs in character, size or price helps someone decide. Three grey sofas do not.
- **Spend effort where eyes go.** What stands in the first view, and what costs most, deserves the most care.
- **The home is the screen.** The page keeps its own buttons to the edges. Whatever you add stays as quiet: one main thing at a time, pictures before words, small print folded away. Take away what this person has no use for (`page.md`).

`references/design.md` has the usual distances and sizes with their reasons, and what makes a drawn room look real. Read it before you place furniture; for quick layouts skim it, and for a job that is only about the outside leave it.

## The way there

1. **Space.** Write down rooms and openings. If the plan prints sizes, use those, not pixels. If only a size or two is missing, assume the usual one (door 82 x 204, sill 90, ceiling 240), say so and ask for it along the way; `photos.md` is for homes you know only from pictures. `node S/plan.mjs home.json plan.jpg` draws the floor plan from rooms and openings alone: with several rooms, or when you had to guess, show it before you go on ("Is this your flat?"). A wrong door costs a sentence now and an hour later.
2. **Draft.** Write `home.json` with furniture as plain sizes, then `node S/build.mjs home.json index.html --level quick`. It names what overlaps, blocks a door or is hard to walk past, in centimetres. Settle the layout now: you then know which sizes you are shopping for.
3. **Shop**, if anything is to be bought. This takes the most time of all, so know the sizes first and ask for everything at once.
   `node S/shop.mjs --shelf AU sofa armchair rug floor-lamp --find "green|oak"` opens whole shelves of shops that let scripts in and prints price and link of each piece in seconds, for most countries (`--help` has the words). Good for what is plain anyway: bed, shelves, lamps, curtains. A room from one shop is no idea, though: spend your searching on the two or three pieces that make the room, and on shops of that country with a character of their own (`--help` names some that let scripts in).
   `node S/shop.mjs URL URL ...`, all links in one call, prints name, price, stock and sizes. On a category page it prints the product links, and `--find "lamp|light"` narrows them. When a product comes in several sizes it lists the price of each and the link to use. Look at the picture and name it prints: a price can be per box, per pair, or for another colour, and shops mix up depth and height.
   `node S/shop.mjs --photos photos.jpg URL URL ...` puts the shops' photos on one sheet, for your eyes only: colours, shape, pattern. It does not go in the page. If you cannot get at any photo, draw from the words on the shop's page (material, colour, legs, arms) and tell them which pieces you have not seen.
   Opening shop pages in a browser costs you far more. Many shops turn scripts away. That is their right, so take another for your own picks. Give the main pieces two or three `options`.
4. **Build and look.** `node S/build.mjs home.json index.html --draft` until it says "All good"; notes are judgement calls. The first detailed build works out the light and keeps it beside `home.json`; later builds reuse it as long as walls, finishes and lamps stay. `--draft` leaves out the first view, which makes the page open at once and takes half a minute to paint: that belongs in the last build. Then
   `node S/shot.mjs index.html sheet.jpg living living-3 living-evening above` (without names it picks a set, `--phone` for a phone; each room has four directions; a home with an outside also has `outside`, `outside-2` to `-4` and `outside-high`; `living@talk` shows the arrangement `talk`; `at:120,300,90` stands at that spot of the plan and looks east, for the corner nothing else shows; `"from:120,300,150>240,310,70"` looks from one place at another, such as down on a table). Any script tells its words with `--help`. With a graphics card opening the page takes the time and each picture little, so ask for all you want to see in one call. Without one, as in most chat apps, a picture takes 10 to 30 seconds: ask for one or two.
   `node S/shot.mjs index.html swaps.jpg --options` draws every piece and swap on its own; `node S/look.mjs home.json sofa lamp:1` draws just the ones you name, in seconds and without building the page (`:1` is the first swap); `--pick sofa=1,table=2` shows the room with those swaps in it (also `floor:living=1`, `walls:living=1`, `outside:house=1`, `roof:house=1`, `door:1=1`).
   Look as if you had never seen it: what do I notice first, and is that the idea? What is the weakest thing in the picture? Fix that, then look again. Compare each piece with the shop's photo, if you have one: is it recognisably that product?
   Most things need no drawing of your own. The words of their kind (`home-json.md`: an open shelf on dark posts, an arc lamp with a cloth shade, a table on two panels, a twig in a frame) get you there in a line, and `look.mjs` shows it in seconds.
   Then the pieces everybody looks at, the sofa, the dining chairs, the big lamp, what they own themselves: a small script each, laid over the shop's photos and tuned by the computer until it is that product (`references/scripts.md`). For `detailed` the two or three that count, for a showpiece all that stand out, joinery too.
   Walking, swapping and undo are tested already; you need not test them. What you wrote in `extend.js` you do: `node S/play.mjs index.html play.jpg "press Doors" "film 2"` uses the page like a visitor and shows every step.
5. **Hand over.** Build once more without `--draft` and take one last sheet. Then give them the page itself. It is one file of 1 to 2.5 MB: pass on the file, never retype or paste its code. If your app can publish a page privately, do that with `index.html`: it is the easy way onto a phone. (In Claude that is an artifact. Declare `sample` with images and web search for it if your tools allow that: then the page itself can turn a photo into a piece, "From a photo", on the account of whoever looks at it. Everywhere else the page hands over the question to copy into any chat, and takes the answer back.) Otherwise put the file where they can download it, and say that an iPhone opens it only from a web link. The page fetches three.js from the internet when it opens, and the shop links need it too. A detailed page still opens without: a small stand-in then draws the same rooms.
   Say in a few lines: the total, how much of it is a guess, what you assumed, what did not fit, and which sizes to tape before buying. Keep `home.json`: later wishes are small edits there. If others should see it as well, offer a short film with music or a few pictures (`film.md`): they open on any phone, without an assistant. The page's "Copy my changes" button gives the person's own swaps and moves as text to paste back to you.

## Where you are working

The scripts say it when something is missing. What to do then:

- **Scripts have no internet** (usual in chat apps): open product pages with your own web tools, and build `detailed`. It brings a stand-in along that draws your pictures there; visitors get three.js, which looks nearly the same. A quick page only has three.js, so it stays empty without internet.
- **No browser for pictures:** the check still finds what overlaps, floats or blocks. Take extra care with sizes and colours, say that you have not seen the page yourself, and ask for a screenshot.
- **No Node, no way to run scripts:** then this skill cannot build the page. Say so, and help with the layout and sizes in words.
- **Films cannot be sent everywhere.** Photos do just as well.

## Honest prices and private homes

- A price goes in only if you saw it on the product page: `price`, `url`, `seen` (the date). Anything else gets `"guess": true`, and the page shows that. Members-only price: use the price everyone pays, put the other in `note`. If a size is not on the page, choose another piece or say so in `note`.
- Before buying weeks later: `node S/shop.mjs --check home.json --write` opens every link again, tells what changed, and renews the date on what did not.
- Plans, photos and videos show someone's private home. They stay on this computer: do not upload them or use them in a search. Keep address and names out of the file and the title unless they ask. The page holds only what is in `home.json`, and their own pictures if you put some on a wall: tell them that whoever gets the page sees those.

## References

| Read | when |
|---|---|
| `references/home-json.md` | always, before writing `home.json` |
| `references/design.md` | before placing furniture |
| `references/advice.md` | they ask for ideas, a better layout, or what you would change |
| `references/own-things.md` | they bring a link, screenshot or photo of a thing, a picture for the wall, something unusual, or want the outside |
| `references/photos.md` | there are photos or a video of the rooms, or a size is missing |
| `references/looks.md` | they want another style, or cannot say what they like |
| `references/page.md` | before the last build: which parts this page needs, and whenever you add something to the screen |
| `references/film.md` | they want a video, a promo or pictures to send to somebody |
| `references/extend.md` | something has to move, open, answer, explain or play, or the place is no home |
| `references/scripts.md` | a piece must be recognised: a product from a link or photo, something they own, the main pieces of a showpiece |
| `references/shapes.md` | you draw a piece yourself: all shapes, their words, and the materials |
