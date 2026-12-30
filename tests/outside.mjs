// node tests/outside.mjs   Is the house closed? Shoots rays at made-up houses from all sides and from above, one per centimetre.
// A ray that reaches a room before it meets a wall, a window or the roof has found a gap. No browser, no web.
import { prepare } from '../skills/walkable-home/assets/core.js';
import { shell } from '../skills/walkable-home/assets/studio/room.js';
import { buildTree, tracer } from '../skills/walkable-home/scripts/rays.mjs';

const oak = { name: 'Oak', pattern: 'plank', own: true };
const room = (id, x, y, w, d, more = {}) => ({ id, name: id, x, y, w, d, floor: oak, ...more });
const door = (at, wall, left) => ({ kind: 'door', room: at, wall, left, width: 90, height: 205 });
const window = (at, wall, left) => ({ kind: 'window', room: at, wall, left, width: 160, sill: 90, height: 120 });
const house = (shape, rooms, openings, more = {}) => ({ title: 'Test', currency: 'AUD', ceiling: 260, style: { outside: '#e8e2d6', roof: { shape, pitch: 25, overhang: 45, color: '#5b6266' } }, rooms, openings, items: [], ...more });

const wings = [room('main', 0, 0, 1200, 600), room('north', 0, -420, 500, 400), room('south', 500, 620, 500, 400), room('annex', 1220, 0, 300, 600)];
const ways = [door('main', 'N', 100), door('main', 'E', 100), door('main', 'S', 300), window('main', 'W', 200), window('main', 'S', 930), window('north', 'N', 150), window('south', 'E', 120)];
const thin = [room('main', 0, 0, 1200, 600), room('north', 0, -412, 500, 400), room('south', 500, 612, 500, 400), { id: 'corner', name: 'corner', floor: oak, parts: [{ x: 1212, y: 0, w: 300, d: 600 }, { x: 1012, y: 600, w: 300, d: 300 }] }];
const steps = [room('low', 0, 0, 500, 400, { ceiling: 240 }), room('hall', 520, 0, 400, 700, { ceiling: 420 }), room('side', 940, 200, 350, 500, { ceiling: 250 })];

const houses = {
  'gables with wings': house('gable', wings, ways),
  'hips with wings': house('hip', wings, ways),
  'one slope': house('skillion', wings, ways),
  'flat roof': house('flat', wings, ways),
  'thin walls and an L': house('gable', thin, ways, { wall: 12 }),
  'two heights': house('gable', steps, [door('hall', 'W', 100), door('hall', 'E', 100), window('low', 'S', 100)]),
};

let failed = 0, seed = 7;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647; // never exactly along a seam between two triangles
for (const [name, home] of Object.entries(houses)) {
  const H = prepare(structuredClone(home)), built = shell(H), triangles = [], what = [];
  for (const p of built.parts) for (let i = 0; i < p.idx.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => p.pos.slice(p.idx[i + k] * 3, p.idx[i + k] * 3 + 3));
    triangles.push(...a, ...b.map((v, k) => v - a[k]), ...c.map((v, k) => v - a[k])); what.push(p.mat);
  }
  const cast = tracer(buildTree(Float64Array.from(triangles))), W = (H.wall || 20) / 100;
  const boxes = H.rooms.flatMap(r => (r.parts || [r]).map(q => [q.x / 100, q.y / 100, (q.x + q.w) / 100, (q.y + q.d) / 100]));
  const [x0, z0, x1, z1] = [0, 1, 2, 3].map(k => (k < 2 ? Math.min : Math.max)(...boxes.map(b => b[k])));
  const gaps = [], look = (from, to, step, shoot) => { for (let u = from; u < to; u += step) shoot(Math.min(to - 1e-4, u + step * random())); };

  // from the four sides, at three heights: the first thing must stand before the room behind it begins
  for (const y of [.3, 1.2, 2.2]) for (const [along, sign] of [[0, 1], [0, -1], [1, 1], [1, -1]]) {
    const [lo, hi] = along ? [x0, x1] : [z0, z1], start = sign > 0 ? (along ? z0 : x0) - 3 : (along ? z1 : x1) + 3;
    look(lo, hi, .01, u => {
      const ahead = boxes.filter(b => u > b[along ? 0 : 1] && u < b[along ? 2 : 3]).map(b => sign * ((along ? [b[1], b[3]] : [b[0], b[2]])[sign > 0 ? 0 : 1] - start));
      if (!ahead.length) return;
      const hit = along ? cast(u, y, start, 0, 0, sign, 99) : cast(start, y, u, sign, 0, 0, 99);
      if (hit.tri < 0 || hit.t > Math.min(...ahead) - .02) gaps.push(`${along ? 'x' : 'y'} ${(u * 100).toFixed(0)} cm, ${y * 100} cm up, seen from ${along ? (sign > 0 ? 'N' : 'S') : (sign > 0 ? 'W' : 'E')}`);
    });
  }
  // from above: the first thing must be the roof
  for (const b of boxes) look(b[0] - W, b[2] + W, .04, x => look(b[1] - W, b[3] + W, .04, z => { const hit = cast(x, 20, z, 0, -1, 0, 40); if (hit.tri < 0 || !/^(roof|eaves)$/.test(what[hit.tri])) gaps.push(`from above at ${(x * 100).toFixed(0)}, ${(z * 100).toFixed(0)}: ${hit.tri < 0 ? 'nothing' : what[hit.tri]}`); }));

  const open = gaps.length > 5; // a single ray that slips through a seam is rounding, a real gap lets dozens in
  if (open) failed++;
  console.log(open ? 'FAIL' : 'pass', name, open ? `| ${gaps.length} rays got in, for example ${gaps[0]}; ${gaps[gaps.length >> 1]}` : '');
}
console.log(failed ? `${failed} of ${Object.keys(houses).length} houses are open` : `all ${Object.keys(houses).length} houses are closed`);
process.exitCode = failed ? 1 : 0;
