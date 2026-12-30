import { Canvas } from './canvas.mjs';
import { POSES } from './enemies.mjs';

// Same layout as the other enemies: ten poses for down, up and right, then a row with die 0-2.

function drawGoblinBody(cell, side, { bob = 0, step = 0, stretch = 0, crouch = false, bite = false, hurt = false }) {
  const y = 4 + bob;
  const x = side === 'right' ? Math.min(2, stretch) - (hurt ? 1 : 0) : 0;
  cell.rect(5 - (side === 'right' ? step * 2 : 0), 19, 3, 4 - Math.max(0, step), 'moss');
  cell.rect(9 + (side === 'right' ? step * 2 : 0), 19, 3, 4 - Math.max(0, -step), 'moss');
  cell.rect(4 + x, 11 + y - 2, 8, 8 - bob, 'bark');
  cell.rect(4 + x, 14 + y - 2, 8, 1, 'sand');
  cell.rect(3 + x, 2 + y, 10, 7, 'moss');
  cell.rect(3 + x, 2 + y, 10, 1, 'moss_light');
  // Long ears
  if (side !== 'right') cell.rect(0, 4 + y, 3, 2, 'moss_light');
  cell.rect((side === 'right' ? 1 : 13) + x, 4 + y, 3, 2, 'moss_light');
  if (side === 'down') {
    cell.rect(5, 5 + y, 2, 1, 'gold');
    cell.rect(9, 5 + y, 2, 1, 'gold');
    cell.rect(6, 7 + y, 4, 1, bite ? 'white' : 'forest_black');
  }
  if (side === 'right') {
    cell.rect(9 + x, 5 + y, 2, 1, 'gold');
    cell.rect(12 + x, 6 + y, 2, 2, 'moss');
    cell.rect(9 + x, 7 + y, 3, 1, bite ? 'white' : 'forest_black');
  }
  // The blade: held low, raised before a blow, then swung
  const blade = crouch ? [12, 0, 2, 8] : bite ? [11, 14, 5, 2] : [13, 9, 2, 8];
  cell.rect(blade[0], blade[1], blade[2], blade[3], 'fog');
  cell.rect(crouch ? 11 : bite ? 10 : 12, crouch ? 8 : bite ? 13 : 16, 3, 2, 'bark_dark');
}

export function drawGoblin() {
  const sheet = new Canvas(10 * 16, 4 * 24);
  ['down', 'up', 'right'].forEach((side, row) => {
    POSES.forEach((pose, i) => drawGoblinBody(sheet.cell(i * 16, row * 24, 16, 24), side, pose));
  });
  [2, 6].forEach((bob, i) => drawGoblinBody(sheet.cell(i * 16, 72, 16, 23), 'right', { bob, hurt: true }));
  const fallen = sheet.cell(32, 72, 16, 24);
  fallen.rect(1, 18, 10, 5, 'bark');
  fallen.rect(10, 17, 5, 6, 'moss');
  fallen.rect(1, 22, 14, 1, 'forest_dark');
  return sheet;
}

function drawBearBody(cell, side, { bob = 0, step = 0, stretch = 0, crouch = false, bite = false, hurt = false }) {
  const top = 6 + Math.min(bob, 2);
  // Before a blow the bear rears up, which is easy to see from far away.
  const rise = crouch ? -5 : 0;
  const leg = (x, forward) => cell.rect(x + forward, 24, 4, 7, 'bark_dark');
  if (side === 'right') {
    leg(6, -step * 2); leg(11, step * 2); leg(23, -step * 2); leg(28, step * 2);
    cell.rect(4, top + 2, 28, 18, 'bark');
    cell.rect(6, top, 22, 4, 'wood');
    cell.rect(20, top - 2 + Math.floor(rise / 2), 11, 8, 'bark');
    cell.rect(4, 22, 28, 3, 'bark_dark');
    const x = 26 + Math.min(3, stretch) - (hurt ? 2 : 0);
    const y = top + 1 + rise;
    cell.rect(x, y, 9, 10, 'bark');
    cell.rect(x, y, 8, 2, 'wood');
    cell.rect(x + 1, y - 2, 3, 3, 'bark_dark');
    cell.rect(x + 8, y + 5, 3, 4, 'wood_light');
    cell.set(x + 10, y + 5, 'ink');
    cell.rect(x + 6, y + 3, 1, 2, 'gold');
    if (bite) cell.rect(x + 6, y + 9, 5, 2, 'white');
    if (crouch) cell.rect(33, 10, 4, 8, 'bark_dark');
    return;
  }
  leg(9, 0); leg(27, 0);
  cell.rect(8, top + 2 + rise, 24, 20 - rise, 'bark');
  cell.rect(10, top + rise, 20, 3, 'wood');
  if (side === 'up') {
    cell.rect(18, top + 16, 4, 3, 'bark_dark');
    cell.rect(13, top - 2 + rise, 3, 3, 'bark_dark');
    cell.rect(24, top - 2 + rise, 3, 3, 'bark_dark');
    return;
  }
  const y = top + 3 + rise + Math.floor(stretch / 2);
  cell.rect(13, y, 14, 12, 'bark');
  cell.rect(13, y, 14, 1, 'wood_light');
  cell.rect(12, y - 3, 4, 4, 'bark_dark');
  cell.rect(24, y - 3, 4, 4, 'bark_dark');
  cell.rect(16, y + 4, 1, 2, 'gold');
  cell.rect(23, y + 4, 1, 2, 'gold');
  cell.rect(17, y + 7, 6, 5, 'wood_light');
  cell.rect(19, y + 7, 2, 1, 'ink');
  if (bite) cell.rect(17, y + 11, 6, 1, 'white');
  if (crouch || bite) {
    for (const x of [6, 30]) {
      cell.rect(x, y + (bite ? 9 : 0), 4, 7, 'bark_dark');
      cell.rect(x, y + (bite ? 16 : -1), 4, 1, 'white');
    }
  }
}

export function drawBear() {
  const sheet = new Canvas(10 * 40, 4 * 32);
  ['down', 'up', 'right'].forEach((side, row) => {
    POSES.forEach((pose, i) => drawBearBody(sheet.cell(i * 40, row * 32, 40, 32), side, pose));
  });
  [4, 8].forEach((bob, i) => drawBearBody(sheet.cell(i * 40, 96 + bob, 40, 32 - bob), 'right', { hurt: true }));
  const fallen = sheet.cell(80, 96, 40, 32);
  fallen.rect(4, 20, 26, 11, 'bark');
  fallen.rect(6, 19, 21, 2, 'wood');
  fallen.rect(28, 23, 9, 8, 'bark');
  fallen.rect(4, 30, 33, 1, 'bark_dark');
  return sheet;
}
