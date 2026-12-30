// node tests/measure.mjs [homes]   Sizes from photos: made-up pairs of rooms whose true size is known, "photographed" with a phone's wide lens,
// marked a few pixels wrong as people and assistants do, and measured with one taped wall in the first room only.
import { measure } from '../skills/walkable-home/scripts/measure.mjs';

let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const wobble = () => Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
const minus = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); };

const WIDE = 13, W = 4032, H = 3024, FOCAL = W * WIDE / 34.61, PIXELS_OFF = 4, SKIRTING = 0.012;

/** Four photos from the corners and two straight at a wall, as the guide asks for. */
function photograph({ a, b, h, door }) {
  const corners = [[0, b], [a, b], [a, 0], [0, 0]];
  const onWall = (wall, along, z) => ({ A: [along, b, z], B: [a, b - along, z], C: [a - along, 0, z], D: [0, along, z] })[wall];
  const inside = c => [c[0] + Math.sign(a / 2 - c[0]) * SKIRTING, c[1] + Math.sign(b / 2 - c[1]) * SKIRTING];
  const spots = {};
  corners.forEach((c, i) => { spots[`c${i + 1}.ceil`] = [...c, h]; spots[`c${i + 1}.floor`] = [...inside(c), 0]; });
  for (const [name, side, top] of [['tl', 0, 1], ['tr', 1, 1], ['br', 1, 0], ['bl', 0, 0]]) spots['door.' + name] = onWall(door.wall, door.at[side], top ? door.h : 0);

  const shots = corners.map((c, i) => [
    [c[0] + Math.sign(a / 2 - c[0]) * (.35 + .3 * random()), c[1] + Math.sign(b / 2 - c[1]) * (.35 + .3 * random()), 1.4 + .25 * random()],
    [corners[(i + 2) % 4][0] + wobble() * .3, corners[(i + 2) % 4][1] + wobble() * .3, 1]]);
  shots.push([[a * (.4 + .2 * random()), .3 + .2 * random(), 1.5], [a / 2, b, 1.2]], [[.3 + .2 * random(), b * (.4 + .2 * random()), 1.5], [a, b / 2, 1.2]]);

  return shots.map(([eye, aim], n) => {
    const ahead = unit(minus(aim, eye)), right = unit(cross(ahead, [0, 0, 1])), down = cross(ahead, right);
    const see = p => {
      const d = minus(p, eye), z = dot(d, ahead); if (z < .3) return null;
      const x = W / 2 + FOCAL * dot(d, right) / z, y = H / 2 + FOCAL * dot(d, down) / z;
      return x > 20 && x < W - 20 && y > 20 && y < H - 20 ? [x + wobble() * PIXELS_OFF, y + wobble() * PIXELS_OFF] : null;
    };
    const points = {}, lines = {};
    for (const [name, p] of Object.entries(spots)) { const q = see(p); if (q) points[name] = q; }
    for (let w = 0; w < 4; w++) for (const [edge, z] of [['ceil', h], ['floor', 0]]) {
      const from = z ? corners[w] : inside(corners[w]), to = z ? corners[(w + 1) % 4] : inside(corners[(w + 1) % 4]), seen = [];
      for (let t = .05; t < 1; t += .05) { const q = see([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, z]); if (q) seen.push(q); }
      if (seen.length > 5) lines['ABCD'[w] + '.' + edge] = [seen[1], seen[seen.length >> 1], seen.at(-2)];
    }
    return { file: n + '.jpg', size: [W, H], lens: 'wide', focal35: WIDE, points, lines };
  });
}

function size(room, photos, known) {
  const { x } = measure({ photos: structuredClone(photos), rects: { door: { wall: room.door.wall, on_floor: true } }, known, skirting: SKIRTING * 100 });
  return { off: 100 * Math.max(Math.abs(x[0] - room.a), Math.abs(x[1] - room.b)), height: x[2] * 100 };
}

let failed = 0;
for (let n = 0, homes = +process.argv[2] || 4; n < homes; n++) {
  const h = 2.45 + random() * .25, wide = .78 + random() * .08, high = 2 + random() * .08;
  const first = { a: 4 + random() * 1.6, b: 3.4 + random() * 1.2, h, door: { wall: 'B', at: [1, 1 + wide], h: high } };
  const next = { a: 3 + random() * 1.2, b: 2.8 + random(), h, door: { wall: 'D', at: [.6, .6 + wide], h: high } };
  const one = size(first, photograph(first), { 'A.length': first.a * 100 });
  const two = size(next, photograph(next), { height: one.height });
  const ok = one.off < 2.5 && two.off < 4;
  if (!ok) failed++;
  console.log(ok ? 'pass' : 'FAIL', `home ${n + 1}: taped room off by ${one.off.toFixed(1)} cm, the room next to it by ${two.off.toFixed(1)} cm`);
}
console.log(failed ? failed + ' failed' : 'all right');
process.exitCode = failed ? 1 : 0;
