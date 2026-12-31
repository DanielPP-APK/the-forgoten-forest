import { EDGE_TILES } from '../../src/core/edges.js';
import { Canvas, makeRandom } from './canvas.mjs';
import { stamp } from './stamp.mjs';
import { TILE } from './tile-index.mjs';

const SIZE = 16;
const STONE = { k: 'ink', D: 'stone_dark', m: 'stone', l: 'stone_light', L: 'fog', c: 'ember', C: 'flame', w: 'water_light', g: 'grass_light' };
const BOULDER = [
  '................',
  '......kkkk......',
  '....kkLLllkk....',
  '...kLLllllmmk...',
  '..kLLllllmmmmk..',
  '..kLlllllmmmDDk.',
  '.kLllllllkmmDDk.',
  '.kllllllmkmmmDk.',
  '.klllllmmDkmmDDk',
  'kllllmmmmDkmDDDk',
  'klmmmmmmmDDkDDDk',
  'kmmmmDmmDDDDDDDk',
  'gkDDmDDDDDDDDDkg',
  '.gkkDDDDDDDDkkg.',
  '...gkkkkkkkkg...'
];
const LEAVES = ['forest_dark', 'forest', 'grass_dark', 'grass', 'grass_light', 'moss'];

/** Leaves in round clumps, drawn from back to front and lit from the top left. `wrap` makes the tile repeat. */
function clumps(cell, random, list, { wrap = false, dim = 0, outline = 'forest_black' } = {}) {
  const spots = wrap
    ? list.flatMap(([x, y, r]) => [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => [x + i * cell.width, y + j * cell.height, r])))
    : list;
  const disc = (cx, cy, r, paint) => {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) {
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const [dx, dy] = [(x + 0.5 - cx) / r, (y + 0.5 - cy) / r];
        if (Math.hypot(dx, dy) <= 1) paint(x, y, dx, dy);
      }
    }
  };
  for (const [cx, cy, r] of spots) disc(cx, cy, r + 1, (x, y) => cell.set(x, y, outline));
  const grain = Array.from({ length: 1024 }, () => random() - 0.5);
  for (const [cx, cy, r] of spots) {
    disc(cx, cy, r, (x, y, dx, dy) => {
      const ox = ((x % cell.width) + cell.width) % cell.width;
      const oy = ((y % cell.height) + cell.height) % cell.height;
      // Two pixels share their grain, which reads as leaves and not as noise.
      const leaf = grain[((ox + (oy % 2)) >> 1) * 31 + oy * 17 & 1023];
      const height = wrap ? 0 : (cy / cell.height - 0.5) * 1.6;
      const light = 2.3 - dx * 1.3 - dy * 2.1 - height - dim + leaf * 1.7;
      cell.set(x, y, LEAVES[Math.max(0, Math.min(LEAVES.length - 1, Math.round(light)))]);
    });
  }
}

/** Soft patches of a second color that stay away from the edges, so any two variants fit together. */
export function patches(cell, random, count, name) {
  for (let i = 0; i < count; i++) {
    const [cx, cy, rx] = [4 + random() * 8, 4 + random() * 8, 1.5 + random() * 2.5];
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        if (Math.hypot((x - cx) / rx, (y - cy) / (rx * 0.6)) + (random() - 0.5) * 0.5 < 1) cell.set(x, y, name);
      }
    }
  }
}

function drawGrass(at, random) {
  for (let i = 0; i < 4; i++) {
    const cell = at(TILE.grass + i);
    cell.rect(0, 0, SIZE, SIZE, 'grass_dark');
    if (i === 3) patches(cell, random, 1, 'forest'); // only one in four, or the repeat shows
    const blades = 2 + i;
    for (let n = 0; n < blades; n++) {
      const x = 1 + Math.floor(random() * 12);
      const y = 1 + Math.floor(random() * 12);
      cell.set(x, y, 'grass');
      cell.set(x + 1, y + 1, 'grass');
      cell.set(x + 2, y, n < i ? 'grass_light' : 'grass');
      cell.set(x + 1, y + 2, 'forest');
    }
  }
}

function drawPath(at, random) {
  for (let i = 0; i < 2; i++) {
    const cell = at(TILE.path + i);
    cell.rect(0, 0, SIZE, SIZE, 'dirt');
    patches(cell, random, 2, 'dirt_light');
    for (let n = 0; n < 5; n++) cell.rect(Math.floor(random() * 14), Math.floor(random() * 15), 2, 1, n < 3 ? 'bark' : 'dirt_light');
    if (i === 0) continue; // stones on every tile would look like a pattern
    cell.rect(10, 4, 3, 2, 'stone_dark');
    cell.rect(10, 4, 2, 1, 'stone');
    cell.rect(10, 6, 3, 1, 'bark');
  }
}

// How far an edge reaches in at each pixel of a side. The ends meet, so neighbors line up.
const REACH = [3, 2, 3, 4, 3, 2, 2, 3, 4, 3, 2, 3, 3, 4, 3, 3];

/** Ground growing over the sides in `mask`: 1 up, 2 right, 4 down, 8 left. */
function drawEdge(cell, random, mask, [shadow, main, light]) {
  const has = (side) => Boolean(mask & side);
  const inside = (x, y) => {
    const gaps = [];
    if (has(1)) gaps.push([y, REACH[x]]);
    if (has(2)) gaps.push([15 - x, REACH[15 - y]]);
    if (has(4)) gaps.push([15 - y, REACH[15 - x] - 1]);
    if (has(8)) gaps.push([x, REACH[y]]);
    if (gaps.some(([gap, far]) => gap < far)) return true;
    // Where two sides meet, fill the corner.
    const [a, b] = [has(1) ? y : has(4) ? 15 - y : 99, has(8) ? x : has(2) ? 15 - x : 99];
    const c = has(2) ? 15 - x : 99;
    return Math.min(b, c) + a < 9 || (has(4) && 15 - y + Math.min(b, c) < 8);
  };
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (inside(x, y)) {
        const rim = !inside(x, y + 1) && y < 15;
        const lit = !inside(x + 1, y) || !inside(x - 1, y);
        cell.set(x, y, rim || (lit && random() < 0.5) ? light : main);
      } else if (y > 0 && inside(x, y - 1)) cell.set(x, y, shadow);
    }
  }
}

/** The same 15 edges for frozen ground, in a sheet of their own. */
export function drawFrostEdges() {
  const sheet = new Canvas(15 * SIZE, SIZE);
  const random = makeRandom(78);
  for (let mask = 1; mask <= 15; mask++) drawEdge(sheet.cell((mask - 1) * SIZE, 0, SIZE, SIZE), random, mask, ['slate_dark', 'slate', 'stone']);
  return sheet;
}

function drawWater(at, random) {
  const bank = at(TILE.waterBank);
  for (const cell of [at(TILE.water), bank]) {
    cell.rect(0, 0, SIZE, SIZE, 'water');
    for (const [x, y, width] of [[2, 9, 5], [9, 14, 4]]) cell.rect(x, y, width, 1, 'water_dark');
    for (const [x, y, width] of [[3, 8, 4]]) cell.rect(x, y, width, 1, 'water_light');
  }
  bank.rect(0, 0, SIZE, 4, 'dirt');
  bank.rect(0, 3, SIZE, 2, 'bark');
  bank.rect(0, 5, SIZE, 2, 'water_dark');
  for (let x = 0; x < SIZE; x++) if (random() < 0.35) bank.set(x, 3 + Math.floor(random() * 2), 'dirt');
}

function drawPlants(at, random) {
  const tuft = at(TILE.tuft);
  for (const [x, top, lean] of [[3, 8, -1], [5, 5, -1], [7, 3, 0], [9, 6, 1], [11, 4, 1], [12, 9, 1]]) {
    for (let y = top; y < 14; y++) tuft.set(x + (y < top + 3 ? lean : 0), y, y < top + 2 ? 'moss_light' : y < 10 ? 'moss' : 'grass_light');
  }
  tuft.rect(3, 13, 10, 1, 'forest');

  const flower = at(TILE.flower);
  for (const [x, y] of [[4, 4], [11, 8]]) {
    flower.rect(x, y + 2, 1, 4, 'moss');
    flower.set(x + 1, y + 4, 'moss');
    for (const [dx, dy, name] of [[0, -1, 'orchid'], [-1, 0, 'orchid'], [1, 0, 'violet'], [0, 1, 'violet'], [0, 0, 'gold']]) flower.set(x + dx, y + dy, name);
  }

  stamp(at(TILE.mushroom), 3, 5, [
    '..kkkkk...', '.kcbccrk..', 'kcccccbrk.', 'kbcrrrrrk.', '.kkwwskk..', '..kwwsk...', '..kwssk...', '...kkk....'
  ], { k: 'ink', c: 'crimson', r: 'blood', b: 'bone', w: 'bone', s: 'sand' });

  const pebbles = at(TILE.pebbles);
  for (const [x, y, width] of [[3, 4, 3], [10, 8, 4], [5, 12, 2]]) {
    pebbles.rect(x, y, width, 1, 'stone_light');
    pebbles.rect(x, y + 1, width, 1, 'stone');
    pebbles.rect(x, y + 2, width, 1, 'forest');
  }

  const bush = at(TILE.bush);
  for (const cell of [bush, at(TILE.bushEmpty)]) clumps(cell, makeRandom(5), [[5, 6, 4], [11, 6, 4], [4.5, 11, 3.6], [11.5, 11, 3.6], [8, 9.5, 4.5]]);
  for (const [x, y] of [[4, 5], [9, 4], [12, 8], [6, 9], [3, 11], [10, 12]]) {
    bush.rect(x, y, 2, 2, 'crimson');
    bush.set(x, y, 'bone');
    bush.set(x + 1, y + 1, 'blood');
  }
  for (const [i, list] of [[[3, 3, 5], [11, 4, 5], [6, 11, 5], [14, 12, 5]], [[5, 2, 5], [13, 6, 5], [2, 10, 5], [9, 12, 5]]].entries()) {
    const cell = at(TILE.thicket + i);
    cell.rect(0, 0, SIZE, SIZE, 'forest_black');
    clumps(cell, random, list, { wrap: true, dim: 1.5 });
  }
}

function drawTrees(at, random) {
  clumps(at(TILE.canopy, 3, 2), random, [
    [12, 11, 7], [24, 8, 7.4], [36, 11, 7], [8, 18, 6.6], [40, 18, 6.6], [18, 15, 7.5], [31, 15, 7.5],
    [14, 23, 7], [34, 23, 7], [24, 23, 7.6]
  ]);
  stamp(at(TILE.trunk), 1, 0, [
    '...kBbwwbBBk..', '...kBbwbbBBk..', '...kbbwwbBBk..', '...kbwwbbBBk..', '...kbwbbbBBk..', '...kbwwbBbBk..', '...kbbwbbbBk..',
    '...kbwwbbBBk..', '...kbwbbbBBk..', '..kbbwwbBbBBk.', '.kbbwwbbbBbBk.', 'kbwwbbkbbkbBBk', 'kwbkkk.kbk.kBk', '.kk....kbk..k.', '........k.....'
  ], { k: 'ink', B: 'bark_dark', b: 'bark', w: 'wood' });
  stamp(at(TILE.stump), 1, 3, [
    '...kkkkkkkk...', '..kLwLLLLwLk..', '.kLwwLbbLLwLk.', '.kwLLbLLbLLwk.', '.kLwLLbbLLwLk.', '.kbLwLLLLwLBk.', '.kbwkkkkkkBBk.', '.kbwwbbBbBBBk.', 'kbbwbkbbkBbBBk', 'kbkkk.kbk.kkBk', '.k.....k....k.'
  ], { k: 'ink', L: 'wood_light', w: 'wood', b: 'bark', B: 'bark_dark' });
}

/** Everything that grows or lies in the forest. `at` gives the cell of a tile. */
export function drawForest(at) {
  const random = makeRandom(77);
  drawGrass(at, random);
  drawPath(at, random);
  EDGE_TILES.forEach((tile, mask) => mask && drawEdge(at(tile), random, mask, ['forest_dark', 'grass_dark', 'grass']));
  drawWater(at, random);
  drawPlants(at, random);
  drawTrees(at, random);
  stamp(at(TILE.rock), 0, 0, BOULDER, STONE);
  const copper = at(TILE.copper);
  stamp(copper, 0, 0, BOULDER, STONE);
  stamp(copper, 2, 4, ['..cC.......', '.cCc...cC..', '.cc...cCcw.', '.......cc..', '...cCc.....', '..cCccw..cC', '...cc...ccc'], STONE);
}
