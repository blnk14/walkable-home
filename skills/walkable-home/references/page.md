# The page and its parts

The page is built from parts, like bricks. A part turns up only when this home has a use for it, and any of them can be left out, or replaced by one of your own. What follows is what usually works and why. The person's wish comes first: somebody who wants to see one sofa in one room needs almost nothing of this, and every button they have no use for makes the page harder.

## Which parts this home needs

| Part | It answers | It is there when | Leave it out when |
|---|---|---|---|
| the room itself | How does it feel to stand here? | always | |
| floor plan, "Where to?" | Where am I, and how do I get to the kitchen? | there are two rooms or more. With one room its name is only a name | they come for one spot |
| small plan, under the name | Where do I stand, and what am I looking at? | always while one walks. A tap walks to that spot | it is about one wall or one thing, or the picture should be all there is |
| from above | Does it all fit, and how does one get through? | always | it is about a wall, a picture, a colour |
| outside | How does the house look? | `outdoor` rooms, a `roof` or a described `outside` (`home-json.md`) | |
| evening | How is it after dark? | there is a lamp | light is not their question |
| looks | What if it were a different style? | you wrote `looks`, or the page can ask an assistant (`looks.md`). In a wide window they lie open, each with its three colours, and with its price if the prices differ | they know what they want |
| arrangements | What if things stood differently? | you wrote `layouts` (`advice.md`) | nothing may move |
| list and total | What is it, what does it cost, where do I get it? | always; without prices it says "List" | it is not about buying |
| swaps | This one or that one? | an item has `options` | |
| add a piece, from a photo | And with mine in it? | in the list and on the cards | the page is to be looked at, not worked on |

So: **one sofa** is one room, the sofa and its `options`, and the page opens in front of it (`start`). **A picture for the wall** is that wall, and `"hide": ["above", "list"]`. **"Nothing goes together"** is the room as it is and three `looks`; no shopping needed. **A flat from a film** is the rooms, the plan, what they own. **A new house** needs most of it. Start small: a part can join later without redoing anything.

`"hide": ["above", "evening"]` in `home.json` takes parts away; the names are `rooms` (the large plan), `name`, `map` (the small plan), `above`, `outside`, `looks`, `evening`, `list`, `total`, `undo`, `bar` (all of the views), `arrangements`, `hint`, `add`. The rest moves together by itself. A part of your own, such as a door that opens, a measuring tool, a question only they have, comes from `extend.js` (`extend.md`). Hide everything and only the room is left: then the screen is yours.

## Where things go on the screen

The home is the picture, and the picture needs the screen. What you add with `page` looks like the rest by itself, by day and in the evening. Whether it feels easy depends on what you leave out.

- **The opening picture decides.** People make up their mind before they touch anything. Stand where the fronts of the seats, daylight and the most special piece are in one picture, never behind a sofa, with nothing large closer than 1.5 m (`start` in `home.json`). A phone sees a narrow, tall slice of the same spot, so look at both and give it its own: `"phone": { "look": 215 }` inside `start`.
- **What one compares lies open, what one does once is folded away.** Looks or arrangements, evening, from above: one tap. Sizes, shops, a photo of their own: on a card.
- **Each corner has one job, and nothing is there twice.** Top left: where one is, as a name and on the small plan, and the way to the other rooms. Top right: what it costs, and Undo. At the bottom, in one bar: how one looks at the home. Beside it, on a phone above it: yours. Bottom right stays empty, because some apps put a button of their own there. So nobody has to search.
- **Little at rest.** One to three buttons of yours. What belongs together is one choice (`choose(['Audience', 'Side', 'Back'], …)`), not a row of buttons, and what is needed now and then waits in a card.
- **One thing first.** In a card one line is large, then comes the picture or the number the person came for, then what they can do. At most one button is dark (`{main: true}`): the step most people take next. If two want to be, you have not decided yet.
- **Size, weight and space make the order.** No small label above a heading, no lines between the parts, no box in a box. A gap already says that something new begins.
- **Words people would say.** A button names what happens: "Open the doors", not "Toggle". One to three words. Where a number comes from and what you assumed goes into `fold('Details', …)`.
- **Pictures over words.** Choices one can see are `tiles`, not a list of names.
- **Show what can be touched.** What reacts gets a `tap` (the mouse then shows a hand) or a label where it stands. And whatever somebody changes, Undo brings back (`keep`).

**In the hand.** The thumb reaches the lower half, so that is where one acts; the top says where one is and what it costs. A card comes from below and covers no more than the lower half: what it changes stays visible above it. One card at a time, with an X, because not everybody knows that it can be pulled down. 44 px to touch, 14 px to read. Rows of pictures run sideways, and the last one is cut off a little, so that one sees there is more.

**On a desk.** There is room, so a card stands at the side and stays open while one tries things; the view moves over to make space. The mouse shows by its pointer what can be clicked, Esc closes. Do not stretch what was made for a phone: a wide window shows more of the home, not larger buttons.

`play.mjs` finds the usual slips after every step: what lies on something else, runs off the edge, is too small or too much. Whether it is clear and calm only the picture tells you, at both sizes. If the job wants a very different screen, the corners may change; the reasons stay the same.

**Its own colours.** The controls are quiet on purpose, so that they suit any home. If a home, a shop or a stage has a colour of its own, change the page's colours from `extend.js`, one set for the day and one for `.dusk`, the evening: `--ink` words, `--soft` quieter words, `--card` ground, `--well` a quiet button, `--on` with `--off` the dark button and its words, `--here` the dot on the plan. Elements of your own take them as well: `document.head.insertAdjacentHTML('beforeend', '<style>:root{--on:#2f4a3c;--here:#2f4a3c}</style>')`. `--font` is the typeface: Instrument Sans, which comes from Google Fonts when the page opens; without internet the device's own letters step in. A home, a shop or a school with letters of its own should have them: set `--font`, and load it if it is not on every device. One family is enough, large and small make the order.
