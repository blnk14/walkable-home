// node tests/page.mjs [example|quick|arrangements|garden|looks|one|photo|frame] [--phone] [--keep]
// Uses finished pages the way a visitor does: taps, swaps, walks, undoes, reloads. Without a name it runs all of them.
// Needs Chrome, Edge or Chromium. Pictures of every step land in tests/out/.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url)), skill = process.env.SKILL || join(here, '../skills/walkable-home'), out = join(here, 'out');
const { chrome } = await import(pathToFileURL(join(skill, 'scripts/chrome.mjs')).href), { SLIPS } = await import(pathToFileURL(join(skill, 'scripts/slips.mjs')).href);
const args = process.argv.slice(2), phone = args.includes('--phone'), only = args.filter(a => !a.startsWith('--'));
const PATIENCE = +process.env.WALKABLE_SECONDS || 100; // seconds. A computer without a graphics card needs more
mkdirSync(out, { recursive: true });

const homes = {
  example: [join(skill, 'example/home.json'), []],
  quick: [join(skill, 'example/home.json'), ['--level', 'quick']],
  arrangements: [join(here, 'homes/arrangements.json'), []],
  garden: [join(here, 'homes/garden.json'), []],
  looks: [join(here, 'homes/looks.json'), ['--draft']],
  one: [join(here, 'homes/one.json'), ['--draft']],
};
function build(name) {
  const [home, flags] = homes[name], page = join(out, name + '.html');
  if (args.includes('--keep') && existsSync(page)) return page;
  const r = spawnSync(process.execPath, [join(skill, 'scripts/build.mjs'), home, page, ...flags], { encoding: 'utf8' });
  if (r.status) throw Error(`${name} was not built:\n${r.stdout}${r.stderr}`);
  return page;
}

const bench = `{"name":"Oak bench","kind":"benchseat","size":[140,38,45],"color":"#b08a5c","read":true,"own":true}
export default (kit, [w, d, h]) => ({ materials: { oak: { kind: 'oak', color: '#b08a5c' } }, parts: [kit.box('oak', [0, h - 4, 0], [w, 4, d]), kit.box('oak', [-w / 2 + 8, 0, 0], [4, h - 4, d - 4]), kit.box('oak', [w / 2 - 8, 0, 0], [4, h - 4, d - 4])] })`;
let failed = 0;
const say = name => (what, ok, seen = '') => { if (!ok) failed++; console.log(ok ? 'pass' : 'FAIL', `${name}: ${what}`, ok ? '' : `(${seen})`); };

/** Opens a page and hands over small tools that act like a visitor. */
async function visit(name, use, sheetName = name) {
  const page = build(name), test = say(sheetName + (phone ? ', phone' : '')), pictures = [], looks = new Set();
  await chrome(async ({ send, run, snap, sheet, errs, wait }) => {
    const calm = () => run(`(async () => { const next = () => new Promise(r => requestAnimationFrame(r)); for (let i = 0; i < 4; i++) await next(); for (let i = 0; i < 200 && !planner.settled(); i++) await next(); })()`);
    const v = {
      test, run, wait, send, calm,
      async open(hash = '') {
        await send('Page.navigate', { url: 'about:blank' });
        await send('Page.navigate', { url: pathToFileURL(page).href + '?shot' + hash });
        for (let i = 0; i < 6 * PATIENCE && !await run('!!window.planner'); i++) await wait(100);
        await calm();
        for (let i = 0; i < 100 && !await run(`document.elementFromPoint(innerWidth / 2, innerHeight / 2) === document.querySelector('#c')`); i++) await wait(100);
      },
      async tap(x, y) {
        if (phone) {
          await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
          await wait(40);
          await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        } else for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
        await wait(300);
      },
      async drag([x, y], dx, dy) {
        const at = (type, x, y) => phone ? send('Input.dispatchTouchEvent', { type: { mousePressed: 'touchStart', mouseMoved: 'touchMove', mouseReleased: 'touchEnd' }[type], touchPoints: type === 'mouseReleased' ? [] : [{ x, y }] }) : send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
        await at('mousePressed', x, y); for (let i = 1; i <= 8; i++) { await at('mouseMoved', x + dx * i / 8, y + dy * i / 8); await wait(25); } await at('mouseReleased', x + dx, y + dy); await wait(300);
      },
      press: selector => run(`document.querySelector(${JSON.stringify(selector)}).click()`),
      text: selector => run(`document.querySelector(${JSON.stringify(selector)})?.textContent ?? ''`),
      total: () => v.text('#sum'),
      eye: () => run('JSON.stringify([planner.eye.x, planner.eye.y])'),
      /** A spot on the screen that shows what the condition asks for; h is what lies under it. Waits first: while a card closes, the view still moves. */
      spot: async (condition, from = 90) => await calm() || run(`(() => { const c = document.querySelector('#c');
        for (let y = ${from}; y < innerHeight - 90; y += 14) for (let x = 20; x < innerWidth - 20; x += 14) {
          if (document.elementFromPoint(x, y) !== c) continue;
          if ([[0, 0], [8, 8], [-8, 8], [8, -8], [-8, -8]].every(([u, w]) => { const h = planner.hitInfo(x + u, y + w); return h && (${condition}); })) return [x, y];
        } return null; })()`),
      /** How bright a part of the screen is, 0 to 255. Corners in shares of the window. */
      async bright(x0, y0, x1, y1) { await calm(); const src = 'data:image/jpeg;base64,' + (await snap()).toString('base64');
        return run(`(async () => { const i = new Image(); i.src = ${JSON.stringify(src)}; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(i, i.width * ${x0}, i.height * ${y0}, i.width * ${x1 - x0}, i.height * ${y1 - y0}, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return (d[0] + d[1] + d[2]) / 3; })()`); },
      async picture(title) { await calm(); for (const t of JSON.parse(await run(SLIPS) || '[]')) looks.add(`${title}: ${t}`); pictures.push({ name: title, src: 'data:image/jpeg;base64,' + (await snap()).toString('base64') }); },
    };
    await use(v);
    test('the buttons keep clear of each other and are large enough', !looks.size, [...looks].slice(0, 6).join(' | '));
    test('no errors on the page', !errs.length, errs.slice(0, 3).join(' | '));
    await run(`(() => { try { localStorage.clear(); } catch {} })()`);
    const file = join(out, `${sheetName}${phone ? '-phone' : ''}.jpg`);
    writeFileSync(file, await sheet(pictures, phone ? 5 : 3, phone ? 260 : 520, phone ? 563 : 325));
  }, phone ? { phone, w: 390, h: 844 } : {});
}

const tests = {
  async example() { await visit('example', furniture); },
  async quick() { await visit('quick', furniture); },

  async arrangements() {
    await visit('arrangements', async ({ test, run, wait, open, tap, press, text, total, picture, bright }) => {
      const chip = id => run(`(() => { const b = document.querySelector('[data-lay="${id}"]').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; })()`);
      const state = () => run(`JSON.stringify([planner.state().layout || '', planner.state().moves])`);
      await open(); await picture('as it is');
      await tap(...await chip('talk')); await wait(1000);
      test('a tap changes the arrangement', (await state()).startsWith('["talk"'), await state());
      test('it says why', (await text('#hint')).length > 20, await text('#hint'));
      await picture('for talking');
      await run(`planner.openItem('armchair')`); await press('[data-a=turn]'); await press('#x');
      const turned = await state();
      await tap(...await chip('work')); await wait(1000);
      test('the other arrangement keeps its own places', await state() === '["work",{}]', await state());
      await picture('desk at the window');
      await tap(...await chip('talk')); await wait(1000);
      test('own changes are still there', await state() === turned, await state());
      await press('#undo'); await wait(300);
      test('undo goes one arrangement back', (await state()).startsWith('["work"'), await state());
      await open();
      test('kept after a new start', (await state()).startsWith('["work"'), await state());
      // the reading lamp stands on the left wall in "work" only, so only there that wall gets its light
      const wall = async () => { await run(`(() => { planner.setMode('walk'); Object.assign(planner.eye, { x: 3.4, y: 1.75, yaw: Math.PI / 2, pitch: 0 }); planner.redraw(); })()`); return phone ? bright(.08, .3, .25, .5) : bright(.3, .3, .42, .5); };
      await press('#eve'); const lit = await wall(); await picture('its own lamp in the evening');
      await tap(...await chip('')); await wait(1000); const dark = await wall(); await picture('without that lamp');
      test('a lamp of one arrangement lights only that one', lit > dark * 1.15 /* not more: the page's eye gets used to a dim room */, `${lit.toFixed(0)} and ${dark.toFixed(0)}`);
      await tap(...await chip('work')); await wait(1000); const again = await wall();
      test('and its light comes back', Math.abs(again - lit) < .05 * lit, `${lit.toFixed(0)} and ${again.toFixed(0)}`);
    });
  },

  async garden() {
    await visit('garden', async ({ test, run, wait, open, tap, press, text, total, eye, spot, picture }) => {
      await open('#outside'); const before = await total(); await picture('outside');
      for (const [what, is] of [['wall', 'outside'], ['roof', 'roof']]) {
        const p = await spot(`h.mat === '${is}'`);
        test(`${what} found`, !!p); if (!p) continue;
        await tap(...p); await press('[data-pick="1"]'); await wait(150);
        test(`another ${what} changes the total`, await total() !== before, await total());
        await picture(`another ${what}`);
        await press('#undo'); test('undo brings it back', await total() === before, await total()); await press('#x');
      }
      await wait(200);
      const lawn = `h.mat === 'ground' || h.mat?.startsWith('floor:garden')`;
      let p = await spot(lawn, phone ? 500 : 330); test('lawn found', !!p);
      if (p) { await tap(...p); await wait(700); test('a tap on the lawn puts you there', await run(`document.querySelector('#out').getAttribute('aria-pressed') !== 'true'`)); await picture('on the lawn'); }
      await open('#living'); p = await spot(`h.key?.startsWith('art')`); test('own painting found', !!p);
      if (p) { await tap(...p); await press('[data-pick="1"]'); await picture('own painting, other frame'); await press('#undo'); }
    });
  },

  /** Looks: the home in other colours, by a tap or made by Claude, who is played here. And the floor plan as the way around. */
  async looks() {
    await visit('looks', async ({ test, run, wait, send, open, tap, press, text, drag, picture, bright }) => {
      const made = { name: 'Blue hour', why: 'Deep blue walls and a pale sofa.', tones: { wood: '#8a6a4a' }, set: { walls: '#3f5468', sofa: '#e6dfd2', nothing: 1 } };
      await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.claude = { use: async () => Object.assign(async (words, o) => { (window.asked ??= []).push(words); return { text: asked.length === 1 ? 'I would like to help, but' : ${JSON.stringify('Here it is: ' + JSON.stringify(made))} }; }, { limits: async () => ({ images: { maxCount: 4 } }) }) };` });
      const look = () => run(`planner.looks().find(k => k.on).id`), sofa = () => run(`planner.state().picks.sofa ?? null`), tiles = () => run(`document.querySelectorAll('#body .tile').length`);
      await open('#living'); await wait(1200); const day = await bright(.1, .2, .9, .5); await press('#here'); await wait(300);
      test('the floor plan has walls, pieces and a dot', await run(`!!document.querySelector('.plan svg path') && document.querySelectorAll('.plan svg g').length >= 6 && !document.querySelector('.plan .me').hidden`)); await picture('where to');
      await press('.plan [data-room=hall]'); await wait(500); test('a tap on a room goes there', await text('#room') === 'Hall', await text('#room'));
      test(phone ? 'on a phone the plan makes room for the view' : 'in a wide window the plan stays open', await run(`document.querySelector('#sheet').hidden`) === phone); await run(`planner.goRoom('living')`);
      await run(`document.querySelector('#sheet').hidden || document.querySelector('#x').click()`); await wait(300); { const map = () => run(`document.querySelector('#map').checkVisibility()`), at = () => run(`JSON.stringify([planner.eye.x, planner.eye.y])`), was = await at(); test('the small plan lies open while one walks', await map()); await picture('small plan'); { const at9 = JSON.parse(await run(`(() => { const r = document.querySelector('#map svg').getBoundingClientRect(); return JSON.stringify([r.left + r.width * .45, r.top + r.height * .85]); })()`)); await tap(...at9); } if (phone) { await wait(300); test('on a phone it opens the large plan', await run(`document.querySelector('#sheet').checkVisibility() && !!document.querySelector('.plan svg')`)); await run(`document.querySelector('#x').click()`); await wait(200); } else { for (let i = 0; i < 60 && await at() === was; i++) await wait(100); test('a tap on it walks there', await at() !== was, was); await wait(1500); } await run(`planner.goRoom('living')`); }
      if (!phone) test('a look shows its three colours', await run(`[...document.querySelectorAll('#lay [data-worn]')].every(e => e.querySelectorAll('.hues *').length === 3)`), await run(`document.querySelector('#lay').innerHTML.slice(0, 300)`));
      const card = () => press(phone ? '#style' : '#lay [data-more]'), open9 = () => run(`[...document.querySelectorAll('#lay [data-worn]')].filter(e => e.checkVisibility()).length`); test(phone ? 'on a phone the looks wait behind their button' : 'in a wide window the looks lie open', await open9() === (phone ? 0 : 3) && await run(`document.querySelector('#style').checkVisibility()`) === phone, await open9());
      if (!phone) { await press('#lay [data-worn=sand]'); test('one tap puts a look on', await look() === 'sand' && await run(`document.querySelector('#lay [aria-pressed=true]').dataset.worn`) === 'sand', await look()); await press('#undo'); }
      await card(); await wait(300); test('every look is on the card', await tiles() === 3, await tiles()); await picture('looks');
      await press('[data-look=dark]'); await wait(1200); test('one tap changes the look', await look() === 'dark'); test('the walls are darker', await bright(.1, .2, .9, .5) < day - 12, `${day} and ${await bright(.1, .2, .9, .5)}`); await picture('dark and green');
      await run(`planner.openItem('sofa')`); test('the sofa offers its colour in this look', await tiles() >= 3, await tiles()); await run(`planner.change('sofa', 1)`); await run(`planner.change('armchair', -1)`);
      await run(`planner.wear('sand')`); test('the next look brings its own sofa', await run(`planner.state().picks.sofa === undefined && planner.changes().includes('start in the look "sand"')`), await run('planner.changes()')); test('what was taken out stays out', await run(`planner.state().picks.armchair`) === -1);
      const at = id => run(`Math.round(planner.check().L.find(b => b.id === '${id}')?.x ?? -1)`); test('it stands the lamp elsewhere and brings a side table', await at('lamp') === 430 && await at('stool') === 400, await at('lamp'));
      await run(`planner.state().moves['lamp#0'] = { x: 410, y: 340, t: 0 }`); await run(`planner.wear('dark')`); test('the first look has its lamp where it was, and no side table', await at('lamp') === 60 && await at('stool') === -1, await at('lamp')); await run(`planner.wear('sand')`); test('what was moved by hand in a look stays in it', await at('lamp') === 410, await at('lamp'));
      await run(`planner.wear('dark')`); await run(`Object.assign(planner.eye, { x: 4, y: 2.3 })`); await run(`planner.wear('sand')`); await wait(300); test('who stands where a look puts a table is taken to a free spot', await run(`Math.hypot(planner.eye.x - 4, planner.eye.y - 2.3) > .4`), await run('JSON.stringify([planner.eye.x, planner.eye.y])')); await run(`planner.goRoom('living')`);
      await run(`planner.wear('dark')`); test('and the first look remembers what was chosen in it', await sofa() === 1, await sofa()); await press('#undo'); test('undo goes back one look', await look() === 'sand', await look());
      await press('#x'); await card(); await press('[data-a=newlook]'); await run(`document.querySelector('#words').value = 'the hour after sunset'`); await picture('a look of your own'); await press('[data-a=makelook]');
      for (let i = 0; i < 60 && !/^made-/.test(await look()); i++) await wait(100);
      test('Claude makes one, on the second try', await look() === 'made-blue-hour' && await run(`asked.length === 2 && /hour after sunset/.test(asked[0]) && /could not be used/i.test(asked[1])`), await look()); test('it is on the card', await tiles() === 4, await tiles());
      for (let i = 0; i < 250 && !await run(`!!document.querySelector('[data-look=made-blue-hour] img')`); i++) await wait(100); test('with a picture of the room in it', await run(`!!document.querySelector('[data-look=made-blue-hour] img')`)); await picture('the look Claude made');
      test('it can go to the chat', await run(`/a new look in "looks"/.test(planner.changes())`)); const told = await run(`planner.add('{"name":"From a chat","set":{"sofa":"#a04030"}}').then(r => JSON.stringify(r))`); test('a look from a chat can be put in', /made-from-a-chat/.test(told), told);
      await press('[data-a=droplook]'); test('and taken away again', await tiles() === 4 && await look() === '', await tiles()); await open('#living'); test('looks are still there after a reload', await run(`planner.looks().length`) === 4, await run(`JSON.stringify(planner.looks())`));
      const small = async look => { await run(`planner.wear('${look}')`); await press('#money'); const img = `(document.querySelector('#body .li[data-open="coffee"] img')?.src || '')`; for (let i = 0; i < 150 && await run(img + '.length') < 300; i++) await wait(100); const src = await run(img); await press('#x'); return src; };
      { const one = await small('dark'), two = await small('sand'); test('the list shows each piece as this look has it', one.length > 300 && two.length > 300 && one !== two, `${one.length} and ${two.length}`); }
      if (phone) { await press('#style'); for (let i = 0; i < 250 && !await run(`!!document.querySelector('[data-look=sand] img')`); i++) await wait(100); /* its picture draws the card again */ await run(`document.querySelector('#body').insertAdjacentHTML('beforeend', '<p style="height:500px">more</p>')`); const y = () => run(`document.querySelector('#sheet').getBoundingClientRect().top + 14`), high = () => run(`document.querySelector('#sheet').offsetHeight`), low = await high();
        await drag([195, await y()], 0, -70); await wait(400); const up = await high(); test('a card pulled up grows', up > low + 80, `${low} ${up}`); await run(`document.querySelector('#sheet').scrollTop = 0`); await drag([195, await y()], 0, 110); await wait(400); test('pulled down it goes back', Math.abs(await high() - low) < 4 && !await run(`document.querySelector('#sheet').hidden`)); await drag([195, await y()], 0, 110); test('and then closes', await run(`document.querySelector('#sheet').hidden`)); }
    });
  },

  /** One room and nothing else: every part it has no use for stays away, and any part can be left out. */
  async one() {
    await visit('one', async ({ test, run, open, picture }) => {
      const seen = () => run(`[...document.querySelectorAll('#here,#in,#above,#out,#style,#eve,#money')].filter(e => e.checkVisibility()).map(e => e.id).join()`);
      await open(); test('only what one room needs, and no evening without a lamp', await seen() === 'here,money', await seen()); test('its name is no button', await run(`document.querySelector('#here').disabled`)); test('the small plan can be left out', !await run(`document.querySelector('#map').checkVisibility()`)); await picture('one room');
      await run(`planner.add({ kind: 'floorlamp', name: 'Lamp', guess: true, price: 60, size: [40, 40, 150] })`); await run(`document.querySelector('#sheet').hidden || document.querySelector('#x').click()`); test('a lamp brings the evening along', await seen() === 'here,money,eve', await seen()); await run(`document.querySelector('#undo').click()`); test('and Undo takes it away', await seen() === 'here,money', await seen());
    });
  },

  /** A photo becomes a piece. Claude is played here: the answer is always the same bench. */
  async photo() {
    await visit('example', async ({ test, run, wait, send, open, press, text, picture }) => {
      await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.claude = { use: async () => Object.assign(async (words, o) => { window.asked = { words, pictures: o.images?.length || 0 }; return { text: ${JSON.stringify(bench)} }; }, { limits: async () => ({ images: { maxCount: 4 } }) }) };` });
      await open('#living'); await wait(1200); await run(`planner.openItem('sofa')`);
      test('a card offers a photo', !!await run(`!!document.querySelector('[data-a=wish]')`)); await press('[data-a=wish]'); await picture('from a photo');
      await run(`(async () => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#cdbb9c'; g.fillRect(0, 0, 400, 300); g.fillStyle = '#6b4b34'; g.fillRect(60, 140, 280, 60); const b = await new Promise(r => c.toBlob(r, 'image/jpeg')), d = new DataTransfer(); d.items.add(new File([b], 'bench.jpg', { type: 'image/jpeg' })); const f = document.querySelector('#file'); if (!f) return; f.files = d.files; f.dispatchEvent(new Event('change', { bubbles: true })); })()`);
      for (let i = 0; i < 40 && !await run(`!!document.querySelector('[data-a=unshot]')`); i++) await wait(100);
      test('the photo is in the card', await run(`document.querySelectorAll('[data-a=unshot]').length`) === 1); await picture('with a photo');
      await run(`document.querySelector('#words').value = 'Our oak bench'`); await press('[data-a=draw]');
      for (let i = 0; i < 100 && !/bench/i.test(await text('#body h2')); i++) await wait(100);
      test('it stands in the room and its card is open', /Oak bench/.test(await text('#body h2')), await text('#sheet'));
      test('Claude got the photo and the words', await run(`asked.pictures === 1 && /Our oak bench/.test(asked.words)`)); await wait(1500); await picture('the piece');
      await press('#x'); await press('#money'); await wait(300); test('it is in the list', /Oak bench/.test(await text('#body'))); await picture('in the list');
    }, 'photo');
  },

  /** The page inside a locked-down frame, as chat apps show pages: no storage, no clipboard, strict content rules. */
  async frame() {
    const test = say('locked-down frame' + (phone ? ', phone' : '')), page = readFileSync(build('arrangements'), 'utf8');
    const rules = `default-src 'none'; script-src 'unsafe-inline' blob: https://cdnjs.cloudflare.com; style-src 'unsafe-inline' https://fonts.googleapis.com; img-src data: blob:; font-src data: https://fonts.gstatic.com; worker-src blob:; connect-src 'none'; base-uri 'none'; form-action 'none'`;
    const spy = `<script>window.__bad = []; addEventListener('error', e => __bad.push(e.message)); addEventListener('securitypolicyviolation', e => __bad.push('blocked: ' + e.violatedDirective + ' ' + e.blockedURI));
      addEventListener('message', e => { let r; try { r = (0, can[e.data[1]])(e.data[2]); } catch (x) { r = 'error: ' + x.message; } parent.postMessage([e.data[0], r], '*'); });
      const can = { ready: () => !!(window.planner && planner.settled()), bad: () => __bad, press: s => { document.querySelector(s).click(); return true; }, text: s => document.querySelector(s)?.innerText ?? '', copy: () => { const b = [...document.querySelectorAll('#body button')].find(b => /^Copy/.test(b.innerText.trim())); if (!b) return false; b.click(); return true; }, area: () => !!document.querySelector('#body textarea') || /Copied/.test(document.querySelector('#body').innerText) };</script>`;
    const size = phone ? [390, 780] : [1000, 640];
    const server = createServer((q, r) => {
      if (q.url === '/in') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': rules, 'permissions-policy': 'clipboard-write=(), clipboard-read=()' }); return r.end(page.replace(/<head>/i, m => m + spy)); }
      if (q.url !== '/') { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'content-type': 'text/html' });
      r.end(`<body style="margin:0"><iframe sandbox="allow-scripts allow-popups" src="/in" style="border:0;width:${size[0]}px;height:${size[1]}px"></iframe><script>let n = 0; const open = {}; addEventListener('message', e => open[e.data[0]]?.(e.data[1])); window.ask = (what, about) => new Promise(r => { open[++n] = r; document.querySelector('iframe').contentWindow.postMessage([n, what, about], '*'); setTimeout(() => r('no answer'), 6000); })</script>`);
    });
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    try {
      await chrome(async ({ send, run, snap, errs, wait }) => {
        const ask = (what, about = null) => run(`ask(${JSON.stringify(what)}, ${JSON.stringify(about)})`);
        await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` }); await wait(500);
        let up = false; for (let i = 0; i < 300 && !up; i++) { up = await ask('ready') === true; if (!up) await wait(100); }
        test('opens and draws', up);
        writeFileSync(join(out, `frame${phone ? '-phone' : ''}.jpg`), await snap());
        await ask('press', '[data-lay="talk"]'); await wait(800);
        test('an arrangement can be picked', (await ask('text', '#lay [aria-pressed=true]')).includes('talking'), await ask('text', '#lay [aria-pressed=true]'));
        await ask('press', '#money'); await wait(300); test('the list opens', /\d/.test(await ask('text', '#body')));
        await ask('copy'); await wait(300); test('own changes can be copied by hand', await ask('area') === true);
        const bad = await ask('bad'); test('nothing was blocked or broke', !bad.length && !errs.length, [...bad, ...errs].join(' | ').slice(0, 300));
      }, { w: size[0], h: size[1], phone });
    } finally { server.close(); }
  },
};

/** The first thing every visitor does: tap a sofa, swap it, take it out, undo, walk, look at the list. */
async function furniture({ test, run, wait, open, tap, drag, press, text, total, eye, spot, picture }) {
  await open('#living'); await picture('living room');
  const start = await total(), p = await spot(`h.key?.startsWith('sofa')`); test('sofa found on the screen', !!p); if (!p) return;
  await tap(...p); test('a tap opens its card', /sofa/i.test(await text('#body h2')), await text('#body h2')); await picture('card');
  await press('[data-pick="1"]'); await wait(200); const swapped = await total();
  test('a swap changes the total', swapped !== start, swapped); await picture('another sofa');
  await press('[data-a=out]'); test('taking it out lowers it', await total() !== swapped, await total());
  await press('#undo'); await press('#undo'); test('two undos bring it all back', await total() === start, await total());
  await press('[data-a=turn]'); test('a sofa turned into the wall is reported', /into|blocks|cm/.test(await text('#fit')), await text('#fit'));
  await press('#undo'); await press('#x'); await wait(700);
  const from = await eye(), floor = await spot(`h.mat?.startsWith('floor')`, phone ? 560 : 420); if (floor) await tap(...floor); await wait(1500);
  test('a tap on the floor walks there', !!floor && await eye() !== from, await eye());
  // moving a piece: the card steps aside, a finger beside the piece still looks around, one on it takes it along
  await open('#living'); await run(`planner.openItem('sofa')`); await wait(900); await press('[data-a=move]'); await wait(700);
  test('Move clears the picture', await run(`document.querySelector('#sheet').hidden && !document.querySelector('#tool').hidden`)); await picture('moving');
  const places = () => run('JSON.stringify(planner.state().moves)'), turn = () => run('planner.eye.yaw'), was = await places(), yaw = await turn();
  const wall = await spot(`!h.key && !h.mat?.startsWith('floor')`); if (wall) await drag(wall, 60, 10);
  test('a finger beside it looks around', !!wall && await places() === was && Math.abs(await turn() - yaw) > .02, await places());
  const on = await spot(`h.key?.startsWith('sofa')`, 200); if (on) await drag(on, phone ? -30 : -60, 20); const dragged = await places();
  test('a finger on the piece moves it', !!on && dragged !== was, dragged);
  const there = await spot(`h.mat?.startsWith('floor')`, phone ? 480 : 380); if (there) await tap(...there); await wait(300);
  test('a tap on the floor puts it there', !!there && await places() !== dragged, await places()); test('and it stops at the wall', !/wall/.test(await text('#tool p')), await text('#tool p')); await picture('put elsewhere');
  await press('#undo'); await press('#undo'); test('every move is one step back', await places() === was, await places());
  await press('#tool [data-a=done]'); test('Done ends it', await run(`document.querySelector('#tool').hidden && !document.body.classList.contains('moving')`));
  await press('#money'); test('the list shows every piece', await run(`document.querySelectorAll('[data-open]').length`) >= 12); await picture('list'); await press('#x');
  await run(`planner.change('chair', -1)`); await open('#living');
  test('a change is still there after a reload', await run(`planner.state().picks.chair`) === -1);
}

const started = Date.now();
for (const name of only.length ? only : Object.keys(tests)) {
  if (!tests[name]) { console.log(`There is no test "${name}". There are ${Object.keys(tests).join(', ')}.`); process.exit(2); }
  await tests[name]();
}
console.log(`${failed ? failed + ' failed' : 'all passed'}, ${Math.round((Date.now() - started) / 1000)} s`);
process.exitCode = failed ? 1 : 0;
