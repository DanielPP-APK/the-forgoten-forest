import { ball, box, chain, dots, line, part, rects } from './shape.mjs';
import { TILE } from './tile-index.mjs';

const BARK = ['bark_dark', 'bark', 'wood', 'wood_light'];
const WOOD = ['bark', 'wood', 'wood_light'];
const IRON = ['slate_dark', 'slate', 'stone'];

function drawFurnaces(at) {
  for (const [tile, burning] of [[TILE.forgeFire, true], [TILE.forgeCold, false]]) {
    const cell = at(tile);
    cell.rect(0, 0, 16, 16, 'ink');
    box(cell, 0, 2, 16, 14, IRON);
    for (const [x, y, w] of [[1, 4, 4], [6, 4, 5], [12, 4, 3], [0, 9, 3], [13, 9, 3]]) rects(cell, [[x, y, w, 1, 'stone'], [x, y + 1, w, 1, 'stone_dark']]);
    rects(cell, [[0, 1, 16, 2, 'stone_dark'], [0, 1, 16, 1, 'stone_light'], [4, 6, 8, 1, 'black'], [3, 7, 10, 8, 'black']]);
    if (burning) {
      for (const [x, top] of [[4, 10], [6, 8], [8, 9], [10, 11]]) line(cell, [x + 1, 14], [x + 1, top], 1.5, ['ember'], 0.7);
      for (const [x, top] of [[6, 11], [9, 11]]) line(cell, [x, 14], [x, top], 1.3, ['flame'], 0.6);
      rects(cell, [[6, 13, 4, 2, 'gold'], [4, 14, 8, 1, 'flame']]);
    } else rects(cell, [[4, 13, 8, 2, 'slate'], [6, 12, 3, 1, 'slate'], [5, 13, 2, 1, 'stone_dark'], [10, 13, 1, 1, 'rust']]);
  }
  const anvil = at(TILE.anvil);
  part(anvil, (g) => rects(g, [[6, 8, 5, 3, 'slate'], [4, 11, 9, 3, 'slate_dark'], [4, 11, 8, 1, 'stone_dark']]));
  part(anvil, (g) => {
    box(g, 4, 4, 11, 4, ['slate', 'stone_dark', 'fog']);
    rects(g, [[2, 5, 2, 2, 'stone_dark'], [1, 5, 1, 1, 'stone'], [2, 4, 2, 1, 'fog']]);
  });
}

function drawGrowth(at) {
  const briar = at(TILE.briar);
  briar.rect(0, 0, 16, 16, 'forest_black');
  for (const points of [[[-1, 4], [6, 6], [11, 3], [17, 4]], [[4, -1], [3, 6], [6, 11], [4, 17]], [[-1, 12], [6, 10], [11, 13], [17, 12]], [[12, -1], [13, 7], [10, 11], [12, 17]]]) {
    part(briar, (g) => chain(g, points, 1.6, BARK), 'black');
  }
  dots(briar, 'bone', [[2, 2], [8, 8], [14, 1], [6, 3], [9, 15], [15, 9], [1, 8], [7, 13]]);
  for (const [x, y] of [[7, 5], [12, 13]]) rects(briar, [[x, y, 2, 2, 'crimson'], [x + 1, y + 1, 1, 1, 'blood']]);

  const roots = at(TILE.roots);
  for (const points of [[[0, 5], [4, 3.5], [8, 6], [12, 5], [15, 7.5]], [[7, 6], [6, 10], [3, 12.5]], [[11, 5.5], [12, 10], [15, 13]]]) part(roots, (g) => chain(g, points, 1, ['bark', 'wood'], 0.55), 'bark_dark');

  const flower = at(TILE.glowflower);
  part(flower, (g) => rects(g, [[7, 7, 1, 7, 'moss'], [8, 11, 2, 1, 'moss_light'], [4, 11, 1, 3, 'moss']]), 'forest_black');
  part(flower, (g) => {
    for (const [x, y] of [[5, 5], [10, 5], [7.5, 3], [7.5, 7]]) ball(g, x, y, 1.9, 1.7, ['violet', 'orchid', 'orchid']);
    rects(g, [[7, 4, 1, 2, 'white'], [6, 5, 3, 1, 'white']]);
  }, 'plum');
  part(flower, (g) => ball(g, 4, 10, 1.6, 1.4, ['violet', 'orchid']), 'plum');

  const vent = at(TILE.vent);
  part(vent, (g) => ball(g, 8, 9, 6, 4.4, ['grass_dark', 'grass', 'moss']), 'forest_black');
  ball(vent, 8, 9, 4, 2.6, ['black']);
  dots(vent, 'poison', [[5, 11], [6, 12], [9, 12], [11, 11], [4, 9], [7, 9], [9, 8]]);
  dots(vent, 'moss_light', [[6, 5], [7, 5], [12, 8]]);
}

function drawWays(at) {
  const face = at(TILE.facelessDoor);
  face.rect(0, 0, 16, 16, 'ink');
  box(face, 1, 0, 14, 15, ['slate_dark', 'slate', 'stone_dark']);
  part(face, (g) => {
    ball(g, 8, 8, 5.2, 6.4, ['stone_dark', 'stone', 'stone_light']);
    rects(g, [[5, 7, 2, 1, 'ink'], [9, 7, 2, 1, 'ink'], [7, 11, 3, 1, 'ink'], [8, 8, 1, 2, 'stone_dark']]);
  });
  // The scratches that took the face away
  for (const [from, to] of [[[4, 4], [11, 9]], [[5, 10], [12, 5]], [[4, 12], [9, 13]]]) line(face, from, to, 0.6, ['fog']);

  const slab = at(TILE.nameSlab);
  for (const [x, y, w] of [[2, 3, 5], [8, 3, 4], [3, 6, 3], [7, 6, 6], [2, 9, 6], [10, 9, 3], [4, 12, 7]]) rects(slab, [[x, y, w, 1, 'slate_dark'], [x, y + 1, w, 1, 'stone']]);
  for (const [from, to] of [[[3, 2], [6, 5]], [[8, 5], [11, 8]], [[4, 8], [7, 11]], [[10, 8], [12, 11]], [[6, 11], [9, 14]]]) line(slab, from, to, 0.6, ['ink']);

  const hatch = at(TILE.hatch);
  part(hatch, (g) => {
    rects(g, [[1, 2, 14, 12, 'wood'], [1, 2, 14, 1, 'wood_light'], [2, 3, 12, 10, 'black']]);
    rects(g, [[9, 4, 1, 9, 'wood_light'], [12, 4, 1, 9, 'wood'], [9, 5, 4, 1, 'sand'], [9, 8, 4, 1, 'wood_light'], [9, 11, 4, 1, 'bark']]);
  });
  part(hatch, (g) => {
    box(g, 1, 1, 6, 12, WOOD);
    rects(g, [[3, 2, 1, 10, 'bark'], [1, 4, 6, 1, 'stone_dark'], [1, 9, 6, 1, 'stone_dark'], [5, 7, 1, 1, 'gold']]);
  });

  const hole = at(TILE.dugHole);
  part(hole, (g) => ball(g, 8, 9, 6.4, 4.6, ['bark', 'dirt', 'dirt_light']), 'bark_dark');
  ball(hole, 8, 9.5, 4.4, 2.8, ['black', 'ink', 'bark_dark']);
  part(hole, (g) => ball(g, 12.5, 4.5, 2.4, 1.8, ['dirt', 'dirt_light', 'sand']), 'bark_dark');

  const mine = at(TILE.mineDoor);
  mine.rect(0, 0, 16, 16, 'ink');
  for (const x of [0, 5, 11]) box(mine, x, 0, 5, 16, WOOD);
  rects(mine, [[2, 5, 1, 5, 'bark'], [13, 6, 1, 4, 'bark']]);
  for (const y of [2, 11]) rects(mine, [[0, y, 16, 3, 'ink'], [0, y, 16, 2, 'stone_dark'], [0, y, 16, 1, 'stone_light'], [2, y, 1, 1, 'white'], [7, y, 1, 1, 'white'], [13, y, 1, 1, 'white']]);

  const bolted = at(TILE.boltedDoor);
  bolted.rect(0, 0, 16, 16, 'ink');
  box(bolted, 1, 0, 14, 16, ['bark_dark', 'bark', 'wood']);
  for (const [x, y, h] of [[3, 2, 5], [9, 2, 5], [3, 10, 4], [9, 10, 4]]) box(bolted, x, y, 4, h, ['wood', 'bark_dark', 'ink']);
  rects(bolted, [[3, 8, 10, 1, 'stone_light'], [3, 9, 10, 1, 'stone_dark'], [7, 7, 2, 3, 'gold'], [8, 8, 1, 1, 'bark_dark']]);
}

/** Tiles for the bosses' lairs, the hidden dungeons and the ways into them. */
export function drawLairTiles(at) {
  drawFurnaces(at);
  drawGrowth(at);
  drawWays(at);
}
