// node tests/sizes.mjs   Does every drawn piece stay inside the size it is given? A sofa drawn 10 cm too wide would lie about whether it fits.
// Builds each kind of furniture in its usual sizes and looks, and measures the shape. No browser, no web.
import { recipe, placed } from '../skills/walkable-home/scripts/shapes.mjs';
import { KINDS } from '../skills/walkable-home/assets/core.js';

const ALLOWED = 6; // cm: handles, leaf tips and soft cushions may stand out a little
const LOOSE = { curtain: 10, vase: 10, cushion: 10 }; // the rod, the twigs, and a cushion that leans back

const sizes = {
  sofa: [[220, 95, 80], [180, 85, 75], [300, 170, 80]], armchair: [[80, 80, 78], [65, 70, 72]], chair: [[45, 50, 81], [58, 58, 80]], stool: [[42, 42, 65]], ottoman: [[60, 60, 42]], benchseat: [[120, 38, 45]],
  coffeetable: [[110, 60, 38], [80, 80, 36]], sidetable: [[45, 45, 50]], table: [[180, 90, 75], [110, 110, 74]], desk: [[140, 60, 74]], bed: [[160, 210, 104], [97, 208, 90]], bedside: [[45, 40, 50]],
  wardrobe: [[150, 60, 220]], sideboard: [[160, 45, 75]], tvunit: [[180, 40, 45]], bookshelf: [[80, 35, 200]], floorlamp: [[45, 45, 156], [120, 60, 200]], tablelamp: [[28, 28, 46]], pendant: [[50, 50, 100]], walllamp: [[15, 18, 25]],
  rug: [[230, 160, 1]], art: [[70, 3, 100]], mirror: [[60, 3, 120]], shelf: [[110, 26, 5]], curtain: [[60, 8, 240]], blind: [[140, 6, 150]], tv: [[123, 6, 71]], plant: [[60, 60, 150], [40, 40, 60], [110, 110, 180]],
  vase: [[15, 15, 25]], books: [[30, 22, 12]], cushion: [[45, 15, 45]], toilet: [[36, 66, 84]], vanity: [[90, 46, 85]], bath: [[160, 75, 58]], shower: [[90, 90, 200]], washer: [[60, 60, 85]],
  kitchen: [[300, 62, 90]], island: [[220, 90, 91]], fridge: [[90, 70, 178]], wallcabinet: [[120, 35, 70]], sink: [[70, 45, 2]], cooktop: [[60, 52, 1]], tap: [[18, 16, 20]], rail: [[60, 8, 5]], fireplace: [[120, 35, 110]],
};
const each = (key, ...values) => values.map(v => ({ [key]: v }));
const looks = {
  sofa: [{}, { style: 'block' }, { chaise: 'left', arms: 'none' }, { chaise: 'right' }, { arms: 'wide' }], armchair: each('style', 'soft', 'tub', 'frame', 'block'), chair: [{}, { style: 'wood' }],
  floorlamp: each('style', 'shade', 'arc', 'tripod', 'globe', 'paper', 'reading'), pendant: each('style', 'dome', 'globe', 'paper', 'drum', 'cone', 'rattan'),
  plant: [{}, { name: 'Kentia palm' }, { name: 'Monstera' }, { style: 'tree' }, { style: 'tree', pot: false }, { style: 'bush', pot: false }, { style: 'hedge', pot: false }],
  table: each('base', 'legs', 'drum', 'pedestal', 'panels', 'trestle', 'sled'), coffeetable: each('base', 'legs', 'drum', 'pedestal', 'panels', 'sled'),
  bookshelf: [{}, { style: 'open', legs: 'metal' }], mirror: [{}, { shape: 'round' }], bath: [{}, { shape: 'rect' }, { fluted: true }],
};

/** The outline of a drawn piece in cm: [least, most] for each of x, up and z. */
function measured(piece) {
  const pieces = placed(recipe(piece), 'room').filter(p => p.face !== 'contact'), span = [0, 1, 2].map(() => [Infinity, -Infinity]);
  for (const p of pieces) for (let i = 0; i < p.pos.length; i++) { const s = span[i % 3], v = p.pos[i] * 100; s[0] = Math.min(s[0], v); s[1] = Math.max(s[1], v); }
  return span;
}

let count = 0, failed = 0, worst = 0;
for (const kind of Object.keys(KINDS)) {
  if (/^(extra|downlight|contact)$/.test(kind)) continue; // things that only cost money or sit in the ceiling
  for (const [w, d, h] of sizes[kind] || [[60, 60, 60]]) for (const look of looks[kind] || [{}]) {
    count++;
    const name = [kind, ...Object.values(look), `${w} x ${d} x ${h}`].join(' ');
    let wrong = '';
    try {
      const [x, up, z] = measured({ it: { kind, name: kind, size: [w, d, h], ...look }, kind, w, d, h }), over = { sideways: Math.max(-x[0], x[1]) - w / 2, 'to the front or back': Math.max(-z[0], z[1]) - d / 2, 'below the floor': -up[0] };
      if (!LOOSE[kind]) worst = Math.max(worst, over.sideways, over['to the front or back']);
      wrong = Object.entries(over).filter(([k, v]) => v > (k !== 'below the floor' ? LOOSE[kind] || ALLOWED : look.pot === false ? 20 : 1)).map(([k, v]) => `${v.toFixed(1)} cm ${k}`).join(', ');
    } catch (e) { wrong = 'cannot be built: ' + e.message; }
    if (wrong) { failed++; console.log('FAIL', name, '|', wrong); }
  }
}
console.log(failed ? `${failed} of ${count} pieces are bigger than their size` : `all ${count} pieces stay inside their size (at most ${worst.toFixed(1)} cm over, allowed ${ALLOWED})`);
process.exitCode = failed ? 1 : 0;
