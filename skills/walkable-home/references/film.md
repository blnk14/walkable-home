# A film and pictures to pass on

The page is for the person who decides. A film is for everybody else: the partner on the train, the parents, the builder's group chat. They will not open a 3D page, but they watch 30 seconds. So ask what the film is for before you make it: a family that wants to see the new home, a room to sell or let, two ideas to choose between. That decides what is in it and what is left out.

```
node S/film.mjs index.html look.jpg                  # the route on one sheet, in under a minute
node S/film.mjs index.html film.mp4 pictures/        # the film, and still pictures without buttons
```

Without a route the script proposes one that fits what the home has (arrive, main room, close-ups, a walk to the next room, looks, evening falls, and the home becomes its own floor plan) and writes it as `film.json`. That is a first draft, the way `--draft` is one for the page. Look at the sheet, then make it yours: `--route film.json`.

`--tall` is for phones and stories, wide for a laptop or a television. The film is an ordinary MP4 with music (see below). Nothing leaves the computer. It takes minutes, so run it in the background, and only when the home itself is done. In chat apps there is usually no graphics card: then offer the pictures, or the sheet.

## What makes it good

These are reasons, not rules. If they want something loud, quick or strange, give them that.

- **One sentence carries it,** and the shots follow from it: "one day at the water", "from the street to the best chair in the house". A tour of all rooms is a list, and lists are dull. Leave out rooms that have nothing to say.
- **Begin with a wish, end with an idea.** First the picture that makes one want to be there; it is also the still that chat apps show. Last the home from above that turns into its floor plan: now they know where everything is. If evening has fallen before, let it stay (`"evening": true`): the lit rooms in the dark are the better picture, and nobody wonders why the sun is back.
- **Something happens.** A camera that only glides past still rooms bores after the third one. Let a door open, a cover slide away, a fire burn, the evening come. `extend.js` can move things, and they go on moving in the film.
- **Far, near, near, far.** A whole room, then the tap, the edge of the table, the lamp, then a whole room again. Close-ups are where expensive looks expensive: a long lens (`"lens": 32`), one thing sharp and the rest soft (`"blur": 1.4`), half as long as the wide shots.
- **Light plays a part.** Low sun across a floor, then the same room at night from the very same spot. That one change, with the camera going on as if nothing had happened, is the strongest moment a drawn home has. Use it once, where the music is fullest.
- **Slow, and one movement at a time.** A body walks at 0.6 to 1 metre a second; slower feels expensive, faster feels like a game. Glide ahead, or slide past something near, or come closer with the lens. Keep walls upright: stand at 110 to 130 cm and look straight ahead, do not look down.
- **Cuts fall on the music.** Blend between wide shots, cut straight to close-ups (`"fade": 0`). Hold the last picture two seconds longer than feels right.
- **Leave space.** Few words, one line at a time, nothing over a busy part of the picture. No effects, no logo, no caption that says what one sees. No address and no names unless they ask: a film travels further than one thinks.
- **Short.** 30 to 60 seconds for a home, 10 to 20 for a room.

## Music

Three tracks come with the skill. The computer works them out from notes when it makes the film, exactly as long as the film is, fullest where evening falls, with an ending on the last picture. There is no recording in them, so nobody else has rights to them.

| `--music` | |
|---|---|
| `tide` | slow felt piano and strings. Used if nothing is said |
| `evening` | soft lounge with keys, bass and brushes |
| `morning` | light plucked strings, a little quicker |
| `song.mp3` | their own (mp3, m4a, wav, ogg). `--from 30` starts it 30 seconds in, `--bpm 92` says how fast it is |
| `none` | silent |

```
node S/film.mjs film.mp4 --music song.mp3            # another song under a film that is done: seconds, nothing is drawn again
node S/music.mjs evening 45 evening.wav              # only the music, to listen to it first
```

You cannot hear it, so let them choose. If they want something else, a song of theirs is quicker than explaining. Ask whether they have the right to use it before the film goes anywhere public; for the family chat it hardly matters, and apps mute known songs. A track of your own is a few lines in `TRACKS` in `scripts/music.mjs`: speed, chords and a tune, written as notes.

Then look at the sheet as a stranger would: does every shot show something? Is a lamp or a wall in the way at the end? The script says when the camera goes through a thing or a wall, rushes, or turns too fast. It cannot say when a shot is dull.

Say where it goes on that this is a drawing, if anybody could take it for a photo: in an advert for a home above all.

## The route

`{ "fade": 0.5, "music": "tide", "shots": [ … ] }`. Places are cm on the plan, as in `home.json`, `[x, y]` or `[x, y, height]`. `fade` is how long one shot blends into the next; 0 cuts. A shot can have its own `"fade"`, for how it begins.

**How long:** `"seconds": 5`, or `"bars": 1.5`, counted in the music, so that every shot begins on the beat. A bar is 3.6 s in `tide`, 2.9 s in `evening`, 2.4 s in `morning`; for a song of their own say `--bpm`.

**Where the camera is**, one of:

| | |
|---|---|
| `"go": [[300, 600], [340, 480]]` | a line, or a curve through more places. One place: it stands. `"go": "living"`: a glide at that room's best spot |
| `"walk": ["living", [890, 460]]` | on foot, round the furniture and through the doors. Rooms or places |
| `"outside": {"turn": [-16, 8], "high": [6, 10], "far": [1.1, 0.9]}` | round the house: degrees round it, degrees up, how far (1 fits the picture) |
| `"above": {"turn": [-10, 14], "high": [84, 58]}` | the same from above, with the ceilings off |
| `"plan": true` | rises until it looks straight down on the furnished home, then the garden becomes paper and the home its floor plan, with names and sizes, in exactly the same place. Needs 6 seconds or more, 9 to read it. `"plan": {"turn": -20, "high": 40}` starts from elsewhere |

**Where it looks:** `"see"` is the id of a piece, a place, or `"ahead"`; a list goes from one to the next: `["ahead", "ahead", "sofa"]`. `"lens": [62, 50]` comes slowly closer (60 is normal, 40 shows a thing, over 70 bends a room). `"eye": 110` is another height for the whole shot. `"blur": 1.4` opens the lens (in cm): what the camera looks at is sharp, the rest is soft; it takes three times as long to draw. `"even": true` moves without swelling and fading.

**What the home shows:** `"evening": true`, `"wear"` (id of a look), `"layout"` (id of an arrangement), `"pick": {"sofa": 1}` (swaps, as in `shot.mjs`), `"words"`. Each shot starts from the home as it is planned.

**What changes on the way:** `"then": [{"at": 0.4, "evening": true}, {"at": 0.7, "pick": {"sofa": 2}, "words": "In green"}]`. The camera goes on as if nothing had happened, and only the home changes.

`"picture": true` also makes a still of the middle of this shot for the folder of pictures, `"picture": 0.9` one of its end, `"picture": [0.4, 1]` both: on a `"plan"` shot that is the furnished plan and the drawn one. Without any, every shot gives one.

What `extend.js` moves by itself goes on moving in the film. If a home needs a film this cannot make, the page can be driven picture by picture: `planner.hold = true` stops its clock, `planner.roll(1/30, 8)` draws the next one, and `film.mjs` shows how the rest is done.
