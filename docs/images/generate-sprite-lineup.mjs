/**
 * Script that regenerates the single-row sprite image for the top of the README (sprite-lineup.png).
 *
 * Usage: run `node docs/images/generate-sprite-lineup.mjs` from the repository root
 * (it uses typescript from devDependencies, so run `npm install` first)
 * To change the output path, pass it as the first argument.
 *
 * - Glyphs are loaded from standardGlyphs in src/components/sprite-glyphs.ts (not copied by hand)
 * - Colors are the resolved colors of the default theme classic-16. The tokens --rgu-sprite-1 to 4 that
 *   the default SpriteIcon palette (defaultSpritePalette) points to are, in classic-16,
 *   1 = --rgu-color-text #f6f3e9 / 2 = --rgu-color-accent #d9a441 /
 *   3 = --rgu-color-warning #e8c33a / 4 = --rgu-color-danger #ef5340
 * - The background is fully transparent (alpha=0). Scaling is nearest-neighbor (1 dot = 10px, 20px spacing)
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import ts from 'typescript';

const here = dirname(fileURLToPath(import.meta.url));
const glyphsPath = join(here, '..', '..', 'src', 'components', 'sprite-glyphs.ts');
const outPath = process.argv[2] ?? join(here, 'sprite-lineup.png');

// Transpile and load sprite-glyphs.ts (this only strips the type annotations)
const tmp = mkdtempSync(join(tmpdir(), 'rgu-glyphs-'));
const modPath = join(tmp, 'sprite-glyphs.mjs');
writeFileSync(
  modPath,
  ts.transpileModule(readFileSync(glyphsPath, 'utf-8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText,
);
const { getSprite } = await import(pathToFileURL(modPath).href);
rmSync(tmp, { recursive: true, force: true });

// The ten glyphs to line up (selected for the top of the README; the order is that of this array)
const ORDER = ['cap-boy', 'hero-boy', 'mage', 'knight', 'slime', 'dragon', 'ghost', 'cat', 'dog', 'robot'];
const PALETTE = { 1: '#f6f3e9', 2: '#d9a441', 3: '#e8c33a', 4: '#ef5340' };
const SCALE = 10; // display px per dot
const GAP = 20; // px between glyphs
const CELL = 16; // dots per side of a glyph

const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const W = ORDER.length * CELL * SCALE + (ORDER.length - 1) * GAP;
const H = CELL * SCALE;
const img = Buffer.alloc(W * H * 4, 0); // initialize as transparent
ORDER.forEach((name, i) => {
  const glyph = getSprite(name);
  if (!glyph) throw new Error(`Glyph not found: ${name}`);
  const ox = i * (CELL * SCALE + GAP);
  glyph.grid.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === '.' || ch === ' ') return;
      const [r, g, b] = hex(PALETTE[ch]);
      for (let dy = 0; dy < SCALE; dy++) {
        for (let dx = 0; dx < SCALE; dx++) {
          const o = ((y * SCALE + dy) * W + ox + x * SCALE + dx) * 4;
          img[o] = r;
          img[o + 1] = g;
          img[o + 2] = b;
          img[o + 3] = 255;
        }
      }
    });
  });
});

// Minimal PNG encoder (RGBA8, no filter, zlib compression)
const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // color type RGBA
const raw = Buffer.alloc((W * 4 + 1) * H);
for (let y = 0; y < H; y++) img.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
writeFileSync(outPath, png);
console.log(`wrote ${outPath} (${W}x${H}, ${png.length} bytes)`);
