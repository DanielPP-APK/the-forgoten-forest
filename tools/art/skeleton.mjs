import { Canvas } from './canvas.mjs';
import { POSES } from './enemies.mjs';

/** The shield covers the body until a blow is raised: that is the moment to strike back. */
function drawBody(cell, side, { bob = 0, step = 0, stretch = 0, crouch = false, bite = false, hurt = false }) {
  const y = 2 + Math.min(bob, 2);
  const right = side === 'right';
  const x = right ? Math.min(2, stretch) - (hurt ? 1 : 0) : 0;
  cell.rect(5 - (right ? step * 2 : 0), 17, 2, 6 - Math.max(0, step), 'fog');
  cell.rect(9 + (right ? step * 2 : 0), 17, 2, 6 - Math.max(0, -step), 'fog');
  // Ribs over darkness, so it does not look like a person
  cell.rect(5 + x, 8 + y, 6, 8 - y + 2, 'ink');
  for (const row of [0, 2, 4]) cell.rect(4 + x, 9 + y + row, 8, 1, 'bone');
  cell.rect(7 + x, 8 + y, 2, 9 - y, 'fog');
  cell.rect(5 + x, 16, 6, 2, 'bark');
  // Skull
  cell.rect(4 + x, y, 8, 6, 'bone');
  cell.rect(5 + x, 6 + y, 6, 2, 'fog');
  cell.rect(4 + x, y, 8, 1, 'white');
  if (side === 'down') {
    cell.rect(5, 3 + y, 2, 2, 'ink');
    cell.rect(9, 3 + y, 2, 2, 'ink');
    cell.set(6, 3 + y, 'ice');
    cell.set(9, 3 + y, 'ice');
  }
  if (right) {
    cell.rect(8 + x, 3 + y, 3, 2, 'ink');
    cell.set(9 + x, 3 + y, 'ice');
  }
  // Sword: at the side, raised, then swung
  const [sx, sy, sw, sh] = crouch ? [1, 0, 2, 9] : bite ? [11, 13, 5, 2] : [2, 9, 1, 9];
  cell.rect(sx, sy, sw, sh, bite || crouch ? 'white' : 'stone_light');
  const open = crouch || bite || hurt;
  if (side === 'up') return;
  const shieldX = right ? (open ? 2 : 10 + x) : open ? 12 : 8;
  const width = open ? 3 : right ? 4 : 7;
  cell.rect(shieldX, 9 + y, width, 8, 'bark');
  cell.rect(shieldX, 9 + y, width, 1, 'stone_light');
  cell.rect(shieldX, 16 + y, width, 1, 'stone');
  if (!open) cell.rect(shieldX + (right ? 1 : 2), 11 + y, right ? 2 : 3, 3, 'rust');
}

export function drawSkeleton() {
  const sheet = new Canvas(10 * 16, 4 * 24);
  ['down', 'up', 'right'].forEach((side, row) => {
    POSES.forEach((pose, i) => drawBody(sheet.cell(i * 16, row * 24, 16, 24), side, pose));
  });
  [1, 2].forEach((bob, i) => drawBody(sheet.cell(i * 16, 72 + i * 3, 16, 24 - i * 3), 'right', { bob, hurt: true }));
  const fallen = sheet.cell(32, 72, 16, 24);
  for (const [x, y, width, height, name] of [
    [2, 18, 5, 4, 'bone'], [3, 19, 1, 1, 'ink'], [5, 19, 1, 1, 'ink'], [8, 20, 6, 1, 'fog'], [9, 22, 5, 1, 'bone'], [7, 18, 1, 4, 'fog'], [11, 17, 4, 2, 'bark']
  ]) fallen.rect(x, y, width, height, name);
  return sheet;
}
