import { Canvas } from './canvas.mjs';

// Sheet layout, one row per direction (down, up, right), 16x24 frames:
// idle 0-1, walk 2-5, run 6-9, gather 10-13, hurt 14. Row 4 holds die 0-3.
// Attack poses are a sheet of their own: player_attack, 4 frames per direction.
const COLUMNS = 15;
const ROWS = 4;

// Leg lift for left and right foot, and body bob, for each step of a stride.
const STRIDE = [
  { left: 0, right: 2, bob: 0 },
  { left: 0, right: 0, bob: 1 },
  { left: 2, right: 0, bob: 0 },
  { left: 0, right: 0, bob: 1 }
];

function drawBody(cell, side, { left, right, bob, lean = 0 }) {
  const y = bob;
  const x = lean;

  if (side === 'right') {
    // Legs swing forward and back when seen from the side.
    cell.rect(6 - left, 19, 3, 4 - Math.min(left, 1), 'bark_dark');
    cell.rect(7 + right, 19, 3, 4 - Math.min(right, 1), 'bark');
  } else {
    cell.rect(5, 19, 2, 4 - left, 'bark');
    cell.rect(9, 19, 2, 4 - right, 'bark');
  }

  // Cloak
  cell.rect(4 + x, 11 + y, 8, 9, 'forest');
  cell.rect(3 + x, 13 + y, 10, 6, 'forest');
  cell.rect(4 + x, 11 + y, 2, 8, 'grass_light');
  cell.rect(11 + x, 13 + y, 2, 6, 'forest_dark');
  cell.rect(4 + x, 16 + y, 8, 1, 'wood');

  // Hood
  cell.rect(4 + x, 3 + y, 8, 9, 'grass_dark');
  cell.rect(5 + x, 2 + y, 6, 1, 'grass_light');
  cell.rect(4 + x, 3 + y, 1, 6, 'grass_light');
  cell.rect(11 + x, 5 + y, 1, 6, 'forest_dark');

  if (side === 'down') {
    cell.rect(5 + x, 6 + y, 6, 4, 'skin');
    cell.rect(5 + x, 5 + y, 6, 1, 'forest_dark');
    cell.set(6 + x, 7 + y, 'ink');
    cell.set(9 + x, 7 + y, 'ink');
    cell.rect(6 + x, 9 + y, 4, 1, 'skin_dark');
    cell.set(7 + x, 16 + y, 'gold');
    cell.set(8 + x, 16 + y, 'gold');
  }
  if (side === 'right') {
    cell.rect(8 + x, 6 + y, 4, 4, 'skin');
    cell.rect(8 + x, 5 + y, 4, 1, 'forest_dark');
    cell.set(10 + x, 7 + y, 'ink');
    cell.rect(8 + x, 9 + y, 3, 1, 'skin_dark');
    cell.rect(7 + x, 13 + y, 2, 4, 'forest_dark');
  }
}

export function drawPlayer() {
  const sheet = new Canvas(COLUMNS * 16, ROWS * 24);
  ['down', 'up', 'right'].forEach((side, row) => {
    const frame = (column) => sheet.cell(column * 16, row * 24, 16, 24);
    for (let i = 0; i < 2; i++) drawBody(frame(i), side, { left: 0, right: 0, bob: i });
    STRIDE.forEach((step, i) => {
      const lean = side === 'right' ? 1 : 0;
      drawBody(frame(2 + i), side, step);
      drawBody(frame(6 + i), side, { ...step, left: step.left * 1.5, right: step.right * 1.5, lean });
    });
  });
  // Gather: raise both hands, then bring them down.
  ['down', 'up', 'right'].forEach((side, row) => {
    [[7, 0], [5, 0], [13, 1], [15, 1]].forEach(([hand, bob], i) => {
      const cell = sheet.cell((10 + i) * 16, row * 24, 16, 24);
      drawBody(cell, side, { left: 0, right: 0, bob });
      if (side === 'right') cell.rect(12, hand, 3, 2, 'skin');
      else {
        cell.rect(1, hand, 2, 2, 'skin');
        cell.rect(13, hand, 2, 2, 'skin');
      }
    });
  });

  ['down', 'up', 'right'].forEach((side, row) => {
    drawBody(sheet.cell(14 * 16, row * 24, 16, 24), side, { left: 1, right: 0, bob: 2, lean: side === 'right' ? -1 : 0 });
  });

  // Die: sink to the ground until only the cloak is left.
  [0, 5, 10].forEach((bob, i) => {
    drawBody(sheet.cell(i * 16, 72, 16, 23), 'down', { left: 4, right: 4, bob });
  });
  const fallen = sheet.cell(48, 72, 16, 24);
  fallen.rect(1, 18, 14, 5, 'forest');
  fallen.rect(2, 17, 9, 1, 'grass_light');
  fallen.rect(10, 16, 5, 6, 'grass_dark');
  fallen.rect(1, 22, 14, 1, 'forest_dark');

  return sheet;
}

/** Wind up, swing, follow through, settle. The weapon itself is drawn by the game. */
export function drawPlayerAttack() {
  const sheet = new Canvas(4 * 16, 3 * 24);
  const poses = [
    { left: 0, right: 0, bob: 1, lean: -1, hand: [3, 9] },
    { left: 0, right: 1, bob: 0, lean: 1, hand: [13, 11] },
    { left: 0, right: 2, bob: 1, lean: 1, hand: [13, 14] },
    { left: 0, right: 0, bob: 1, lean: 0, hand: [12, 15] }
  ];
  ['down', 'up', 'right'].forEach((side, row) => {
    poses.forEach(({ hand: [x, y], ...pose }, i) => {
      const cell = sheet.cell(i * 16, row * 24, 16, 24);
      drawBody(cell, side, side === 'right' ? pose : { ...pose, lean: 0 });
      cell.rect(x, y, 2, 2, 'skin');
    });
  });
  return sheet;
}

export function drawShadow() {
  const sheet = new Canvas(14, 6);
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 14; x++) {
      if (Math.hypot((x - 6.5) / 7, (y - 2.5) / 3) <= 1) sheet.set(x, y, 'black', 96);
    }
  }
  return sheet;
}
