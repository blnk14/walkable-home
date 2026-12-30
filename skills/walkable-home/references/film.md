# A film and pictures to pass on

The page is for the person who decides. A film is for everybody else: the partner on the train, the parents, the builder's group chat. They will not open a 3D page, but they watch 30 seconds. So ask what the film is for before you make it: a family that wants to see the new home, a room to sell or let, two ideas to choose between. That decides what is in it and what is left out.

```
node S/film.mjs index.html look.jpg                  # the route on one sheet, in under a minute
node S/film.mjs index.html film.mp4 pictures/        # the film, and still pictures without buttons
```

Without a route the script proposes one that fits what the home has (outside, main room, something from close by, a walk to the next room, looks, evening, from above) and writes it as `film.json`. That is a first draft, the way `--draft` is one for the page. Look at the sheet, then make it yours: `--route film.json`.

`--tall` is for phones and stories, wide for a laptop or a television. The film is an ordinary MP4 without sound; music is easily added in any phone's video app, with a song they have the rights to. Nothing leaves the computer. It takes minutes, so run it in the background, and only when the home itself is done. In chat apps there is usually no graphics card: then offer the pictures, or the sheet.

## What makes it good

These are reasons, not rules. If they want something loud, quick or strange, give them that.

- **One idea carries it.** Know what they should say afterwards ("that window seat!"). Begin with the picture that makes one want to see more; it is also the still that chat apps show. End on what they should remember, or with the whole from above.
- **Move like a person with time.** A body walks at 0.6 to 1 metre a second and looks where it goes. Slower feels expensive, faster feels like a game. The eye stands at about 150 cm, lower for things from close by.
- **One movement per shot.** Glide ahead, or slide to the side past something near, or come closer with the lens. Two at once make people dizzy. Something close at the edge of the picture shows depth when the camera slides.
- **Do what a camera in a real house cannot.** Stay in the same spot while the sofa changes, day turns into evening, one arrangement becomes another. Rise until the home is its own floor plan. That is the reason to film a drawing; once or twice is enough, more is a trick.
- **Vary near and far.** Wide, close, a walk, wide. After three rooms in a row that look alike people stop watching. Leave out rooms that have nothing to say.
- **Short.** 20 to 40 seconds for a home, 10 to 15 for a room. 3 to 6 seconds a shot, longer only on foot.
- **Few words.** A room's name or a price where it helps, never two things to read at once. No address and no names unless they ask: a film travels further than one thinks.

Then look at the sheet as a stranger would: does every shot show something? Is a lamp or a wall in the way at the end? The script says when the camera goes through a thing or a wall, rushes, or turns too fast. It cannot say when a shot is dull.

Say where it goes on that this is a drawing, if anybody could take it for a photo: in an advert for a home above all.

## The route

`{ "fade": 0.5, "shots": [ … ] }`. Places are cm on the plan, as in `home.json`, `[x, y]` or `[x, y, height]`. `fade` is how long one shot blends into the next; 0 cuts.

**Where the camera is**, one of:

| | |
|---|---|
| `"go": [[300, 600], [340, 480]]` | a line, or a curve through more places. One place: it stands. `"go": "living"`: a glide at that room's best spot |
| `"walk": ["living", [890, 460]]` | on foot, round the furniture and through the doors. Rooms or places |
| `"outside": {"turn": [-16, 8], "high": [6, 10], "far": [1.1, 0.9]}` | round the house: degrees round it, degrees up, how far (1 fits the picture) |
| `"above": {"turn": [-10, 14], "high": [84, 58]}` | the same from above, with the ceilings off |

**Where it looks:** `"see"` is the id of a piece, a place, or `"ahead"`; a list goes from one to the next: `["ahead", "ahead", "sofa"]`. `"lens": [62, 50]` comes slowly closer (60 is normal, 40 shows a thing, over 70 bends a room). `"eye": 110` is another height for the whole shot. `"seconds"`. `"even": true` moves without swelling and fading.

**What the home shows:** `"evening": true`, `"wear"` (id of a look), `"layout"` (id of an arrangement), `"pick": {"sofa": 1}` (swaps, as in `shot.mjs`), `"words"`. Each shot starts from the home as it is planned.

**What changes on the way:** `"then": [{"at": 0.4, "evening": true}, {"at": 0.7, "pick": {"sofa": 2}, "words": "In green"}]`. The camera goes on as if nothing had happened, and only the home changes.

`"picture": true` also makes a still of the middle of this shot for the folder of pictures, `"picture": 0.9` one of its end. Without any, every shot gives one.

What `extend.js` moves by itself goes on moving in the film. If a home needs a film this cannot make, the page can be driven picture by picture: `planner.hold = true` stops its clock, `planner.roll(1/30, 8)` draws the next one, and `film.mjs` shows how the rest is done.
