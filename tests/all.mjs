// node tests/all.mjs [--short]   Everything, one after the other: planted mistakes, pieces as scripts, the words of the guide, sizes of the furniture, closed walls, sizes from photos, a film, then the pages as a visitor uses them, last the examples for code of your own. --short leaves out the pages, which take long on a computer without a graphics card.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const steps = [['checks.mjs'], ['plan.mjs'], ['pieces.mjs'], ['options.mjs'], ['sizes.mjs'], ['outside.mjs'], ['measure.mjs'], ['film.mjs'], ['page.mjs'], ['page.mjs', 'arrangements', 'garden', 'looks', 'one', 'frame', '--phone', '--keep'], ['extend.mjs'], ['extend.mjs', '--phone']].filter(([file]) => !process.argv.includes('--short') || !/^(page|extend)/.test(file));
let failed = 0;
for (const [file, ...flags] of steps) {
  console.log(`\n== ${file} ${flags.join(' ')}`);
  if (spawnSync(process.execPath, [here + file, ...flags], { stdio: 'inherit' }).status) failed++;
}
console.log(failed ? `\n${failed} of ${steps.length} parts failed` : '\nEverything passed');
process.exitCode = failed ? 1 : 0;
