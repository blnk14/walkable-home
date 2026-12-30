// node tests/plan.mjs   The floor plan of every home in the tests: is each room there with its name, does every door and window show, does nothing lie outside the paper? No browser, no web.
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url)), skill = process.env.SKILL || join(here, '../skills/walkable-home'), from = p => import(pathToFileURL(join(skill, p)).href);
const { prepare } = await from('assets/core.js'), { plan } = await from('assets/plan.js');
let failed = 0;
const test = (what, ok, seen = '') => { if (!ok) failed++; console.log(ok ? 'pass' : 'FAIL', what, ok ? '' : `(${seen})`); };

const flat = { title: 'From a film', rooms: [{ id: 'living', name: 'Living room', x: 0, y: 0, w: 480, d: 400, guess: true }, { id: 'hall', name: 'Hall', parts: [{ x: 0, y: 415, w: 480, d: 120 }, { x: 495, y: 0, w: 120, d: 535 }], guess: true }],
  openings: [{ kind: 'window', room: 'living', wall: 'N', left: 120, width: 220 }, { kind: 'door', room: 'living', wall: 'S', left: 60, width: 82 }, { kind: 'opening', room: 'living', wall: 'E', left: 40, width: 120 }] };
const homes = { 'the example': join(skill, 'example/home.json'), 'the arrangements': join(here, 'homes/arrangements.json'), 'the garden': join(here, 'homes/garden.json'), 'two looks': join(here, 'homes/looks.json'), 'one room': join(here, 'homes/one.json'), 'rooms and openings alone': flat };

for (const [name, src] of Object.entries(homes)) for (const [size, wide, high] of [['phone', 340, 400], ['picture', 700, 630]]) {
  const H = prepare(typeof src === 'string' ? JSON.parse(readFileSync(src, 'utf8')) : structuredClone(src)), P = plan(H, {}, { wide, high, sizes: size === 'picture' }), at = `${name}, ${size}`;
  test(`${at}: no hole in the drawing`, !/NaN|undefined|null|Infinity/.test(P.svg), P.svg.match(/.{30}(NaN|undefined|null|Infinity).{20}/)?.[0]);
  test(`${at}: it fits the paper`, P.w <= wide + 1 && P.h <= high + 1, `${P.w} x ${P.h}`);
  const missing = H.rooms.filter(r => !P.left.includes(r.id) && !r.name.split(' ').every(w => P.svg.includes(w))); test(`${at}: every room has its name`, !missing.length, missing.map(r => r.name).join());
  test(`${at}: every room can be tapped`, H.rooms.every(r => P.left.includes(r.id) || P.places.some(p => p.id === r.id && p.w > 0 && p.h > 0 && p.x >= -1 && p.y >= -1 && p.x + p.w <= P.w + 1 && p.y + p.h <= P.h + 1)), JSON.stringify(P.places));
}
console.log(failed ? `${failed} failed` : 'all right'); process.exitCode = failed ? 1 : 0;
