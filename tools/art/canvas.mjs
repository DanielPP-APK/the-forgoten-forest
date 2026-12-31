import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

export const ROOT = path.resolve(import.meta.dirname, '../..');
export const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const palette = readJson('src/data/palette.json');

/** Small repeatable random generator, so scripts always produce the same result. */
export function makeRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A pixel grid that accepts only palette color names. */
export class Canvas {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = Buffer.alloc(width * height * 4);
  }

  set(x, y, name, alpha = 255) {
    if (!Number.isInteger(x) || !Number.isInteger(y)) throw new Error(`Not a whole pixel: ${x}, ${y}`);
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const hex = palette[name];
    if (!hex) throw new Error(`Color "${name}" is not in palette.json`);
    const rgb = parseInt(hex.slice(1), 16);
    this.data.set([rgb >> 16, (rgb >> 8) & 255, rgb & 255, alpha], (y * this.width + x) * 4);
  }

  rect(x, y, width, height, name) {
    for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) this.set(x + i, y + j, name);
  }

  clear(x, y, width, height) {
    for (let j = y; j < y + height; j++) this.data.fill(0, (j * this.width + x) * 4, (j * this.width + x + width) * 4);
  }

  /** A view that shifts drawing to one cell and clips anything outside it. */
  cell(x, y, width, height) {
    const inside = (i, j) => i >= 0 && j >= 0 && i < width && j < height;
    const set = (i, j, name, alpha) => inside(i, j) && this.set(x + i, y + j, name, alpha);
    const rect = (i, j, w, h, name) => {
      for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) set(i + a, j + b, name);
    };
    return { set, rect, width, height };
  }

  toPng() {
    const raw = Buffer.alloc((this.width * 4 + 1) * this.height);
    for (let y = 0; y < this.height; y++) {
      this.data.copy(raw, y * (this.width * 4 + 1) + 1, y * this.width * 4, (y + 1) * this.width * 4);
    }
    const header = Buffer.alloc(13);
    header.writeUInt32BE(this.width, 0);
    header.writeUInt32BE(this.height, 4);
    header.set([8, 6, 0, 0, 0], 8);
    return Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk('IHDR', header),
      chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
      chunk('IEND', Buffer.alloc(0))
    ]);
  }
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(zlib.crc32(body), body.length + 4);
  return out;
}

/** Write a generated file, but never replace an existing one unless --force is given. */
export function writeGenerated(file, content) {
  const target = path.join(ROOT, file);
  if (fs.existsSync(target) && !process.argv.includes('--force')) {
    console.log(`kept     ${file} (already exists; use --force to replace it)`);
    return;
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
  console.log(`written  ${file}`);
}
