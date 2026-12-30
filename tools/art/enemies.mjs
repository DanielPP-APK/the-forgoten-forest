import { Canvas } from './canvas.mjs';

// Sheet layout, one row per direction (down, up, right):
// idle 0-1, walk 2-5, windup 6, attack 7-8, hurt 9. The last row holds die 0-2.
export const POSES = [
  { bob: 0 }, { bob: 1 },
  { step: 1 }, { step: 0, bob: 1 }, { step: -1 }, { step: 0, bob: 1 },
  { bob: 3, crouch: true },
  { stretch: 3, step: 1, bite: true }, { stretch: 3, step: -1, bite: true },
  { bob: 1, hurt: true }
];

/** Wolves and boars share a body plan; `look` holds what differs. */
function drawBeast(cell, side, pose, look) {
  const { bob = 0, step = 0, stretch = 0, crouch = false, bite = false, hurt = false } = pose;
  const { dark, main, light, eye, bulk, tusks } = look;
  const top = 10 - bulk + bob;
  const leg = (x, forward) => cell.rect(x + forward, 18, 2, crouch ? 4 : 5, dark);

  if (side === 'right') {
    leg(8, -step * 2); leg(11, step * 2); leg(19, -step * 2); leg(22, step * 2);
    cell.rect(6, top, 18, 9 + bulk - (crouch ? 1 : 0), main);
    cell.rect(7, top, 16, 2, light);
    cell.rect(6, 17, 18, 2, dark);
    if (tusks) cell.rect(4, top + 2, 2, 3, dark);
    else {
      cell.rect(2, top + (hurt ? 5 : 1), 5, 2, main);
      cell.rect(1, top + (hurt ? 6 : 0), 2, 2, light);
    }
    const x = 21 + stretch;
    const y = top - (tusks ? 0 : 3) + (crouch ? 2 : 0);
    cell.rect(x, y, 7, 7, main);
    cell.rect(x, y, 6, 1, light);
    cell.rect(x + 6, y + 3, tusks ? 2 : 4, 3, tusks ? dark : light);
    cell.rect(x + 1, y - 2, 2, 2, dark);
    cell.set(x + 4, y + 2, eye);
    if (bite) cell.rect(x + 5, y + 6, 4, 1, 'white');
    if (tusks) cell.rect(x + 6, y + 2, 1, 2, 'bone');
    return;
  }

  const down = side === 'down';
  leg(10, 0); leg(20, 0);
  cell.rect(10 - bulk, top, 12 + bulk * 2, 10 + bulk, main);
  cell.rect(10 - bulk, top, 12 + bulk * 2, 2, light);
  if (!down) {
    cell.rect(15, top + 2 + step, 2, tusks ? 3 : 8, tusks ? dark : light);
    cell.rect(12, top - 2, 2, 2, dark);
    cell.rect(18, top - 2, 2, 2, dark);
    return;
  }
  const y = top + 1 + Math.floor(stretch / 2) + (crouch ? 2 : 0);
  cell.rect(11, y, 10, 8, main);
  cell.rect(11, y, 10, 1, light);
  cell.rect(11, y - 2, 2, 2, dark);
  cell.rect(19, y - 2, 2, 2, dark);
  cell.set(13, y + 3, eye);
  cell.set(18, y + 3, eye);
  cell.rect(14, y + 5, 4, 3, tusks ? dark : light);
  cell.rect(15, y + 5, 2, 1, 'ink');
  if (bite) cell.rect(14, y + 8, 4, 1, 'white');
  if (tusks) {
    cell.rect(13, y + 5, 1, 2, 'bone');
    cell.rect(18, y + 5, 1, 2, 'bone');
  }
}

function beastSheet(look) {
  const sheet = new Canvas(10 * 32, 4 * 24);
  ['down', 'up', 'right'].forEach((side, row) => {
    POSES.forEach((pose, i) => drawBeast(sheet.cell(i * 32, row * 24, 32, 24), side, pose, look));
  });
  [4, 8].forEach((bob, i) => drawBeast(sheet.cell(i * 32, 72, 32, 23), 'right', { bob, hurt: true }, look));
  const fallen = sheet.cell(64, 72, 32, 24);
  fallen.rect(5, 18, 21, 5, look.main);
  fallen.rect(6, 17, 18, 1, look.light);
  fallen.rect(24, 18, 5, 4, look.main);
  fallen.rect(5, 22, 23, 1, look.dark);
  return sheet;
}

export const drawWolf = () =>
  beastSheet({ dark: 'slate_dark', main: 'stone_dark', light: 'stone_light', eye: 'gold', bulk: 0, tusks: false });

export const drawBoar = () =>
  beastSheet({ dark: 'bark_dark', main: 'bark', light: 'wood', eye: 'crimson', bulk: 2, tusks: true });

export function drawSlime() {
  const sheet = new Canvas(10 * 16, 2 * 16);
  // Width and height of the body in each frame, and how far it is off the ground.
  const shapes = [
    [12, 9, 0], [13, 8, 0], [13, 7, 0], [10, 11, 1], [10, 11, 3], [12, 8, 0], [16, 5, 0], [10, 12, 2], [11, 11, 1], [14, 7, 0]
  ];
  const draw = (cell, [width, height, lift], eyes) => {
    const x = 8 - Math.ceil(width / 2);
    const y = 16 - height - lift;
    cell.rect(x + 1, y, width - 2, height, 'moss');
    cell.rect(x, y + 2, width, height - 3, 'moss');
    cell.rect(x + 2, y + 1, Math.max(2, width - 7), 2, 'moss_light');
    cell.rect(x + 1, y + height - 2, width - 2, 2, 'grass');
    if (!eyes) return;
    const eyeY = y + Math.floor(height / 2);
    cell.rect(6, eyeY, 1, 2, 'black');
    cell.rect(10, eyeY, 1, 2, 'black');
  };
  shapes.forEach((shape, i) => draw(sheet.cell(i * 16, 0, 16, 16), shape, true));
  [[14, 5, 0], [16, 3, 0]].forEach((shape, i) => draw(sheet.cell(i * 16, 16, 16, 16), shape, false));
  const splat = sheet.cell(32, 16, 16, 16);
  for (const [x, y, w] of [[1, 14, 4], [6, 15, 6], [12, 13, 3]]) splat.rect(x, y, w, 1, 'moss');
  return sheet;
}
