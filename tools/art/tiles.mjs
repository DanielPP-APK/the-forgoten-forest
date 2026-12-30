import { Canvas, makeRandom } from './canvas.mjs';
import { drawCaveTiles } from './cave-tiles.mjs';
import { drawWorldTiles } from './world-tiles.mjs';
import { COLUMNS, ROWS, TILE } from './tile-index.mjs';

const SIZE = 16;

/** Scatter single pixels. */
function speckle(cell, random, count, names) {
  for (let i = 0; i < count; i++) {
    cell.set(
      Math.floor(random() * cell.width),
      Math.floor(random() * cell.height),
      names[Math.floor(random() * names.length)]
    );
  }
}

/** A leafy or rocky lump lit from the top left. `colors` runs from dark to light. */
function blob(cell, random, { cx, cy, rx, ry, colors, rough }) {
  for (let y = 0; y < cell.height; y++) {
    for (let x = 0; x < cell.width; x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      const distance = Math.hypot(dx, dy) + (random() - 0.5) * rough;
      if (distance > 1) continue;
      const light = 0.55 - dx * 0.3 - dy * 0.5 + (random() - 0.5) * rough * 1.5;
      const step = distance > 0.9 ? 0 : Math.floor(light * colors.length);
      cell.set(x, y, colors[Math.max(0, Math.min(colors.length - 1, step))]);
    }
  }
}

export function drawForestTiles() {
  const sheet = new Canvas(COLUMNS * SIZE, ROWS * SIZE);
  const random = makeRandom(1207);
  const at = (index, wide = 1, high = 1) =>
    sheet.cell((index % COLUMNS) * SIZE, Math.floor(index / COLUMNS) * SIZE, wide * SIZE, high * SIZE);

  for (let i = 0; i < 4; i++) {
    const cell = at(TILE.grass + i);
    cell.rect(0, 0, 16, 16, 'grass_dark');
    speckle(cell, random, 10, ['forest', 'grass']);
    for (let blade = 0; blade < i * 2; blade++) {
      const x = 1 + Math.floor(random() * 14);
      const y = 2 + Math.floor(random() * 12);
      cell.rect(x, y, 1, 2, 'grass');
    }
  }

  for (let i = 0; i < 2; i++) {
    const cell = at(TILE.path + i);
    cell.rect(0, 0, 16, 16, 'dirt');
    speckle(cell, random, 22, ['dirt_light', 'bark', 'dirt_light']);
  }

  const planks = at(TILE.planks);
  planks.rect(0, 0, 16, 16, 'wood');
  for (let y = 3; y < 16; y += 4) planks.rect(0, y, 16, 1, 'bark');
  planks.rect(5, 0, 1, 3, 'bark');
  planks.rect(11, 8, 1, 3, 'bark');

  for (const index of [TILE.water, TILE.waterBank]) {
    const cell = at(index);
    cell.rect(0, 0, 16, 16, 'water');
    speckle(cell, random, 8, ['water_dark']);
    cell.rect(3, 6, 5, 1, 'water_light');
    cell.rect(9, 12, 4, 1, 'water_light');
  }
  const bank = at(TILE.waterBank);
  bank.rect(0, 0, 16, 3, 'dirt');
  bank.rect(0, 3, 16, 2, 'water_dark');

  const tuft = at(TILE.tuft);
  for (const [x, y, h] of [[4, 8, 5], [6, 6, 7], [8, 9, 4], [10, 7, 6]]) {
    tuft.rect(x, y, 1, h, 'grass_light');
    tuft.set(x, y, 'moss');
  }

  const flower = at(TILE.flower);
  for (const [x, y] of [[4, 5], [10, 9]]) {
    flower.rect(x, y + 1, 1, 4, 'moss');
    flower.rect(x - 1, y, 3, 1, 'orchid');
    flower.set(x, y - 1, 'orchid');
    flower.set(x, y, 'gold');
  }

  const mushroom = at(TILE.mushroom);
  mushroom.rect(6, 10, 2, 3, 'bone');
  mushroom.rect(4, 8, 6, 2, 'blood');
  mushroom.rect(5, 7, 4, 1, 'crimson');
  mushroom.set(6, 8, 'bone');

  const pebbles = at(TILE.pebbles);
  for (const [x, y, w] of [[3, 5, 3], [10, 8, 2], [6, 12, 2]]) {
    pebbles.rect(x, y, w, 1, 'stone');
    pebbles.rect(x, y + 1, w, 1, 'stone_dark');
  }

  blob(at(TILE.rock), random, {
    cx: 8, cy: 9, rx: 7.8, ry: 6.8, rough: 0.12,
    colors: ['slate', 'stone_dark', 'stone', 'stone_light']
  });

  for (let i = 0; i < 2; i++) {
    const cell = at(TILE.thicket + i);
    cell.rect(0, 0, 16, 16, 'forest_black');
    blob(cell, random, {
      cx: 8, cy: 8, rx: 9.5, ry: 9, rough: 0.35,
      colors: ['forest_black', 'forest_dark', 'forest']
    });
  }

  const stump = at(TILE.stump);
  stump.rect(3, 6, 10, 8, 'bark');
  stump.rect(3, 6, 2, 8, 'wood');
  stump.rect(4, 3, 8, 5, 'wood_light');
  stump.rect(6, 4, 4, 3, 'wood');
  stump.set(7, 5, 'wood_light');

  const wall = at(TILE.wall);
  const wallTop = at(TILE.wallTop);
  wall.rect(0, 0, 16, 16, 'stone_dark');
  for (let row = 0; row < 4; row++) {
    wall.rect(0, row * 4 + 3, 16, 1, 'slate_dark');
    for (let x = row % 2 ? 3 : 7; x < 16; x += 8) wall.rect(x, row * 4, 1, 3, 'slate_dark');
  }
  wall.rect(0, 0, 16, 1, 'stone_light');
  wallTop.rect(0, 0, 16, 16, 'stone_dark');
  speckle(wallTop, random, 14, ['stone', 'slate']);

  const trunk = at(TILE.trunk);
  trunk.rect(4, 0, 8, 14, 'bark');
  trunk.rect(5, 0, 2, 13, 'wood');
  trunk.rect(10, 0, 2, 14, 'bark_dark');
  trunk.rect(2, 12, 12, 2, 'bark');
  trunk.rect(3, 14, 3, 1, 'bark_dark');
  trunk.rect(10, 14, 3, 1, 'bark_dark');

  for (const index of [TILE.bush, TILE.bushEmpty]) {
    blob(at(index), random, {
      cx: 8, cy: 9, rx: 7.8, ry: 6.8, rough: 0.25,
      colors: ['forest_black', 'forest', 'grass', 'moss']
    });
  }
  for (const [x, y] of [[4, 7], [8, 5], [11, 8], [6, 11], [10, 12]]) {
    at(TILE.bush).rect(x, y, 2, 2, 'crimson');
    at(TILE.bush).set(x, y, 'bone');
  }

  blob(at(TILE.canopy, 3, 2), random, {
    cx: 24, cy: 16, rx: 23, ry: 15.8, rough: 0.16,
    colors: ['forest_black', 'forest_dark', 'forest', 'grass_dark', 'grass_light']
  });

  // Copper: a rock with green and orange veins. Drawn last, so the other tiles stay the same.
  const copper = at(TILE.copper);
  blob(copper, random, {
    cx: 8, cy: 9, rx: 7.8, ry: 6.8, rough: 0.12,
    colors: ['slate', 'stone_dark', 'stone', 'stone_light']
  });
  for (const [x, y, width] of [[4, 6, 3], [6, 7, 2], [9, 5, 3], [10, 9, 3], [5, 11, 3], [8, 12, 2]]) {
    copper.rect(x, y, width, 2, 'ember');
    copper.set(x, y, 'flame');
    copper.set(x + width - 1, y + 1, 'water_light');
  }
  drawWorldTiles({ at, random, speckle, blob });
  drawCaveTiles({ at, random, speckle, blob });
  return sheet;
}
