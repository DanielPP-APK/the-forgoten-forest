import { Canvas } from './canvas.mjs';
import { POSES } from './enemies.mjs';
import { ball, box, dots, line, part, rects } from './shape.mjs';

const BONE = ['stone_light', 'fog', 'bone', 'white'];
const STEEL = ['stone', 'stone_light', 'white'];

/** The shield covers the body until a blow is raised: that is the moment to strike back. */
function drawSkeletonPose(cell, side, { bob = 0, step = 0, stretch = 0, crouch = false, bite = false, hurt = false }) {
  const y = Math.min(bob, 2);
  const right = side === 'right';
  const x = right ? Math.min(2, stretch) - (hurt ? 1 : 0) : 0;
  const leg = (at, lift) => part(cell, (g) => rects(g, [[at, 16, 1, 6 - lift, 'fog'], [at, 21 - lift, 2, 1, 'bone']]));
  leg(6 - (right ? step * 2 : 0), right ? 0 : Math.max(0, step));
  leg(9 + (right ? step * 2 : 0), right ? 0 : Math.max(0, -step));
  const sword = () => {
    const [from, to] = crouch ? [[2.5, 9], [2.5, 1.5]] : bite ? [[10, 14.5], [15, 14.5]] : [[2.5, 16], [2.5, 9]];
    part(cell, (g) => line(g, from, to, 0.9, STEEL));
    part(cell, (g) => g.rect(Math.floor(from[0]) - 1, Math.floor(from[1]), bite ? 1 : 3, bite ? 2 : 1, 'rust'));
  };
  if (side !== 'up' && !bite) sword();
  // Ribs over darkness, so it does not look like a person
  part(cell, (g) => {
    g.rect(5 + x, 10 + y, 6, 7 - y, 'black');
    for (const row of [0, 2, 4]) rects(g, [[4 + x, 10 + y + row, 8, 1, 'bone'], [10 + x, 10 + y + row, 2, 1, 'stone_light']]);
    g.rect(7 + x, 10 + y, 2, 7 - y, 'fog');
    g.rect(5 + x, 16, 6, 1, 'bark');
  });
  part(cell, (g) => {
    const top = 1 + y;
    ball(g, 8 + x, top + 3.5, 4.6, 3.9, BONE);
    if (side === 'up') return dots(g, 'stone_light', [[8, top + 1], [9, top + 2], [8, top + 3]]);
    g.rect((right ? 7 : 6) + x, top + 7, 4, 1, 'fog');
    dots(g, 'ink', right ? [[8 + x, top + 7], [10 + x, top + 7]] : [[7, top + 7], [9, top + 7]]);
    const glow = hurt ? 'ink' : 'ice';
    if (right) rects(g, [[8 + x, top + 3, 3, 2, 'ink'], [9 + x, top + 3, 1, 1, glow], [11 + x, top + 5, 1, 1, 'ink']]);
    else rects(g, [[5, top + 3, 2, 2, 'ink'], [9, top + 3, 2, 2, 'ink'], [6, top + 3, 1, 1, glow], [9, top + 3, 1, 1, glow], [7, top + 5, 2, 1, 'stone_light']]);
  });
  if (side === 'up') return sword();
  const open = crouch || bite || hurt;
  const at = right ? (open ? 2 : 10 + x) : open ? 12 : 8;
  const width = open ? 2 : right ? 3 : 6;
  part(cell, (g) => {
    box(g, at, 10 + y, width, 8, ['bark_dark', 'bark', 'wood'], !open && !right);
    g.rect(at, 11 + y, width, 1, 'stone_light');
    g.rect(at, 16 + y, width, 1, 'stone');
    if (!open) rects(g, [[at + (right ? 1 : 2), 13 + y, right ? 1 : 2, 2, 'rust'], [at + (right ? 1 : 2), 13 + y, 1, 1, 'ember']]);
  });
  if (bite) sword();
}

export function drawSkeleton() {
  const sheet = new Canvas(10 * 16, 4 * 24);
  ['down', 'up', 'right'].forEach((side, row) => {
    POSES.forEach((pose, i) => drawSkeletonPose(sheet.cell(i * 16, row * 24, 16, 24), side, pose));
  });
  [1, 2].forEach((bob, i) => drawSkeletonPose(sheet.cell(i * 16, 72 + i * 4, 16, 23 - i * 4), 'right', { bob, hurt: true }));
  const fallen = sheet.cell(32, 72, 16, 24);
  part(fallen, (g) => rects(g, [[8, 19, 6, 1, 'fog'], [9, 21, 5, 1, 'bone'], [7, 17, 1, 4, 'fog'], [11, 16, 3, 2, 'bark']]));
  part(fallen, (g) => {
    ball(g, 4, 19.5, 2.9, 2.7, BONE);
    dots(g, 'ink', [[3, 19], [5, 19]]);
  });
  return sheet;
}
