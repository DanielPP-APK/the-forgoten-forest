import { Canvas } from './canvas.mjs';
import { ball, box, dots, line, part } from './shape.mjs';

// Sheet layout, one row per direction (down, up, right):
// idle 0-1, walk 2-5, windup 6, attack 7-8, hurt 9. The last row holds die 0-2.
export const POSES = [
  { bob: 0 }, { bob: 1 },
  { step: 1 }, { step: 0, bob: 1 }, { step: -1 }, { step: 0, bob: 1 },
  { bob: 3, crouch: true },
  { stretch: 3, step: 1, bite: true }, { stretch: 3, step: -1, bite: true },
  { bob: 1, hurt: true }
];

const HIDE = ['bark_dark', 'bark', 'bark', 'wood'];
const FACE = ['bark_dark', 'bark', 'wood'];
const SNOUT = ['bark', 'wood', 'wood_light'];

function boarLeg(cell, x, lift, name) {
  part(cell, (g) => {
    g.rect(x, 16, 3, 6 - lift, name);
    g.rect(x, 21 - lift, 3, 1, 'stone_dark');
  });
}

function drawBoarPose(cell, side, { bob = 0, step = 0, stretch = 0, crouch = false, bite = false, hurt = false }) {
  const y = 12 + bob;
  const eye = hurt ? 'bark_dark' : 'crimson';
  if (side === 'right') {
    boarLeg(cell, 7 - step * 2, 0, 'bark_dark');
    boarLeg(cell, 19 + step * 2, 0, 'bark_dark');
    part(cell, (g) => line(g, [5, y - 1], [2, y - 3], 0.8, FACE));
    boarLeg(cell, 10 + step * 2, 0, 'bark');
    boarLeg(cell, 16 - step * 2, 0, 'bark');
    part(cell, (g) => {
      ball(g, 13, y, 9.5, 6.3, HIDE);
      // Bristles along the back
      for (let x = 7; x < 21; x += 2) g.rect(x, y - 7 + Math.round(Math.abs(x - 14) / 4), 1, 4, x % 4 === 1 ? 'ink' : 'bark_dark');
    });
    const [hx, hy] = [22 + (stretch ? 2 : 0) - (hurt ? 1 : 0), y + (crouch ? 3 : 1)];
    part(cell, (g) => {
      ball(g, hx, hy, 5, 4.8, FACE);
      box(g, hx + 3, hy - 1, 4, 5, SNOUT);
      g.rect(hx + 5, hy + 1, 1, 1, 'ink');
      line(g, [hx - 1.5, hy - 3], [hx - 3.5, hy - 6], 1.4, FACE, 0.6);
      g.rect(hx + 1, hy - 2, 1, 1, eye);
      if (bite) g.rect(hx + 2, hy + 3, 4, 1, 'blood_dark');
    });
    dots(cell, 'white', [[hx + 3, hy + 3], [hx + 4, hy + 2], [hx + 4, hy + 1], ...(bite ? [[hx + 5, hy]] : [])]);
    return;
  }
  boarLeg(cell, 10, Math.max(0, step), 'bark');
  boarLeg(cell, 19, Math.max(0, -step), 'bark_dark');
  const ears = (at) => part(cell, (g) => {
    line(g, [12, at], [10, at - 3], 1.5, FACE, 0.7);
    line(g, [20, at], [22, at - 3], 1.5, FACE, 0.7);
  });
  if (side === 'up') {
    ears(y - 5);
    part(cell, (g) => {
      ball(g, 16, y, 8.6, 7.6, HIDE);
      for (let i = 0; i < 5; i++) g.rect(15 + (i % 2), y - 7 + i * 2, 2, 2, i % 2 ? 'ink' : 'bark_dark');
      line(g, [16, y + 3], [17 + step, y + 6], 0.8, ['ink', 'bark_dark', 'wood']);
    });
    return;
  }
  part(cell, (g) => {
    ball(g, 16, y - 1, 8.6, 7.6, HIDE);
    for (let x = 11; x < 22; x += 2) g.rect(x, y - 9 + Math.round(Math.abs(x - 16) / 3), 1, 3, 'bark_dark');
  });
  const hy = y + 1 + (crouch ? 3 : 0) + (stretch ? 2 : 0);
  ears(hy - 3);
  part(cell, (g) => {
    ball(g, 16, hy, 6, 5.4, FACE);
    box(g, 13, hy + 1, 6, 4, SNOUT, true);
    dots(g, 'ink', [[14, hy + 2], [17, hy + 2]]);
    dots(g, eye, [[12, hy - 1], [19, hy - 1]]);
    if (bite) g.rect(14, hy + 4, 4, 1, 'blood_dark');
  });
  dots(cell, 'white', [[12, hy + 4], [11, hy + 3], [11, hy + 2], [19, hy + 4], [20, hy + 3], [20, hy + 2]]);
}

export function drawBoar() {
  const sheet = new Canvas(10 * 32, 4 * 24);
  ['down', 'up', 'right'].forEach((side, row) => {
    POSES.forEach((pose, i) => drawBoarPose(sheet.cell(i * 32, row * 24, 32, 24), side, pose));
  });
  [3, 6].forEach((bob, i) => drawBoarPose(sheet.cell(i * 32, 72, 32, 23), 'right', { bob, hurt: true }));
  const fallen = sheet.cell(64, 72, 32, 24);
  part(fallen, (g) => {
    ball(g, 13, 18, 10, 4.6, HIDE);
    for (let x = 6; x < 19; x += 2) g.rect(x, 13 + Math.round(Math.abs(x - 12) / 4), 1, 2, 'bark_dark');
  });
  part(fallen, (g) => {
    ball(g, 23, 19, 4.6, 3.6, FACE);
    box(g, 26, 18, 3, 4, SNOUT);
    g.rect(23, 18, 2, 1, 'ink');
  });
  for (const x of [8, 16]) part(fallen, (g) => g.rect(x, 21, 5, 2, 'bark_dark'));
  return sheet;
}

export function drawSlime() {
  const sheet = new Canvas(10 * 16, 2 * 16);
  const JELLY = ['grass_light', 'moss', 'moss', 'moss_light'];
  // Width and height of the body in each frame, and how far it is off the ground.
  const shapes = [
    [12, 9, 0], [13, 8, 0], [13, 7, 0], [10, 11, 1], [10, 11, 3], [12, 8, 0], [14, 5, 0], [10, 12, 2], [11, 11, 1], [14, 7, 0]
  ];
  const draw = (cell, [width, height, lift], look) => {
    const [bottom, radius] = [15 - lift, height * 0.62];
    part(cell, (g) => {
      ball(g, 8, bottom - height + radius, width / 2, radius, JELLY);
      // A flat foot, a little wider than the dome
      ball(g, 8, bottom - 2, width / 2, 2.2, ['grass', 'grass_light', 'moss']);
      g.rect(0, bottom, 16, 3, null);
      if (height > 6) g.rect(8 - Math.floor(width / 4), bottom - height + 2, 2, 1, 'bone');
      if (look === 'none') return;
      const y = bottom - Math.ceil(height / 2);
      for (const x of [5, 10]) g.rect(x, look === 'hurt' ? y + 1 : y, 1, look === 'hurt' || height < 6 ? 1 : 2, 'ink');
      if (look === 'open') g.rect(7, y + 2, 2, 2, 'forest_black');
      else if (height > 6) g.rect(7, y + 2, 2, 1, 'forest_dark');
    });
  };
  shapes.forEach((shape, i) => draw(sheet.cell(i * 16, 0, 16, 16), shape, i === 7 || i === 8 ? 'open' : i === 9 ? 'hurt' : 'calm'));
  [[13, 5, 0], [14, 3, 0]].forEach((shape, i) => draw(sheet.cell(i * 16, 16, 16, 16), shape, 'none'));
  part(sheet.cell(32, 16, 16, 16), (g) => {
    for (const [x, y, w] of [[2, 13, 4], [6, 14, 5], [11, 12, 3]]) g.rect(x, y, w, 1, 'moss');
    dots(g, 'moss_light', [[3, 13], [12, 12]]);
  });
  return sheet;
}
