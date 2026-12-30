# Walkable home

**A floor plan, a few taped sizes or some photos go in. A home you can walk through in your browser comes out.**

![The living room of a made-up house, with every piece ready to be swapped](docs/living.jpg)

[**Walk through the demo**](https://blnk14.github.io/walkable-home/demo/) · [**Watch the film**](https://blnk14.github.io/walkable-home/docs/film.mp4) · [Get it](#get-it) · [What to ask](#what-to-ask) · [How true is it?](#how-true-is-it)

Walkable home is a *skill*: a folder of instructions and scripts for an AI assistant. It follows the open [Agent Skills](https://agentskills.io) format, so it is not tied to one of them: Claude, Codex, Gemini CLI, Cursor, GitHub Copilot or another that can run programs. You talk about your home, the assistant builds one web page, and that page works on a phone and on a laptop:

- **Tap a sofa and swap it** for another real one, with its price and a link to the shop.
- **Move things, take them out, undo.** The total follows.
- **Flip between arrangements** of the same room, each with its reason, like advice from an interior designer.
- **Change the whole style with one tap,** and let the assistant make a new one from a few words or a picture you like.
- **Find your way on a real floor plan.** From a film of your flat the assistant draws its best guess first and asks whether it is right.
- **Try what you own or made yourself:** your armchair from a photo, your painting on the wall.
- **Go outside:** cladding, roof, terrace, plants, even a doghouse.
- **Send it round as a film.** Under a minute through the home, with music: close-ups, one style becoming another, evening falling, and at the end the furnished house turns into its floor plan. Still pictures too. The music is worked out by the computer, so nobody else has rights to it, or use a song of your own. For everybody who would rather watch than walk. The film needs Chrome or Edge on the computer where the assistant works.
- **Make it do something:** wardrobe doors that open, a robot vacuum that shows where it gets stuck, a film of moving day. The assistant writes that part for you. It works for a stage, a shop or a stand at a fair as well.

There is nothing to sign up for, no server and no tracking. The page is one file, and it belongs to you.

| ![](docs/arrange.jpg) | ![](docs/painting.jpg) | ![](docs/outside.jpg) |
|---|---|---|
| Same furniture, another idea | Your own painting, before you drill | The outside, with other cladding and roofs |

## What to ask

Write as you would to a friend. For example:

> Here is our floor plan. Can you furnish it for about $15,000? Warm and simple, we have two small children.

> Our living room doesn't work. It is 5.2 x 3.6 m, the door is on the short side, the balcony opposite. What would you change?

> Would this sofa fit under our window? (link) The wall is 3.4 m long and the sill is 80 cm high.

> I painted this, it is 100 x 70 cm. How would it look over the sofa, and in which frame? (photo)

> These are photos of our flat. The long wall in the living room is 4.62 m. Is there room for a desk?

> What would our house look like in dark green with a light roof, and where could the dog's house go? (photos)

> Make a short film of it for my parents. Start outside, show the living room in the evening, and put calm music under it.

> Our school stage is 8 x 5 m. What do people see from the tenth row, and does every piece of the set fit through the side door?

## Get it

### Try it with any assistant

Give an assistant that can run programs the link and your wish in one message. It fetches the folder and follows it, nothing gets installed:

> Use the skill at https://github.com/blnk14/walkable-home and make me a bedroom I can walk through, 3.6 x 3.2 m, door on a short side, window opposite.

### Install it: Codex, Gemini CLI, Cursor, GitHub Copilot, Claude Code and others

With the [GitHub command line](https://cli.github.com/manual/gh_skill_install), version 2.90 or newer:

```
gh skill install blnk14/walkable-home walkable-home --agent codex --scope user
```

Put `gemini-cli`, `cursor`, `github-copilot`, `claude-code` or another name in place of `codex`. Or copy the folder `skills/walkable-home` yourself to where your tool looks for skills; for many of them that is `~/.agents/skills/`.

Claude Code can also take it as a plugin:

```
/plugin marketplace add blnk14/walkable-home
/plugin install walkable-home@walkable-home
```

### The Claude app, in the browser or on the desktop

1. In Settings, under Capabilities, switch on **Code execution and file creation**.
2. Download [`walkable-home.zip`](https://github.com/blnk14/walkable-home/releases/latest/download/walkable-home.zip). Do not unpack it.
3. Under **Customize**, open **Skills**, press **+**, then **Create skill** and **Upload a skill**, and choose the ZIP.
4. Start a new chat and ask for your home.

Skills work on every Claude plan. ([Anthropic's guide](https://support.claude.com/en/articles/12512180-use-skills-in-claude))

### ChatGPT

Some work and school plans can [upload a skill](https://help.openai.com/en/articles/20001066-skills-in-chatgpt) as well. We have not tried it there.

### What it needs

[Node](https://nodejs.org) 18 or newer, on your computer or in the assistant's own workspace (the Claude app has it). Nothing else gets installed. If there is a Chrome, Edge or Chromium, the assistant can look at its own work before it shows you.

## Do you need it?

A good assistant can write a room in 3D without any skill, and the result can look very good. We compared, with Claude: the same small living room, once with the skill and once without, with two other Claudes as judges who were not told which was which. Without the skill won the first round, and after repairs it came out even, one vote each. So for one room to look at, just ask.

The skill is worth it when the page has to be *used*:

- **More than one room.** Doors, ways between rooms, a floor plan, the outside.
- **Things to buy.** Prices seen in a shop and dated, sizes that are checked against doors and walls, a total that follows.
- **Changing your mind.** Swaps, arrangements and styles on one tap, undo, and small edits days later.
- **Light that is worked out** for your windows and lamps, and a page that still opens on an ordinary phone.
- **A film with music and pictures** to send to people who don't use an assistant.
- **Time.** The assistant spends it on your home, not on writing a 3D page once more.

It is a starting point, not a cage. The guides give reasons rather than rules, every part of the page can be left out or replaced, and your assistant can write its own three.js wherever it knows better.

## How long does it take?

One living room with real products and prices took about 20 minutes, a whole house about 40, a change afterwards a few minutes. That was with Claude Opus 5.6, one try each, so take it as a rough guide.

**You do not need the highest effort level.** Medium is enough: on high the same room took longer and looked about as good. Most of the time goes into choosing products, so a budget, a country and a picture of what you like make it quicker.

## How true is it?

- **Sizes.** What you tape is exact. From photos plus one taped length, the rooms in our tests came out within 1 or 2 cm. Those were made-up rooms where we knew the answer; a real, furnished home will be less exact. So tape what has to fit.
- **Prices.** A price counts only if it was seen on the shop's page, and it carries that date. Everything else says "est.", and the total tells how much of it is estimated.
- **Looks.** Furniture is drawn from its size, shape, colour and material. You will recognise it, but it is not a photo. The page never contains pictures from shops.
- **Light** is worked out from your windows and lamps. It gives the right impression; it is not a lighting plan.
- **Not a builder.** It checks doors, ways and distances between furniture. It knows nothing about structure, wiring or what a council allows.

Not possible yet: stairs and two storeys inside, sloping ceilings, round walls.

## Your home stays yours

Plans, photos and films stay with you and your assistant. The skill tells it not to upload them anywhere or to use them in a search. The finished page holds the rooms, the furniture and the pictures you put on a wall, and sends none of it anywhere; it only fetches three.js and a typeface when it opens. Your changes are kept only in your own browser. Before you share the page, remember that it shows how you live.

## Tested with

| Where | State |
|---|---|
| Claude Code on Windows, Node 24, Chrome and Edge | used for all of this |
| The finished page on a phone, opened from claude.ai | opens and works for one tester |
| The film | made on Windows with Chrome, with music |
| Mac and Linux | the automatic tests pass there, a small film included. Nobody has worked with it there yet |
| Claude in the browser and in the app, Safari, Firefox | not tried yet |
| Codex, Gemini CLI, Cursor, Copilot, ChatGPT | not tried yet. Tell us how it went |

## How it works

The assistant writes one file, `home.json`: rooms, doors, windows, furniture, prices. `scripts/build.mjs` checks it (what overlaps, what blocks a door, what is hard to walk past), works out the light, and packs everything into one HTML page. The page is drawn with [three.js](https://threejs.org), which it fetches when it opens; without internet a small stand-in in the page draws the same rooms. A film is drawn picture by picture and encoded by the browser on your computer; its music is computed from notes, without any recording.

| Folder | What |
|---|---|
| `skills/walkable-home/` | the skill: `SKILL.md`, guides in `references/`, scripts, and the page's code in `assets/` |
| `demo/` | the made-up house from the demo, with its plan and its `home.json` |
| `tests/` | `node tests/all.mjs` plants mistakes and uses the page like a visitor |

## Take part

Tried it on your own home? Open an issue and tell what went wrong, best with your `home.json` if you don't mind sharing it. Changes are welcome too: `AGENTS.md` says how the pieces fit together, for people and for their assistants.

## Licence

[MIT](LICENSE): use it, change it, share it, also commercially. Parts of the stand-in follow three.js, which is MIT as well (`skills/walkable-home/assets/engine-licence.txt`).

Shop and product names belong to their owners. This project is not connected to any shop, and not made by Anthropic.
