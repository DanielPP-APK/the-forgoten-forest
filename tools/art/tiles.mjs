import { Canvas } from './canvas.mjs';
import { drawCaveTiles } from './cave-tiles.mjs';
import { drawForest } from './forest-tiles.mjs';
import { drawLairTiles } from './lair-tiles.mjs';
import { COLUMNS, ROWS } from './tile-index.mjs';
import { drawWorldTiles } from './world-tiles.mjs';

const SIZE = 16;

/** Every tile of the game on one sheet. Each group has its own random numbers, so one can change alone. */
export function drawTiles() {
  const sheet = new Canvas(COLUMNS * SIZE, ROWS * SIZE);
  const at = (index, wide = 1, high = 1) =>
    sheet.cell((index % COLUMNS) * SIZE, Math.floor(index / COLUMNS) * SIZE, wide * SIZE, high * SIZE);
  drawForest(at);
  drawWorldTiles(at);
  drawCaveTiles(at);
  drawLairTiles(at);
  return sheet;
}
