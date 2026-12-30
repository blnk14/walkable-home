// node tests/film.mjs   The film: does the camera go where the route says, does it notice walls and furniture, and does a real video come out that a browser can play?
import { readFileSync, writeFileSync, existsSync, rmSync, mkdirSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url)), skill = process.env.SKILL || join(here, '../skills/walkable-home'), out = join(here, 'out');
const { poses, trouble } = await import(pathToFileURL(join(skill, 'scripts/route.mjs')).href);
let failed = 0; const test = (what, ok, seen = '') => { if (!ok) failed++; console.log(ok ? 'pass' : 'FAIL', 'film: ' + what, ok ? '' : `(${seen})`); };
mkdirSync(out, { recursive: true });

// two rooms with a door between them and a sofa in the first, without any browser
const C = { H: { wall: 20, ceiling: 240, rooms: [{ id: 'a', x: 0, y: 0, w: 400, d: 400 }, { id: 'b', x: 420, y: 0, w: 300, d: 400 }] }, ops: [{ ax: 'y', a: 150, b: 240, at: 400, far: 420, lo: 0, hi: 204, kind: 'door' }], boxes: [{ id: 'sofa', kind: 'sofa', x: 200, y: 340, t: 0, w: 200, d: 90, h: 80, up: 0 }], views: { a: [200, 60, 180], b: [450, 60, 135] }, way: async () => [[3.6, 1.95], [4.6, 1.95], [6, 3]] };
const said = async s => { const A = await poses(C, s, 30); return [A, trouble(C, s, A, 30).join(' | ')]; };
{ const [A, t] = await said({ go: [[100, 100], [100, 200]], see: ['sofa'], seconds: 3 }); test('as many cameras as pictures, from the first place to the last', A.length === 90 && Math.abs(A[0][1] - 1) < .01 && Math.abs(A.at(-1)[1] - 2) < .01, A.length); test('it looks at the sofa', A.every(p => { const d = Math.atan2(-(2 - p[0]), -(3.4 - p[1])); return Math.abs(Math.cos(d - p[3]) - 1) < .01; })); test('nothing to say about a calm shot', t === '', t); }
test('it says when it goes through the sofa', /through "sofa"/.test((await said({ go: [[200, 200, 50], [200, 390, 50]], seconds: 4 }))[1]));
test('it says when it goes through a wall', /through a wall/.test((await said({ go: [[200, 60], [600, 60]], seconds: 6 }))[1]));
{ const [, t] = await said({ walk: ['a', 'b'], see: 'ahead', seconds: 9 }); test('through the door is fine', !/wall/.test(t), t); }
test('it says when it rushes', /rushed/.test((await said({ go: [[50, 60], [350, 60]], seconds: 1 }))[1]));

// a real page, small and short, so that it is done in seconds
const page = join(out, 'film.html'), run = (script, ...a) => { const r = spawnSync(process.execPath, [join(skill, 'scripts', script), ...a], { encoding: 'utf8', cwd: out }); return r.stdout + r.stderr; };
const built = run('build.mjs', join(here, 'homes/looks.json'), page, '--draft'); if (!existsSync(page)) throw Error(built);
const H = JSON.parse(readFileSync(join(here, 'homes/looks.json'), 'utf8')), first = H.start?.room || H.rooms[0].id, route = join(out, 'film-route.json');
writeFileSync(route, JSON.stringify({ fade: .3, shots: [{ go: first, seconds: 1.6, words: 'Hello', picture: true, then: [{ at: .5, wear: 'dark' }] }, { above: { turn: [0, 10], high: [80, 60] }, seconds: 1.4 }] }));
for (const f of ['film.mp4', 'film.jpg']) rmSync(join(out, f), { force: true });
const said2 = run('film.mjs', 'film.html', 'film.mp4', 'film.jpg', 'film-pictures', '--route', route, '--size', '480x270', '--fps', '12');
test('a film, a sheet and pictures come out', existsSync(join(out, 'film.mp4')) && existsSync(join(out, 'film.jpg')) && readdirSync(join(out, 'film-pictures')).length === 1 && /No errors/.test(said2), said2);
if (existsSync(join(out, 'film.mp4'))) {
  const b = readFileSync(join(out, 'film.mp4')), boxes = []; for (let i = 0; i < b.length;) { const l = b.readUInt32BE(i); boxes.push(b.toString('latin1', i + 4, i + 8)); i += l || b.length; }
  test('it is a whole MP4, and begins to play before it is all there', boxes.join() === 'ftyp,moov,mdat', boxes.join());
  const seen = run('frames.mjs', 'film.mp4', 'film-stills', '--n', '6'); test('a browser plays it, at its length and size', /480 x 270 out of 3 seconds/.test(seen), seen);
}
test('a shot that makes no sense is named', /shot 1: there is no piece "piano"/.test(run('film.mjs', 'film.html', 'no.jpg', '--route', (writeFileSync(join(out, 'film-bad.json'), '{"shots":[{"go":[[100,100]],"see":["piano"]}]}'), 'film-bad.json'))));
process.exitCode = failed ? 1 : 0;
