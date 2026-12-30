// node tools/pack.mjs [walkable-home.zip]   Packs skills/walkable-home into the ZIP that chat apps take. No packages needed.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../skills/', import.meta.url)), name = 'walkable-home';
const out = resolve(process.argv[2] || fileURLToPath(new URL('../dist/walkable-home.zip', import.meta.url)));

const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc = data => { let c = 0xffffffff; for (const b of data) c = table[(c ^ b) & 255] ^ c >>> 8; return (c ^ 0xffffffff) >>> 0; };
const files = [];
(function walk(folder) {
  for (const entry of readdirSync(join(root, folder)).sort()) {
    const path = folder + '/' + entry;
    if (statSync(join(root, path)).isDirectory()) walk(path);
    else if (!/^\.|\.light\.json$/.test(entry)) files.push(path);
  }
})(name);

// always the same date, so the same files make the same ZIP
const DATE = (2026 - 1980) << 9 | 1 << 5 | 1, local = [], central = []; let at = 0;
for (const path of files) {
  const raw = readFileSync(join(root, path)), text = /\.(md|mjs|js|json|html|txt)$|LICENSE$/.test(path);
  const data = text ? Buffer.from(raw.toString('utf8').replace(/\r\n/g, '\n')) : raw, packed = deflateRawSync(data, { level: 9 }), id = Buffer.from(path);
  const head = Buffer.alloc(26);
  head.writeUInt16LE(20, 0); head.writeUInt16LE(0x800, 2); head.writeUInt16LE(8, 4); head.writeUInt16LE(DATE, 8);
  head.writeUInt32LE(crc(data), 10); head.writeUInt32LE(packed.length, 14); head.writeUInt32LE(data.length, 18); head.writeUInt16LE(id.length, 22);
  local.push(Buffer.from('PK\x03\x04', 'latin1'), head, id, packed);
  const more = Buffer.alloc(14); more.writeUInt32LE((0o100644 << 16) >>> 0, 6); more.writeUInt32LE(at, 10);
  central.push(Buffer.from('PK\x01\x02\x14\x03', 'latin1'), head, more, id);
  at += 4 + head.length + id.length + packed.length;
}
const list = Buffer.concat(central), end = Buffer.alloc(18);
end.writeUInt16LE(files.length, 4); end.writeUInt16LE(files.length, 6); end.writeUInt32LE(list.length, 8); end.writeUInt32LE(at, 12);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.concat([...local, list, Buffer.from('PK\x05\x06', 'latin1'), end]));
console.log(`${out}: ${files.length} files, ${Math.round(statSync(out).size / 1024)} KB`);
