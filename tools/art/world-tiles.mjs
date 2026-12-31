import { makeRandom } from './canvas.mjs';
import { patches } from './forest-tiles.mjs';
import { ball, box, dots, heap, line, part, rects } from './shape.mjs';
import { TILE } from './tile-index.mjs';

const WOOD = ['bark', 'wood', 'wood_light'];
const STONE = ['slate', 'stone_dark', 'stone', 'stone_light'];

function drawFrost(at, random) {
  for (let i = 0; i < 4; i++) {
    const cell = at(TILE.frost + i);
    cell.rect(0, 0, 16, 16, 'slate');
    patches(cell, random, i === 3 ? 2 : 1, 'stone_dark');
    // A few frozen blades. The ground covers whole screens, so most of it stays quiet.
    for (let n = 0; n < i; n++) {
      const [x, y] = [1 + Math.floor(random() * 12), 2 + Math.floor(random() * 11)];
      dots(cell, n === 1 ? 'stone_light' : 'stone_dark', [[x, y], [x + 1, y + 1], [x + 2, y]]);
      cell.set(x + 1, y + 2, 'slate_dark');
    }
    if (i === 1) rects(cell, [[9, 11, 3, 1, 'stone_light'], [10, 12, 3, 1, 'stone']]);
  }
}

/** Three tiers of branches, each with snow on its upper side. */
function drawPine(cell) {
  for (const [tip, bottom, half] of [[12, 31, 18], [6, 23, 14], [0, 14, 10]]) {
    part(cell, (g) => {
      for (let y = tip; y < bottom; y++) {
        const far = (y - tip) / (bottom - tip - 1);
        for (let x = -half; x <= half; x++) {
          const jag = ((x * 5 + 40) % 6) / 6; // the lower side ends in points
          if (Math.abs(x) > 1 + far * half || (far > 0.8 && jag > (1 - far) * 5 + 0.2)) continue;
          const side = x / (1 + far * half);
          const needle = (x * 3 + y * 5) % 7;
          // Snow lies where a tier comes out from under the one above it
          const snow = far < 0.3 ? side < 0.2 && needle < 5 : side < 0.35 - (far - 0.45) * 2 && far > 0.42 && far < 0.74 && needle < 4;
          const name = snow ? (side < -0.35 ? 'white' : 'fog') : side > 0.45 ? 'forest_dark' : needle === 0 ? 'grass_dark' : needle === 3 ? 'forest_dark' : 'forest';
          g.set(24 + x, y + 1, name);
        }
      }
    }, 'forest_black');
  }
}

function drawHouse(at) {
  const wall = (cell) => {
    rects(cell, [[0, 0, 16, 16, 'sand'], [0, 2, 16, 1, 'wood'], [0, 0, 16, 2, 'bark_dark']]);
    dots(cell, 'wood_light', [[3, 5], [4, 5], [11, 9], [12, 9], [6, 11], [7, 11], [10, 4]]);
    dots(cell, 'bone', [[2, 4], [9, 7], [10, 7], [5, 9]]);
    for (const x of [0, 14]) rects(cell, [[x, 2, 2, 12, 'bark'], [x, 2, 1, 12, 'wood']]);
    // A stone foot
    rects(cell, [[0, 12, 16, 4, 'ink'], [0, 13, 7, 2, 'stone_dark'], [8, 13, 5, 2, 'stone_dark'], [14, 13, 2, 2, 'stone_dark'], [0, 13, 6, 1, 'stone'], [8, 13, 4, 1, 'stone'], [14, 13, 2, 1, 'stone']]);
  };
  wall(at(TILE.houseWall));
  const glass = at(TILE.houseWindow);
  wall(glass);
  part(glass, (g) => {
    rects(g, [[4, 4, 8, 7, 'wood'], [5, 5, 6, 5, 'flame'], [5, 5, 3, 2, 'gold'], [8, 5, 1, 5, 'bark'], [5, 7, 6, 1, 'bark'], [3, 10, 10, 1, 'wood_light']]);
  }, 'bark_dark');
  const door = at(TILE.houseDoor);
  wall(door);
  part(door, (g) => {
    box(g, 4, 2, 8, 14, WOOD);
    rects(g, [[6, 3, 1, 13, 'bark'], [9, 3, 1, 13, 'bark'], [4, 5, 8, 1, 'stone_dark'], [4, 12, 8, 1, 'stone_dark'], [10, 9, 1, 1, 'gold']]);
  }, 'bark_dark');

  const roof = at(TILE.roof);
  roof.rect(0, 0, 16, 16, 'rust');
  for (let row = 0; row < 4; row++) {
    rects(roof, [[0, row * 4 + 3, 16, 1, 'blood_dark']]);
    for (let x = row % 2 ? 1 : 5; x < 16; x += 8) rects(roof, [[x, row * 4, 1, 3, 'blood_dark'], [x + 1, row * 4 + 2, 1, 1, 'blood_dark']]);
  }
  for (const [x, y, w] of [[6, 0, 4], [2, 4, 3], [14, 8, 2], [2, 12, 5], [10, 12, 2]]) roof.rect(x, y, w, 1, 'ember');
}

function drawWalls(at) {
  const brick = (cell, x, y, width) => rects(cell, [
    [x, y, width, 4, 'stone_dark'], [x, y, width, 1, 'stone_light'], [x, y + 1, 1, 2, 'stone'], [x + 2, y + 2, 2, 1, 'stone'], [x, y + 3, width, 1, 'slate']
  ]);
  const wall = at(TILE.wall);
  wall.rect(0, 0, 16, 16, 'ink');
  for (let row = 0; row < 3; row++) for (const x of row % 2 ? [-4, 4, 12] : [0, 8]) brick(wall, x, 1 + row * 5, 7);
  wall.rect(0, 0, 16, 1, 'stone_light');
  dots(wall, 'moss', [[2, 12], [3, 13], [2, 13], [12, 7]]);
  // The top of a wall: slabs seen from above
  const top = at(TILE.wallTop);
  top.rect(0, 0, 16, 16, 'slate');
  for (const [x, y, w, h] of [[0, 0, 9, 7], [10, 0, 6, 7], [0, 8, 5, 8], [6, 8, 10, 8]]) box(top, x, y, w, h, ['stone_dark', 'stone', 'stone_light'], true);
  dots(top, 'stone_dark', [[3, 3], [4, 4], [12, 4], [9, 12], [10, 12]]);
}

/** Planks, fences and what people put up in the wild. */
function drawBuilt(at) {
  const planks = at(TILE.planks);
  // Long boards with one joint in every second row; more joints would look like bricks
  for (let y = 0; y < 16; y += 4) rects(planks, [[0, y, 16, 4, 'wood'], [0, y + 3, 16, 1, 'bark']]);
  rects(planks, [[4, 0, 1, 3, 'bark'], [11, 8, 1, 3, 'bark'], [6, 0, 7, 1, 'wood_light'], [1, 5, 8, 1, 'wood_light'], [0, 8, 6, 1, 'wood_light'], [9, 13, 6, 1, 'wood_light']]);
  dots(planks, 'bark_dark', [[3, 1], [5, 1], [10, 9], [12, 9]]);

  const well = at(TILE.well);
  part(well, (g) => rects(g, [[2, 2, 2, 8, 'wood'], [12, 2, 2, 8, 'bark']]));
  part(well, (g) => {
    box(g, 1, 7, 14, 8, ['slate', 'stone_dark', 'stone'], true);
    rects(g, [[4, 8, 8, 3, 'water_dark'], [5, 9, 4, 1, 'water_light'], [1, 12, 14, 1, 'slate'], [5, 13, 1, 2, 'slate'], [10, 13, 1, 2, 'slate'], [2, 7, 12, 1, 'stone_light']]);
  });
  rects(well, [[7, 3, 1, 6, 'sand'], [6, 6, 3, 2, 'wood_light']]);
  part(well, (g) => rects(g, [[1, 1, 14, 2, 'rust'], [2, 0, 12, 1, 'ember']]));

  const fence = at(TILE.fence);
  for (const y of [6, 11]) rects(fence, [[0, y - 1, 16, 4, 'ink'], [0, y, 16, 1, 'wood_light'], [0, y + 1, 16, 1, 'wood']]);
  for (const x of [2, 10]) part(fence, (g) => {
    box(g, x, 3, 4, 12, WOOD);
    rects(g, [[x + 1, 2, 2, 1, 'sand'], [x + 2, 7, 1, 5, 'bark']]);
  });

  const gate = at(TILE.gate);
  gate.rect(0, 0, 16, 16, 'ink');
  for (const x of [0, 5, 11]) box(gate, x, 0, 5, 16, WOOD);
  for (const y of [3, 11]) rects(gate, [[0, y - 1, 16, 4, 'ink'], [0, y, 16, 2, 'stone_dark'], [0, y, 16, 1, 'stone_light'], [2, y, 1, 1, 'white'], [13, y, 1, 1, 'white']]);
  part(gate, (g) => rects(g, [[7, 6, 3, 3, 'gold'], [8, 7, 1, 2, 'bark_dark']]));

  const bridge = at(TILE.bridgeBroken);
  rects(bridge, [[0, 0, 16, 16, 'water'], [2, 9, 5, 1, 'water_dark'], [9, 14, 4, 1, 'water_dark'], [3, 14, 4, 1, 'water_light']]);
  part(bridge, (g) => box(g, 2, 0, 3, 9, WOOD));
  part(bridge, (g) => line(g, [4, 3], [11, 5], 1.4, WOOD), 'bark_dark');
  part(bridge, (g) => box(g, 12, 7, 3, 7, WOOD));
  part(bridge, (g) => line(g, [8, 11], [13, 10], 1.2, WOOD), 'bark_dark');

  for (const x of [1, 6, 11]) part(at(TILE.stakes), (g) => {
    box(g, x, 4, 4, 12, WOOD);
    rects(g, [[x, 3, 4, 1, 'wood_light'], [x + 1, 2, 2, 1, 'sand'], [x + 1, 1, 1, 1, 'bone'], [x, 10, 4, 1, 'sand'], [x + 2, 6, 1, 3, 'bark']]);
  });

  const tent = at(TILE.tent, 2, 2);
  part(tent, (g) => line(g, [16, 1], [16, 6], 1, WOOD));
  part(tent, (g) => {
    for (let y = 0; y < 26; y++) {
      const half = 1 + Math.floor(y * 0.54);
      for (let x = -half; x < half; x++) {
        const side = x / half;
        const fold = (Math.round(side * 8) + 16) % 4 === 0;
        g.set(16 + x, 4 + y, side < -0.75 ? 'bone' : side > 0.6 ? 'wood' : fold ? 'wood_light' : 'sand');
      }
    }
    // The way in, with one flap folded back
    for (let y = 0; y < 17; y++) g.rect(16 - Math.floor(y / 3.4), 13 + y, Math.floor(y / 1.8) + 1, 1, y < 2 ? 'bark' : 'ink');
    for (let y = 4; y < 17; y++) g.rect(15 - Math.floor(y / 3), 13 + y, 1 + Math.floor(y / 8), 1, 'bone');
    rects(g, [[22, 21, 3, 3, 'crimson'], [23, 22, 2, 2, 'blood']]);
  });
}

/** Tiles for the village, the camps and the wilderness. */
export function drawWorldTiles(at) {
  drawFrost(at, makeRandom(1301));
  drawPine(at(TILE.pine, 3, 2));
  for (const [i, list] of [[[4, 3, 5], [12, 5, 5.5], [5, 11, 5.5], [13, 13, 4.5]], [[10, 2, 5.5], [2, 6, 4.5], [11, 10, 5.5], [4, 13, 5]]].entries()) {
    const cliff = at(TILE.cliff + i);
    cliff.rect(0, 0, 16, 16, 'ink');
    heap(cliff, list, STONE);
    dots(cliff, 'fog', list.map(([x, y]) => [Math.floor(x) - 2, Math.floor(y) - 3]).filter(([x, y]) => x > 0 && y > 0));
  }
  drawHouse(at);
  drawWalls(at);
  drawBuilt(at);
}
