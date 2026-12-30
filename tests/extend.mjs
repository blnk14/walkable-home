// node tests/extend.mjs [1 2 …] [--phone] [--keep]
// Takes every example out of references/extend.md, builds a page with it and uses it like a visitor. What the guide shows has to run exactly as it stands there.
// Needs Chrome, Edge or Chromium. A picture of every step lands in tests/out/extend/.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url)), skill = process.env.SKILL || join(here, '../skills/walkable-home'), out = process.env.OUT || join(here, 'out/extend');
const args = process.argv.slice(2), phone = args.includes('--phone'), only = args.filter(a => /^\d+$/.test(a)).map(Number);
const flat = JSON.parse(readFileSync(join(skill, 'example/home.json'), 'utf8'));

/** The example flat with a wardrobe beside the bed. */
const home = () => ({ ...structuredClone(flat), extend: 'extend.js', items: [...structuredClone(flat.items), { id: 'wardrobe', kind: 'wardrobe', name: 'Wardrobe', room: 'bed', size: [120, 60, 210], x: 31, y: 82, face: 'E', price: 700, guess: true, doors: 2 }] });
/** The example flat, two floors up, with a sliding glass door to a balcony. */
const flatWithBalcony = () => { const h = { ...structuredClone(flat), extend: 'extend.js', storey: 2 }, r = h.rooms.find(q => q.id === 'living'); h.openings = h.openings.filter(o => !(o.kind === 'window' && o.room === 'living')).concat({ kind: 'door', room: 'living', wall: 'N', left: 100, width: 240, height: 214, slides: true, glass: true }); h.rooms.push({ id: 'balcony', name: 'Balcony', outdoor: true, x: r.x + 60, y: r.y - 160, w: 320, d: 140, floor: { pattern: 'tile', tile: [60, 60], color: '#b9b4aa' } }); return h; };
/** A hall with a stage, two scenes with light of their own, an actor and three rows of people. */
const rows = [760, 850, 1030].flatMap(y => Array.from({ length: 10 }, (_, i) => ({ x: 320 + i * 62, y, face: 'N' })));
const hall = () => ({
  title: 'School hall', currency: 'AUD', ceiling: 480, extend: 'extend.js', start: { room: 'hall', x: 600, y: 1200, look: 'N' },
  rooms: [{ id: 'hall', name: 'Hall', x: 0, y: 0, w: 1200, d: 1750, floor: { pattern: 'plank', color: '#8a6a4a' }, walls: '#4a4a52' }],
  openings: [{ kind: 'door', room: 'hall', wall: 'S', left: 500, width: 180 }],
  lights: [{ from: [250, 460, 700], to: [950, 460, 700], aim: [600, 150, 250], k: 5 }],
  base: { name: 'Day' },
  layouts: [{ id: 'night', name: 'Night', why: 'The same stage in blue, with one warm beam on the table.', lights: [{ from: [250, 460, 700], to: [950, 460, 700], aim: [600, 150, 250], k: 3, color: '#4f6fd0' }, { at: [600, 460, 600], aim: [600, 170, 250], beam: 26, k: 6, color: '#ffd9a0' }] }],
  items: [
    { id: 'stage', kind: 'box', name: 'Stage', room: 'hall', size: [800, 500, 90], x: 600, y: 270, own: true, color: '#6b4b34', material: 'wood' },
    { id: 'table', kind: 'table', name: 'Table', on: 'stage', size: [160, 80, 75], own: true, color: '#a87b4f' },
    { id: 'actor', kind: 'person', name: 'Actor', on: 'stage', dx: 130, dy: 30, size: [50, 30, 150], own: true, color: '#4d7bb0' },
    { id: 'row', kind: 'person', name: 'Audience', room: 'hall', pose: 'sit', seat: 45, size: [50, 60, 165], own: true, color: '#6d655d', places: rows }],
});

/** Which home an example needs and what a visitor does with it, told by a word in it. */
const visits = [
  ['left door', home, ['go bed', 'press Doors', 'wait 1', 'tap wardrobe']],
  ["name: 'robot'", home, ['go living', 'press Robot', 'wait 3', 'picture on its way']],
  ["name: 'balcony door'", flatWithBalcony, ['go living-2', 'press Balcony door', 'wait 1', 'run page.openings.find(o => o.leaf).leaf.w > 100', 'press Balcony door', 'wait 1', 'tap balcony door', 'go balcony', 'wait 1']],
  ["name: 'shelf'", home, ['go living-3', 'press Shelf', 'set Width 200', 'wait 1']],
  ["page.film('Moving in'", home, ['go living', 'press Moving in', 'film 4', 'set Moving in 9', 'hits', 'press Close']],
  ["piece('stage')", hall, ['press Row 5', 'press Row 10', 'press Night', 'wait 1']],
  ['page.tiles(', home, ['go living', 'press Curtains', 'press Stripes', 'press Details', 'press Order a sample', 'press Close', 'press Night']],
];
/** What the examples do not use: every other way to ask and to tell, in one card. */
const card = `export default page => { let seen = '';
  const show = () => page.card('Curtains', 'What colour should they have?', page.tiles([{ name: 'Sand', note: 'from $90', color: '#d8c9ae' }, { name: 'Stripes', note: 'from $120', paint: (g, w, h) => { g.fillStyle = '#eee4d2'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c8f86'; for (let x = 0; x < w; x += 40) g.fillRect(x, 0, 18, h); } }], 'Sand', v => { seen = v; }),
    page.slider('Length', { min: 200, max: 280, step: 5, value: 240, unit: 'cm' }), page.choice('Lining', ['None', 'Dark'], 'None'), page.toggle('With a rail', false), page.fold('Details', 'Measured from the rail to the floor.'), page.action('Order a sample', () => page.say('Noted: ' + seen), { main: true }));
  page.choose(['Day', 'Night'], 'Day', v => page.setEvening(v === 'Night')); page.button('Curtains', show, { main: true }); };`;
const blocks = [...readFileSync(join(skill, 'references/extend.md'), 'utf8').matchAll(/```js\r?\n([\s\S]*?)```/g)].map(m => m[1]).concat(card);

let failed = 0;
const say = (what, ok, seen = '') => { if (!ok) failed++; console.log(ok ? 'pass' : 'FAIL', what, ok ? '' : `\n${seen}`); };
const run = (file, ...a) => { const r = spawnSync(process.execPath, [join(skill, 'scripts', file), ...a], { encoding: 'utf8', timeout: 2000 * (+process.env.WALKABLE_SECONDS || 100) }); return { ok: !r.status, text: (r.stdout || '') + (r.stderr || '') }; };
if (!only.length) say(`${blocks.length} examples, each with a visit here`, blocks.length === visits.length, `${blocks.length} examples, ${visits.length} visits`);
for (const [i, code] of blocks.entries()) {
  if (only.length && !only.includes(i + 1)) continue;
  const visit = visits.find(v => code.includes(v[0])), name = `example ${i + 1}${phone ? ', phone' : ''}`, dir = join(out, String(i + 1)), page = join(dir, 'index.html');
  if (!visit) { say(name, false, `nobody visits it: ${code.slice(0, 120)}`); continue; }
  mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'extend.js'), code); writeFileSync(join(dir, 'home.json'), JSON.stringify(visit[1](), null, 1));
  if (!args.includes('--keep') || !existsSync(page)) { const b = run('build.mjs', join(dir, 'home.json'), page, '--draft'); say(`${name} builds`, b.ok && !/^FIX/m.test(b.text), b.text); }
  const p = run('play.mjs', page, join(dir, phone ? 'phone.jpg' : 'play.jpg'), ...visit[2], ...(phone ? ['--phone'] : []));
  say(`${name} works: ${visit[2].join(', ')}`, /All steps worked/.test(p.text) && !/^LOOK/m.test(p.text), p.text); console.log(p.text.split('\n').filter(l => /pictures a second|runs into|into .* s\)|→/.test(l)).map(l => '     ' + l).join('\n'));
}
console.log(failed ? `${failed} failed` : 'All passed');
process.exitCode = failed ? 1 : 0;
