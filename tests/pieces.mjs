// node tests/pieces.mjs   The checks for pieces somebody writes as a small script: planted mistakes must be named, sound pieces must pass, and bodies written inside out are turned round.
// No browser, no web.
import { body, solid } from '../skills/walkable-home/scripts/shapes.mjs';
import { gapWords, pokeWords } from '../skills/walkable-home/scripts/gaps.mjs';
import { kit } from '../skills/walkable-home/assets/studio/kit.js';

let failed = 0;
const say = (name, ok, more = '') => { console.log(`${ok ? 'ok ' : 'NO '} ${name}${more ? '  ' + more : ''}`); if (!ok) failed++; };

// 1. inside out or not, a body has the same volume and no open edges
const wood = { m: { kind: 'wood', color: '#aa8855' } }, { surface, mesh, loft } = kit;
const tube = way => (u, v) => { const a = u * Math.PI * 2 * way; return [Math.sin(a) * 20, v * 40, Math.cos(a) * 20]; };
const corners = [[-10, 0, -10], [10, 0, -10], [10, 0, 10], [-10, 0, 10], [-10, 20, -10], [10, 20, -10], [10, 20, 10], [-10, 20, 10]];
const sides = [[0, 1, 2, 3], [4, 7, 6, 5], [3, 2, 6, 7], [0, 4, 5, 1], [1, 5, 6, 2], [0, 3, 7, 4]];

function look(part) {
  const { pos, idx } = body({ materials: wood, parts: [part] }), edges = new Map();
  const at = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], key = i => at(i).map(v => Math.round(v * 2000)).join(' ');
  let volume = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [at(idx[t]), at(idx[t + 1]), at(idx[t + 2])], names = [key(idx[t]), key(idx[t + 1]), key(idx[t + 2])];
    volume += (a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
    if (new Set(names).size < 3) continue; // a triangle without a surface, where a round end closes
    for (let k = 0; k < 3; k++) { const e = [names[k], names[(k + 1) % 3]].sort().join('|'); edges.set(e, (edges.get(e) || 0) + 1); }
  }
  return { volume: volume * 1e6, open: [...edges.values()].filter(n => n === 1).length };
}
const pairs = [
  ['a tube with a wall', surface('m', tube(1), { nu: 24, nv: 6, roundU: true, thick: 2 }), surface('m', tube(-1), { nu: 24, nv: 6, roundU: true, thick: 2 })],
  ['a cube', mesh('m', corners, sides), mesh('m', corners, sides.map(s => [...s].reverse()))]];
for (const [name, right, wrong] of pairs) {
  const a = look(right), b = look(wrong);
  say(`${name}, also inside out`, a.volume > 0 && Math.abs(a.volume - b.volume) < 1 && !a.open && !b.open, `${a.volume.toFixed(0)} and ${b.volume.toFixed(0)} cm3`);
}
for (const ends of [0, .3, .6, 1]) { const a = look(loft('m', [[0, 5, 0, 8, 6], [0, 60, 0, 8, 6]], { ends })); say(`a loft with ends ${ends} is closed`, a.volume > 0 && !a.open); }

// 2. a leg that ends below its table top
const box = (at, size, mat = 'm') => ({ shape: 'box', mat, at, size, round: .3 });
const table = short => ({ materials: wood, parts: [box([0, 72, 0], [120, 3, 70]), ...[[-55, -30], [55, -30], [-55, 30], [55, 30]].map(([x, z], i) => box([x, 0, z], [5, i || !short ? 72.2 : 66, 5]))] });
say('a sound table passes', !gapWords(table(false)).length);
say('a leg 6 cm too short is named', gapWords(table(true)).length === 1, gapWords(table(true))[0]);

// 3. a cushion pushed through the wooden back of its chair
const chair = back => ({ materials: { ...wood, cloth: { kind: 'linen', color: '#88907a' } }, parts: [box([0, 36, 0], [60, 4, 60]), ...[[-27, -27], [27, -27], [-27, 27], [27, 27]].map(([x, z]) => box([x, 0, z], [4, 36.4, 4])), box([0, 39.6, -28], [60, 45, 3]), { shape: 'cushion', mat: 'cloth', at: [0, 40, -20 - back], size: [52, 42, 12], round: 4 }] });
say('a cushion against its back passes', !pokeWords(chair(0)).length, pokeWords(chair(0))[0] || '');
say('a cushion through its back is named', pokeWords(chair(9)).length > 0, pokeWords(chair(9))[0]);

// 4. the plain shape a quick page carries for a piece of kind "box": same outer size as the drawing, a colour for every material, and light
const kennel = { materials: { board: { kind: 'wood', color: '#b98a5a' }, felt: { kind: 'plain' }, pane: { kind: 'glass' } }, parts: [box([0, 5, 0], [70, 45, 80], 'board'), { shape: 'box', mat: 'felt', at: [0, 50, 0], size: [78, 30, 89], taper: [.05, 1] }, { shape: 'lathe', mat: 'pane', at: [0, 20, 41], profile: [[0, 0], [9, 0], [9, 2], [0, 2]] }] };
const light = solid(kennel), raw = t => { const b = Buffer.from(t, 'base64'); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }, lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9];
for (const [, , points] of light) new Int16Array(raw(points)).forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v / 20); hi[i % 3] = Math.max(hi[i % 3], v / 20); });
const exact = body(kennel), off = Math.max(...[0, 1, 2].map(k => Math.max(Math.abs(lo[k] - exact.lo[k] * 100), Math.abs(hi[k] - exact.hi[k] * 100))));
say('a doghouse keeps its size in a quick page', off < .3, `${off.toFixed(2)} cm off`);
say('and its materials', light.map(q => q[0]).join() === 'wood,paint,glass' && light.every(q => /^#[0-9a-f]{6}$/i.test(q[1])), light.map(q => q[0] + ' ' + q[1]).join(', '));
say('and stays light', JSON.stringify(light).length < 9000, `${(JSON.stringify(light).length / 1024).toFixed(1)} KB`);

console.log(failed ? `${failed} failed` : 'All sound');
process.exitCode = failed ? 1 : 0;
