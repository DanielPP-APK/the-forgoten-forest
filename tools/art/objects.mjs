import { Canvas } from './canvas.mjs';
import { ball, box, chain, dots, line, part, rects } from './shape.mjs';

const WOOD = ['bark', 'wood', 'wood_light'];
const STONE = ['slate', 'stone_dark', 'stone', 'stone_light'];

/** Four burning frames, then cold ash. */
export function drawCampfire() {
  const sheet = new Canvas(5 * 16, 16);
  const flames = [[8, 2.5, 5], [7, 2, 10], [9, 3, 4], [8, 1.5, 11]];
  for (let i = 0; i < 5; i++) {
    const cell = sheet.cell(i * 16, 0, 16, 16);
    const lit = i < 4;
    for (const x of [4, 8, 12]) part(cell, (g) => ball(g, x, 9.5, 1.8, 1.4, STONE));
    const logs = lit ? WOOD : ['ink', 'slate_dark', 'slate'];
    part(cell, (g) => line(g, [4, 12.6], [12, 10], 1.2, logs));
    part(cell, (g) => line(g, [4, 10], [12, 12.6], 1.2, logs));
    if (lit) {
      const [tip, top, spark] = flames[i];
      part(cell, (g) => {
        ball(g, 8, 8.8, 3.4, 3.4, ['ember']);
        line(g, [8, 7.5], [tip, top], 2.4, ['ember'], 0.6);
        ball(g, 8, 9.4, 2.3, 2.6, ['flame']);
        line(g, [8, 8.5], [tip, top + 3], 1.6, ['flame'], 0.6);
        ball(g, 8, 10.2, 1.3, 1.6, ['gold']);
      }, 'rust');
      dots(cell, 'flame', [[spark, 3], [16 - spark, 1]]);
    } else dots(cell, 'rust', [[7, 11], [9, 11]]);
    for (const [x, y] of [[2.6, 12], [13.4, 12], [5.6, 13.8], [10.4, 13.8]]) part(cell, (g) => ball(g, x, y, 1.9, 1.5, STONE));
  }
  return sheet;
}

export function drawGrave() {
  const sheet = new Canvas(16, 16);
  part(sheet, (g) => ball(g, 8, 13.6, 6.6, 1.8, ['bark', 'dirt', 'dirt_light']), 'bark_dark');
  part(sheet, (g) => {
    ball(g, 8, 5.5, 4, 4, ['stone_dark', 'stone', 'stone_light']);
    box(g, 4, 5, 8, 8, ['stone_dark', 'stone', 'stone_light']);
    rects(g, [[6, 5, 4, 1, 'slate'], [6, 7, 3, 1, 'slate'], [6, 9, 4, 1, 'slate'], [10, 10, 1, 2, 'stone_dark']]);
  });
  dots(sheet, 'moss', [[3, 12], [4, 11], [12, 12], [4, 13], [11, 13]]);
  return sheet;
}

export function drawMarker() {
  const sheet = new Canvas(7, 5);
  for (let y = 0; y < 4; y++) sheet.rect(y, y, 7 - y * 2, 1, y ? 'gold' : 'white');
  return sheet;
}

/** Points right, so the game can turn it to any angle. */
export function drawArrow() {
  const sheet = new Canvas(12, 5);
  part(sheet, (g) => {
    g.rect(1, 2, 8, 1, 'wood_light');
    rects(g, [[8, 1, 2, 3, 'stone_light'], [10, 2, 1, 1, 'white'], [0, 1, 2, 1, 'crimson'], [0, 3, 2, 1, 'crimson']]);
  });
  return sheet;
}

function drawChest(cell, open) {
  const bands = (g, y, height) => rects(g, [[3, y, 1, height, 'stone'], [12, y, 1, height, 'stone_dark']]);
  if (open) {
    part(cell, (g) => {
      box(g, 1, 7, 14, 6, ['bark_dark', 'bark', 'wood'], true);
      bands(g, 7, 6);
    });
  }
  part(cell, (g) => {
    box(g, 1, 14, 14, 9, WOOD);
    rects(g, [[2, 18, 12, 1, 'bark']]);
    bands(g, 14, 9);
    if (open) rects(g, [[2, 14, 12, 3, 'black'], [1, 13, 14, 1, 'wood_light']]);
  });
  if (open) return;
  part(cell, (g) => {
    box(g, 1, 9, 14, 6, WOOD, true);
    bands(g, 9, 6);
  });
  part(cell, (g) => rects(g, [[7, 13, 2, 4, 'gold'], [8, 14, 1, 2, 'bark_dark']]));
}

/** Workbench, chest, shelter and opened chest. Each stands on the bottom left of its 32x24 frame. */
export function drawProps() {
  const sheet = new Canvas(4 * 32, 24);
  const bench = sheet.cell(0, 0, 32, 24);
  part(bench, (g) => rects(g, [[1, 15, 2, 8, 'wood'], [13, 15, 2, 8, 'bark'], [3, 18, 10, 2, 'bark']]));
  part(bench, (g) => {
    box(g, 0, 10, 16, 6, WOOD);
    rects(g, [[1, 13, 14, 1, 'bark'], [9, 11, 1, 2, 'bark'], [5, 14, 4, 1, 'wood_light']]);
  });
  part(bench, (g) => rects(g, [[3, 6, 2, 5, 'wood_light'], [1, 4, 6, 3, 'stone_light'], [1, 4, 5, 1, 'white']]));
  part(bench, (g) => line(g, [9.5, 9], [14, 9], 1.2, ['stone_dark', 'stone', 'fog']));
  drawChest(sheet.cell(32, 0, 32, 24), false);

  // A sloping roof of branches and leaves, with a bedroll in the shade under it
  const shelter = sheet.cell(64, 0, 32, 24);
  part(shelter, (g) => g.rect(3, 12, 26, 11, 'bark_dark'));
  part(shelter, (g) => {
    box(g, 6, 17, 19, 5, ['blood_dark', 'blood', 'crimson'], true);
    box(g, 21, 16, 5, 5, ['sand', 'bone', 'white'], true);
  });
  for (const x of [1, 28]) part(shelter, (g) => box(g, x, 11, 3, 12, WOOD));
  part(shelter, (g) => {
    for (let row = 0; row < 4; row++) {
      const inset = 3 - row;
      for (let x = inset; x < 32 - inset; x++) {
        const leaf = (x + row * 2) % 4;
        for (let y = 0; y < (leaf === 1 || leaf === 2 ? 4 : 3); y++) {
          g.set(x, 1 + row * 3 + y, y === 0 && x < 22 ? 'moss' : leaf === 0 ? 'forest' : x > 24 ? 'grass_dark' : y > 1 ? 'grass' : 'grass_light');
        }
      }
    }
  }, 'forest_black');
  part(shelter, (g) => chain(g, [[4, 1.6], [16, 1], [28, 1.6]], 1, WOOD));
  drawChest(sheet.cell(96, 0, 32, 24), true);
  return sheet;
}
