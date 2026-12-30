import { TILE } from './tile-index.mjs';

const rects = (cell, list) => list.forEach(([x, y, width, height, name]) => cell.rect(x, y, width, height, name));

/** Tiles for the village, the camps and the wilderness. */
export function drawWorldTiles({ at, random, speckle, blob }) {
  for (let i = 0; i < 4; i++) {
    const frost = at(TILE.frost + i);
    frost.rect(0, 0, 16, 16, 'slate');
    speckle(frost, random, 16, ['stone_dark', 'slate_dark']);
    speckle(frost, random, 1 + i, ['fog', 'ice']);
  }
  blob(at(TILE.pine, 3, 2), random, {
    cx: 24, cy: 16, rx: 21, ry: 15.8, rough: 0.3,
    colors: ['forest_black', 'forest_black', 'forest_dark', 'forest', 'stone_light', 'white']
  });
  for (let i = 0; i < 2; i++) {
    const cliff = at(TILE.cliff + i);
    cliff.rect(0, 0, 16, 16, 'slate_dark');
    blob(cliff, random, { cx: 8, cy: 7, rx: 10, ry: 9, rough: 0.25, colors: ['ink', 'slate_dark', 'stone_dark', 'stone'] });
  }

  rects(at(TILE.well), [
    [1, 6, 14, 9, 'stone_dark'], [2, 5, 12, 9, 'stone'], [4, 7, 8, 5, 'water'], [5, 8, 4, 1, 'water_light'],
    [2, 0, 2, 7, 'wood'], [12, 0, 2, 7, 'wood'], [1, 0, 14, 2, 'bark'], [7, 2, 1, 5, 'sand']
  ]);

  const plaster = (cell) => rects(cell, [
    [0, 0, 16, 16, 'sand'], [0, 0, 16, 2, 'bark'], [0, 0, 1, 16, 'bark'], [15, 0, 1, 16, 'bark'], [0, 14, 16, 2, 'stone_dark']
  ]);
  for (const tile of [TILE.houseWall, TILE.houseWindow, TILE.houseDoor]) plaster(at(tile));
  rects(at(TILE.houseWindow), [[4, 4, 8, 7, 'bark'], [5, 5, 6, 5, 'flame'], [8, 5, 1, 5, 'bark'], [5, 7, 6, 1, 'bark']]);
  rects(at(TILE.houseDoor), [[3, 2, 10, 14, 'bark_dark'], [4, 3, 8, 13, 'wood'], [7, 3, 1, 13, 'bark'], [10, 9, 1, 2, 'gold']]);
  const roof = at(TILE.roof);
  roof.rect(0, 0, 16, 16, 'rust');
  for (let row = 0; row < 4; row++) {
    roof.rect(0, row * 4 + 3, 16, 1, 'blood_dark');
    for (let x = row % 2 ? 2 : 6; x < 16; x += 8) roof.rect(x, row * 4, 1, 3, 'blood_dark');
    roof.rect(row * 3, row * 4, 2, 1, 'ember');
  }

  rects(at(TILE.fence), [
    [0, 6, 16, 2, 'wood_light'], [0, 11, 16, 2, 'wood'], [2, 3, 3, 13, 'wood'], [11, 3, 3, 13, 'wood'], [2, 3, 3, 1, 'sand'], [11, 3, 3, 1, 'sand']
  ]);
  rects(at(TILE.gate), [
    [0, 0, 16, 16, 'bark'], [1, 0, 3, 16, 'wood'], [6, 0, 3, 16, 'wood'], [11, 0, 3, 16, 'wood'], [0, 3, 16, 2, 'stone'], [0, 11, 16, 2, 'stone'], [7, 6, 2, 3, 'gold']
  ]);

  const bridge = at(TILE.bridgeBroken);
  bridge.rect(0, 0, 16, 16, 'water');
  speckle(bridge, random, 8, ['water_dark']);
  rects(bridge, [[2, 0, 2, 9, 'bark'], [3, 2, 7, 3, 'wood'], [3, 4, 7, 1, 'bark'], [11, 9, 4, 3, 'wood'], [12, 7, 2, 9, 'bark'], [4, 12, 5, 1, 'water_light']]);

  const tent = at(TILE.tent, 2, 2);
  for (let y = 0; y < 26; y++) {
    const half = 2 + Math.floor(y / 2);
    tent.rect(16 - half, 3 + y, half * 2, 1, y % 6 === 5 ? 'bark' : 'dirt_light');
    tent.rect(16 - half, 3 + y, 2, 1, 'sand');
  }
  rects(tent, [[13, 16, 6, 13, 'bark_dark'], [15, 11, 2, 6, 'bark_dark'], [15, 0, 2, 5, 'wood'], [22, 20, 3, 3, 'crimson']]);

  for (const x of [1, 6, 11]) {
    rects(at(TILE.stakes), [[x, 3, 4, 13, 'wood'], [x + 1, 1, 2, 2, 'wood_light'], [x, 3, 1, 13, 'wood_light'], [x, 10, 4, 1, 'sand']]);
  }
}
