// Draws the treasure maps from the real zone maps, so run this after moving a dig spot in Tiled:
//   npm run make:sketches -- --force
import { Canvas, readJson, writeGenerated } from './art/canvas.mjs';
import { TILE } from './art/tile-index.mjs';
import { spotsOf } from '../src/systems/treasureRules.js';

const [WIDTH, HEIGHT] = [120, 84]; // two pixels for each tile
// The X is never in the middle, or every map would look alike.
const SHIFTS = [[-9, 5], [8, 6], [-12, -5], [10, -6], [12, 5], [-10, 4]];
const spots = spotsOf(readJson('src/data/treasures.json').hunts);
const sheet = new Canvas(WIDTH * spots.length, HEIGHT);
const isOneOf = (first, count) => (tile) => tile >= first && tile < first + count;
const SOLID = [
  [(tile) => tile === TILE.water || tile === TILE.waterBank, 'water_light'],
  [(tile) => tile === TILE.trunk, 'moss'],
  [(tile) => [TILE.rock, TILE.copper, TILE.iron, TILE.bush, TILE.crystal].includes(tile), null],
  [isOneOf(TILE.houseWall, 4), 'rust'],
  [() => true, 'wood_light']
];

spots.forEach(({ id, zone }, i) => {
  const map = readJson(`public/assets/maps/map_${zone}.json`);
  const layer = (name) => map.layers.find((one) => one.name === name).data;
  const [ground, solid] = [layer('ground'), layer('solid')];
  const spot = map.layers.at(-1).objects.find(({ type, name }) => type === 'dig' && name === id);
  const [spotX, spotY] = [Math.floor(spot.x / 16), Math.floor(spot.y / 16)];
  const start = (at, shift, size, all) => Math.max(0, Math.min(all - size, at + shift - size / 2));
  const left = start(spotX, SHIFTS[i][0], WIDTH / 2, map.width);
  const top = start(spotY, SHIFTS[i][1], HEIGHT / 2, map.height);
  const cell = sheet.cell(i * WIDTH, 0, WIDTH, HEIGHT);
  cell.rect(0, 0, WIDTH, HEIGHT, 'bone');
  for (let y = 0; y < HEIGHT / 2; y++) {
    for (let x = 0; x < WIDTH / 2; x++) {
      const at = (top + y) * map.width + left + x;
      if (left + x >= map.width || top + y >= map.height) continue;
      const tile = solid[at] - 1;
      const path = isOneOf(TILE.path, 2)(ground[at] - 1) ? 'sand' : null;
      const color = tile >= 0 ? SOLID.find(([test]) => test(tile))[1] : path;
      if (color === 'moss') cell.rect(x * 2, y * 2 - 1, 2, 3, color);
      else if (color) cell.rect(x * 2, y * 2, 2, 2, color);
    }
  }
  const [x, y] = [(spotX - left) * 2, (spotY - top) * 2];
  for (let d = -4; d <= 4; d++) for (const side of [d, -d]) cell.rect(x + d, y + side, 2, 2, 'crimson');
  // A worn edge
  for (let edge = 0; edge < WIDTH; edge++) for (const row of [0, HEIGHT - 1]) cell.rect(edge, row - (edge % 7 === 0 ? 1 : 0), 1, edge % 7 === 0 ? 3 : 1, 'sand');
  for (let edge = 0; edge < HEIGHT; edge++) for (const column of [0, WIDTH - 1]) cell.rect(column - (edge % 6 === 0 ? 1 : 0), edge, edge % 6 === 0 ? 3 : 1, 1, 'sand');
});
writeGenerated('public/assets/sprites/sketches.png', sheet.toPng());
