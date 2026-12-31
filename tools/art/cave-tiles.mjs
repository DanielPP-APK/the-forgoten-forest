import { makeRandom } from './canvas.mjs';
import { patches } from './forest-tiles.mjs';
import { ball, box, dots, heap, line, part, rects } from './shape.mjs';
import { stamp } from './stamp.mjs';
import { TILE } from './tile-index.mjs';

const ROCK = ['slate_dark', 'slate', 'stone_dark', 'stone'];
const CRYSTAL = ['water', 'water_light', 'ice', 'white'];

function drawFloors(at, random) {
  for (let i = 0; i < 4; i++) {
    const cave = at(TILE.caveFloor + i);
    cave.rect(0, 0, 16, 16, 'dirt');
    patches(cave, random, 1, i % 2 ? 'bark' : 'dirt_light');
    for (let n = 0; n < 3 + i; n++) cave.rect(1 + Math.floor(random() * 12), 1 + Math.floor(random() * 13), 2, 1, n % 2 ? 'dirt_light' : 'bark');
    if (i === 2) rects(cave, [[10, 5, 3, 2, 'stone_dark'], [10, 5, 2, 1, 'stone'], [10, 7, 3, 1, 'bark']]);

    const slab = at(TILE.ruinFloor + i);
    slab.rect(0, 0, 16, 16, 'slate_dark');
    // Big slabs, or one broken into smaller ones
    const parts = [[[0, 0, 15, 15]], [[0, 0, 15, 15]], [[0, 0, 15, 7], [0, 8, 7, 7], [8, 8, 7, 7]], [[0, 0, 15, 15]]][i];
    for (const [x, y, w, h] of parts) box(slab, x, y, w, h, ['slate', 'stone_dark', 'stone'], true);
    for (let n = 0; n < 4; n++) slab.rect(2 + Math.floor(random() * 10), 2 + Math.floor(random() * 11), 2, 1, 'slate');
    if (i === 1) dots(slab, 'slate_dark', [[3, 0], [4, 1], [4, 2], [5, 3], [6, 4], [6, 5], [7, 6], [8, 6], [9, 7], [5, 5], [4, 6], [9, 8], [10, 9]]);
    if (i === 3) for (const [x, y, name] of [[1, 12, 'grass'], [2, 13, 'moss'], [3, 13, 'grass'], [1, 13, 'grass'], [2, 12, 'grass_light'], [12, 1, 'grass'], [13, 2, 'moss'], [13, 1, 'grass_light'], [4, 14, 'grass_dark']]) slab.set(x, y, name);
  }
}

function drawRock(at) {
  // Rock seen from above stays dark, so the way on is always the light part
  for (const [i, list] of [[[4, 4, 5], [12, 6, 5], [7, 12, 5]], [[10, 3, 5], [3, 8, 5], [12, 12, 5]]].entries()) {
    const top = at(TILE.caveTop + i);
    top.rect(0, 0, 16, 16, 'black');
    heap(top, list, ['black', 'ink', 'ink', 'slate_dark'], 'black');
  }
  const face = at(TILE.caveFace);
  face.rect(0, 0, 16, 16, 'ink');
  heap(face, [[4, 4, 5], [12, 5, 5], [1, 11, 4.5], [8, 11, 5]], ROCK);
  rects(face, [[0, 0, 16, 1, 'stone_light'], [0, 1, 16, 1, 'stone_dark'], [0, 14, 16, 1, 'slate_dark'], [0, 15, 16, 1, 'ink']]);

  const fall = at(TILE.rockfall);
  fall.rect(0, 0, 16, 16, 'ink');
  for (const [cx, cy, r] of [[4, 4, 4], [12, 4, 3.6], [2, 12, 3.4], [14, 12, 3.4], [8, 10, 4.6]]) part(fall, (g) => ball(g, cx, cy, r, r * 0.9, ['slate', 'stone_dark', 'stone', 'fog']));
}

function drawDoors(at) {
  const rune = at(TILE.runeDoor);
  rune.rect(0, 0, 16, 16, 'ink');
  box(rune, 1, 0, 14, 15, ['slate_dark', 'slate', 'stone_dark']);
  rects(rune, [[3, 2, 10, 11, 'slate_dark'], [7, 3, 2, 9, 'water'], [7, 3, 1, 9, 'ice'], [9, 4, 2, 1, 'ice'], [10, 5, 1, 2, 'ice'], [8, 7, 2, 1, 'ice'], [5, 9, 2, 1, 'ice'], [4, 7, 1, 3, 'ice'], [0, 0, 16, 1, 'stone_light']]);
  dots(rune, 'white', [[7, 3], [4, 7], [10, 5]]);

  const forge = at(TILE.forgeDoor);
  forge.rect(0, 0, 16, 16, 'black');
  box(forge, 1, 0, 6, 15, ['ink', 'slate_dark', 'slate']);
  box(forge, 9, 0, 6, 15, ['ink', 'slate_dark', 'slate']);
  for (const y of [2, 11]) rects(forge, [[0, y, 16, 3, 'ink'], [0, y, 16, 2, 'stone_dark'], [0, y, 16, 1, 'stone'], [3, y, 1, 1, 'white'], [12, y, 1, 1, 'white']]);
  rects(forge, [[7, 5, 2, 6, 'ember'], [6, 7, 4, 2, 'flame'], [7, 7, 2, 2, 'gold']]);
}

function drawFound(at) {
  const crystal = at(TILE.crystal);
  part(crystal, (g) => rects(g, [[2, 12, 12, 3, 'slate'], [3, 11, 10, 1, 'stone_dark']]));
  for (const [from, to, r] of [[[4.5, 12], [2.5, 6], 1.7], [[11.5, 12], [13.5, 5], 1.8], [[8, 13], [8, 3], 2.4]]) part(crystal, (g) => line(g, from, to, r, CRYSTAL, 0.8));
  dots(crystal, 'white', [[7, 4], [7, 5], [7, 6], [3, 7], [13, 6]]);

  const pillar = at(TILE.pillar);
  part(pillar, (g) => {
    box(g, 3, 3, 10, 10, ['slate', 'stone', 'stone_light']);
    rects(g, [[6, 3, 1, 10, 'stone_dark'], [9, 3, 1, 10, 'stone_dark'], [11, 3, 1, 10, 'stone_dark'], [4, 3, 1, 9, 'fog'], [4, 8, 3, 1, 'slate'], [7, 9, 2, 1, 'slate']]);
  });
  part(pillar, (g) => box(g, 1, 0, 14, 3, ['stone', 'stone_light', 'fog']));
  part(pillar, (g) => box(g, 1, 12, 14, 3, ['slate', 'stone_dark', 'stone_light']));

  const lamp = (cell, cage, light) => {
    part(cell, (g) => rects(g, [[7, 9, 2, 4, cage], [5, 13, 6, 2, cage], [5, 13, 5, 1, 'stone']]));
    part(cell, (g) => {
      box(g, 4, 2, 8, 7, ['slate', cage, 'stone']);
      rects(g, [[5, 3, 6, 5, light[0]], [6, 4, 4, 4, light[1]], [7, 5, 2, 2, light[2]], [6, 1, 4, 1, 'stone']]);
    });
  };
  lamp(at(TILE.lantern), 'stone_dark', ['ember', 'flame', 'gold']);
  lamp(at(TILE.coldLantern), 'slate', ['ink', 'slate_dark', 'slate']);

  const iron = at(TILE.iron);
  part(iron, (g) => {
    ball(g, 8, 9, 7, 5.8, ROCK);
    rects(g, [[10, 9, 1, 5, 'slate_dark'], [9, 6, 1, 3, 'slate_dark']]);
  });
  for (const [x, y] of [[4, 5], [10, 6], [5, 9], [11, 11], [8, 12]]) rects(iron, [[x, y, 3, 2, 'stone_light'], [x, y, 2, 1, 'white'], [x + 2, y + 1, 1, 1, 'rust'], [x, y + 2, 2, 1, 'ink']]);

  const glow = at(TILE.glowcap);
  for (const [x, y, r] of [[11.5, 10, 2.6], [5.5, 7, 4]]) {
    part(glow, (g) => {
      rects(g, [[Math.floor(x) - 1, Math.floor(y) + 1, 2, 14 - Math.floor(y), 'bone'], [Math.floor(x), Math.floor(y) + 1, 1, 14 - Math.floor(y), 'sand']]);
      ball(g, x, y, r, r * 0.75, CRYSTAL);
    });
  }
  stamp(at(TILE.bones), 1, 4, [
    '..kkkkk.......', '.kwbbbbk..kk..', '.kbkbkbk.kwbk.', '.kbbbbbkkbbk..', '..kbkbk.kbbk..', '.kkkkkkkkk....', 'kwbkbbbbbbkkk.', 'kbbwbbbbbbwbbk', '.kk.kkkkkkkbk.', '...........k..'
  ], { k: 'ink', w: 'white', b: 'bone' });
}

/** Tiles for the caves and the ruins. */
export function drawCaveTiles(at) {
  drawFloors(at, makeRandom(1302));
  drawRock(at);
  drawDoors(at);
  drawFound(at);
}
