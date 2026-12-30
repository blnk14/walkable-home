// node tests/checks.mjs   Plants one mistake at a time in the example flat and sees whether the check names it. No browser, no web.
import { readFileSync } from 'node:fs';
import { report } from '../skills/walkable-home/scripts/check.mjs';
import { layout, prepare } from '../skills/walkable-home/assets/core.js';

const source = readFileSync(new URL('../skills/walkable-home/example/home.json', import.meta.url), 'utf8');
const item = (home, id) => home.items.find(i => i.id === id);
const flip = { id: 'flip', name: 'Other way round', why: 'Just for the test.', moves: { chair: 'out' } };

const corner = { looks: [], openings: [{ kind: 'door', room: 'living', wall: 'S', left: 20, width: 85, height: 205 }], rooms: [{ id: 'living', name: 'Living', x: 0, y: 0, w: 500, d: 400, floor: { pattern: 'plank', own: true } }], items: [
  { id: 'sofa', kind: 'sofa', room: 'living', name: 'Corner sofa', own: true, size: [290, 170, 80], chaise: 'right', wall: 'N', left: 100 },
  { id: 'table', kind: 'coffeetable', room: 'living', name: 'Table', own: true, size: [80, 50, 36], x: 210, y: 150 }] };

/* two cupboards with a gap between them, in the middle of the way from one door to the other. turned: the same room drawn the other way round */
const gap = (cm, turned) => { const swap = (o, a, b) => { const q = { ...o }; [q[a], q[b]] = [o[b], o[a]]; return q; }, side = { N: 'W', S: 'E' }, h = {
  looks: [], rooms: [{ id: 'hall', name: 'Hall', x: 0, y: 0, w: 400, d: 500, floor: { own: true } }, { id: 'bed', name: 'Bedroom', x: 0, y: -320, w: 400, d: 300, floor: { own: true } }],
  openings: [{ kind: 'door', room: 'hall', wall: 'S', left: 160, width: 85, height: 205 }, { kind: 'door', room: 'hall', wall: 'N', left: 160, width: 85, height: 205, swing: 'out' }],
  items: [-1, 1].map((k, i) => { const w = (400 - cm) / 2; return { id: 'c' + i, kind: 'box', room: 'hall', name: i ? 'Right cupboard' : 'Left cupboard', own: true, size: [w, 60, 200], x: 200 + k * (cm / 2 + w / 2), y: 250 }; }) };
  if (turned) { h.rooms = h.rooms.map(r => swap(swap(r, 'x', 'y'), 'w', 'd')); h.openings = h.openings.map(o => ({ ...o, wall: side[o.wall] })); h.items = h.items.map(i => ({ ...swap(i, 'x', 'y'), size: [i.size[1], i.size[0], i.size[2]] })); }
  return h; };
const dining = (shape, first = 45) => ({ looks: [], rooms: [{ id: 'room', name: 'Dining room', x: 0, y: 0, w: 460, d: 460, floor: { own: true } }], openings: [{ kind: 'door', room: 'room', wall: 'S', left: 10, width: 85, height: 205 }], items: [
  { id: 'table', kind: 'table', room: 'room', name: 'Table', own: true, shape, size: [120, 120, 74], x: 230, y: 230 }, { id: 'chairs', kind: 'chair', room: 'room', name: 'Chairs', own: true, size: [48, 52, 80], places: [0, 90, 180, 270].map(q => { const a = q + first; const r = 60 - 30 + 26, t = a * Math.PI / 180; return { x: 230 + Math.sin(t) * r, y: 230 - Math.cos(t) * r, turn: a }; }) }] });

const cases = [
  ['nothing wrong', h => {}, /All good/],
  ['a look for a piece that is not there', h => { h.looks[0].set.divan = '#445566'; }, /walnut.*divan/i],
  ['a look that changes nothing', h => { h.looks.push({ id: 'same', name: 'Same', why: 'Nothing.', set: {} }); }, /same.*(nothing|set)/i],
  ['a look that moves a piece that is not there', h => { h.looks[0].moves = { divan: { x: 100, y: 100 } }; }, /walnut.*moves "divan"/i],
  ['a look that stands the sofa in the armchair', h => { const a = h.items.find(i => i.kind === 'armchair'); h.looks[0].moves = { sofa: { x: a.x ?? 200, y: a.y ?? 200, face: 'S' } }; }, /look "(walnut|Walnut)/],
  ['a piece for a look that does not exist', h => { h.items.find(i => i.kind === 'sofa').only = ['velvet']; }, /"only" names "velvet"/],
  ['a piece that is only there as planned', h => { h.items.push({ id: 'stay', kind: 'vase', room: 'living', name: 'Vase', own: true, size: [12, 12, 20], x: 400, y: 200, only: ['base'] }); }, /All good/],
  ['a slab whose outline crosses itself', h => { item(h, 'chair').recipe = { materials: { oak: { kind: 'wood', color: '#b08a5e' } }, parts: [{ shape: 'slab', mat: 'oak', outline: [[-30, 0], [30, 0], [-30, 70], [30, 70]], thick: 40, plane: 'front', at: [0, 0, 0] }] }; }, /crosses itself between its points/],
  ['a sofa that disappears in a look', h => { h.looks[1].set.sofa = '#e6cdb8'; }, /clay.*disappears/],
  ['a part of the page that does not exist', h => { h.hide = ['garage']; }, /no part "garage"/],
  ['two pieces overlap', h => { item(h, 'chair').x = 200; }, /Armchair.* into|into Armchair/],
  ['a piece in a wall', h => { Object.assign(item(h, 'sofa'), { wall: undefined, x: 30, y: 200 }); }, /sofa.*into the wall/],
  ['a blocked door', h => { item(h, 'tvunit').left = 210; }, /blocks the door to Bedroom \(door 3\).* left to walk through/],
  ['something in the way of a door leaf', h => { item(h, 'bedside').places = [{ x: 45, y: 330 }]; }, /swing of the door to Living room \(door 3\)/],
  ['a room cut in two', h => { h.items.push({ id: 'wall', kind: 'box', room: 'living', name: 'Divider', own: true, size: [470, 20, 200], x: 240, y: 300 }); }, /Living room: (no way|only about \d+ cm on the way) to|cut off by furniture/],
  ['too tall for the ceiling', h => { item(h, 'plant').size = [60, 60, 300]; }, /ceiling/],
  ['a picture over a window', h => { Object.assign(item(h, 'art'), { wall: 'N', left: 150 }); }, /into the window \(window 1\)/],
  ['a picture past the end of its wall', h => { Object.assign(item(h, 'art'), { left: -30 }); }, /cm into the wall/],
  ['a table in the nook of a corner sofa is fine', h => { Object.assign(h, structuredClone(corner)); }, /All good/],
  ['the same table under the long seat is not', h => { Object.assign(h, structuredClone(corner)); item(h, 'table').x = 370; }, /Table.* into|into Table/],
  ['a lamp on a table needs no room of its own', h => { h.items.push({ id: 'small', kind: 'tablelamp', on: 'coffee', name: 'Small lamp', own: true, size: [20, 20, 30] }); }, /All good/],
  ['a window past the end of its wall', h => { h.openings[0].left = 300; }, /past the end/],
  ['a price without a link', h => { delete item(h, 'coffee').guess; }, /needs url and seen/],
  ['a price read from a screenshot is fine', h => { const c = item(h, 'coffee'); delete c.guess; Object.assign(c, { seen: '2026-12-25', shop: 'A shop', note: 'Read from your screenshot' }); }, /All good/],
  ['a room that differs from the plan', h => { h.rooms[0].plan = [510, 400]; }, /plan says/],
  ['the same id twice', h => { item(h, 'chair').id = 'sofa'; }, /used twice/],
  ['no way round the bed', h => { item(h, 'bedframe').left = 0; }, /on (one|the other) side/],
  ['a kind that does not exist', h => { item(h, 'chair').kind = 'armchiar'; }, /unknown kind/],
  ['a lamp on something missing', h => { item(h, 'tv').on = 'tvunt'; }, /could not be placed/],
  ['a finish that does not exist', h => { h.rooms[0].floor.finish = 'oak-herringbon'; }, /there is no finish "oak-herringbon"/],
  ['a drawn piece with an unknown shape', h => { item(h, 'chair').recipe = { materials: { a: { kind: 'wood' } }, parts: [{ shape: 'cone', mat: 'a', size: [1, 1, 1] }] }; }, /unknown shape "cone"/],
  ['a part that would be squashed', h => { item(h, 'chair').recipe = { materials: { a: { kind: 'wood' } }, parts: [{ shape: 'box', mat: 'a', at: [900, 0, 0], size: [10, 10, 10] }] }; }, /reaches too far/],
  ['an arrangement that moves something unknown', h => { h.layouts = [{ ...flip, moves: { piano: 'out' } }]; }, /moves "piano", which is not in items/],
  ['an arrangement that puts the chair into the sofa', h => { const s = item(h, 'sofa'); h.layouts = [{ ...flip, moves: { chair: { wall: s.wall, left: s.left ?? 60 } } }]; }, /layout "flip": .* into/],
  ['a gap of 58 cm is tight, and both sides of it are named', h => { Object.assign(h, gap(58)); }, /Hall: about 5[5-9] cm on the way to the door to Bedroom \(door 2\) \(between (Left cupboard and Right cupboard|Right cupboard and Left cupboard)\)[\s\S]*All good/],
  ['the same with the plan turned round', h => { Object.assign(h, gap(58, true)); }, /Hall: about 5[5-9] cm on the way to the door to Bedroom/],
  ['a gap of 42 cm is too narrow', h => { Object.assign(h, gap(42)); }, /FIX   Hall: only about 4[0-4] cm on the way/],
  ['a gap of 42 cm with the plan turned round', h => { Object.assign(h, gap(42, true)); }, /FIX   Hall: only about 4[0-4] cm on the way/],
  ['a gap of 80 cm is fine', h => { Object.assign(h, gap(80)); }, /All good, 0 notes/],
  ['chairs pushed under a round table are fine', h => { Object.assign(h, dining('round')); }, /All good/],
  ['four tight chairs make one note, not four', h => { Object.assign(h, dining('round', 0)); Object.assign(h.rooms[0], { w: 230, d: 230 }); h.items[0].x = h.items[0].y = 115; for (const p of h.items[1].places) { p.x -= 115; p.y -= 115; } }, /^note  Chairs \(Dining room\): 3\d cm behind all 4 chairs before the wall[^\n]*\nAll good, 1 notes/],
  ['an arrangement says how wide its ways are and what it costs', h => { h.budget = 10; h.base = { name: 'Today', why: 'The chair is in the way.' }; h.layouts = [flip]; }, /Today costs \d+ AUD, \d+ more than the budget[\s\S]*Today, Living room: .*on the way to[\s\S]*Other way round, Living room: .*on the way to[\s\S]*Other way round: \d+/],
  ['an arrangement with a name too long for a button', h => { h.layouts = [{ ...flip, name: 'The sofa in front of the window' }]; }, /long name for a button/],
  ['an arrangement that works', h => { h.layouts = [flip]; }, /Other way round, Living room.*floor free[\s\S]*All good/],
];

let missed = 0;
/* a cushion on a sofa lies on the seat, a vase on a table on its top, and "base" means the home as planned */
{ const h = JSON.parse(source), it = { room: 'living', own: true }; h.items.push({ ...it, id: 'pad', kind: 'cushion', name: 'Cushion', size: [45, 15, 45], on: 'sofa', only: ['base'] }, { ...it, id: 'pot', kind: 'vase', name: 'Pot', size: [10, 10, 15], on: 'tvunit' });
  prepare(h); const H = h, at = s => Object.fromEntries(layout(H, s).map(b => [b.id, b])), now = at({}), then = at({ look: H.looks[0].id }), ok = now.pad.up > 30 && now.pad.up < 50 && now.pot.up === now.tvunit.h && !then.pad;
  if (!ok) missed++; console.log(ok ? 'pass' : 'FAIL', 'a cushion lies on the seat, a pot on the top, "base" only as planned', ok ? '' : [now.pad?.up, now.pot?.up, !!then.pad].join(' ')); }
for (const [name, plant, want] of cases) {
  const home = JSON.parse(source), said = [];
  plant(home);
  try { report(home, line => said.push(line)); } catch (e) { said.push('CRASH ' + e.message); }
  const ok = want.test(said.join('\n'));
  if (!ok) missed++;
  console.log(ok ? 'pass' : 'FAIL', name, ok ? '' : '| ' + said.join(' | ').slice(0, 400));
}
console.log(missed ? `${missed} of ${cases.length} missed` : `all ${cases.length} right`);
process.exitCode = missed ? 1 : 0;
