import { Canvas } from './canvas.mjs';
import { POSES } from './enemies.mjs';
import { ball, box, dots, line, part, rects } from './shape.mjs';

// Same layout as the other enemies: ten poses for down, up and right, then a row with die 0-2.

const SKIN = ['grass_light', 'moss', 'moss_light'];
const RAGS = ['bark_dark', 'bark', 'wood'];

function goblinBlade(cell, { crouch, bite }) {
  const [from, to] = crouch ? [[12.5, 8], [13, 1.5]] : bite ? [[10, 15.5], [15, 16]] : [[13, 17], [14, 10]];
  part(cell, (g) => line(g, from, to, 1.1, ['stone', 'stone_light', 'white'], 0.7));
  part(cell, (g) => g.rect(Math.floor(from[0]) - 1, Math.floor(from[1]), 2, 2, 'moss'));
}

function drawGoblinPose(cell, side, pose) {
  const { bob = 0, step = 0, stretch = 0, bite = false, hurt = false } = pose;
  const right = side === 'right';
  const x = right ? Math.min(2, stretch) - (hurt ? 1 : 0) : 0;
  const y = Math.min(bob, 12);
  const foot = (at, lift) => part(cell, (g) => {
    g.rect(at, 18, 3, 4 - lift, 'grass_light');
    g.rect(at, 21 - lift, 3 + (right ? 1 : 0), 1, 'moss');
  });
  foot(5 - (right ? step * 2 : 0), right ? 0 : Math.max(0, step));
  foot(8 + (right ? step * 2 : 0), right ? 0 : Math.max(0, -step));
  if (side === 'up') goblinBlade(cell, pose);
  part(cell, (g) => {
    box(g, 4 + x, 12 + y, 8, 8 - Math.min(y, 3), RAGS, true);
    g.rect(4 + x, 16 + y, 8, 1, 'sand');
    if (side !== 'up') g.rect((right ? 10 : 7) + x, 16 + y, 2, 1, 'gold');
    if (y < 3) dots(g, 'bark_dark', [[6 + x, 19 + y], [9 + x, 19 + y]]);
  });
  const hy = 8 + y;
  const ear = (from, to) => part(cell, (g) => line(g, [from + x, hy], [to + x, hy - 2], 1.6, SKIN, 0.5));
  if (right) ear(4, 0.5);
  else {
    ear(3.5, 0.5);
    ear(12.5, 15.5);
  }
  part(cell, (g) => {
    ball(g, 8 + x, hy, 5, 4.6, SKIN);
    if (side === 'up') return rects(g, [[7, hy - 4, 2, 3, 'bark'], [7, hy - 5, 2, 1, 'bark_dark']]);
    const eye = hurt ? 'grass' : 'gold';
    if (right) {
      rects(g, [[9 + x, hy - 1, 2, 1, eye], [11 + x, hy - 1, 1, 1, 'ink'], [9 + x, hy - 2, 3, 1, 'grass'], [12 + x, hy, 2, 2, 'moss_light'], [9 + x, hy + 2, 3, 1, bite ? 'white' : 'forest_black']]);
      return;
    }
    rects(g, [[5, hy - 1, 2, 1, eye], [9, hy - 1, 2, 1, eye], [4, hy - 2, 3, 1, 'grass'], [9, hy - 2, 3, 1, 'grass'], [7, hy, 2, 1, 'moss_light'], [6, hy + 2, 4, 1, 'forest_black']]);
    dots(g, 'ink', hurt ? [] : [[6, hy - 1], [9, hy - 1]]);
    dots(g, 'white', bite ? [[6, hy + 2], [7, hy + 3], [8, hy + 3], [9, hy + 2]] : [[6, hy + 2], [9, hy + 2]]);
  });
  if (side !== 'up') goblinBlade(cell, pose);
}

export function drawGoblin() {
  const sheet = new Canvas(10 * 16, 4 * 24);
  ['down', 'up', 'right'].forEach((side, row) => {
    POSES.forEach((pose, i) => drawGoblinPose(sheet.cell(i * 16, row * 24, 16, 24), side, pose));
  });
  [2, 6].forEach((bob, i) => drawGoblinPose(sheet.cell(i * 16, 72, 16, 23), 'right', { bob, hurt: true }));
  const fallen = sheet.cell(32, 72, 16, 24);
  part(fallen, (g) => box(g, 1, 18, 8, 4, RAGS, true));
  part(fallen, (g) => line(g, [10, 18], [8, 15.5], 1.3, SKIN, 0.5));
  part(fallen, (g) => {
    ball(g, 11.5, 19, 3.4, 3.2, SKIN);
    g.rect(11, 19, 2, 1, 'forest_black');
  });
  return sheet;
}

const FUR = ['bark_dark', 'bark', 'bark', 'wood'];
const HEAD = ['bark_dark', 'bark', 'wood'];
const MUZZLE = ['wood', 'wood_light', 'sand'];

function bearLeg(cell, x, top, name) {
  part(cell, (g) => {
    g.rect(x, top, 5, 30 - top, name);
    dots(g, 'fog', [[x + 1, 29], [x + 3, 29]]);
  });
}

/** A raised or striking paw with claws. */
function paw(cell, from, to) {
  part(cell, (g) => {
    line(g, from, to, 2.8, HEAD, 2.6);
    const up = to[1] < from[1] ? -3 : 2;
    for (const i of [-2, 0, 2]) g.rect(Math.floor(to[0]) + i, Math.floor(to[1]) + up, 1, 2, 'white');
  });
}

function bearHead(cell, x, y, { bite, hurt }) {
  part(cell, (g) => {
    ball(g, x - 5, y - 4.5, 2.4, 2.4, HEAD);
    ball(g, x + 5, y - 4.5, 2.4, 2.4, HEAD);
  });
  part(cell, (g) => {
    ball(g, x, y, 7.2, 6.4, HEAD);
    ball(g, x, y + 3, 3.6, 3, MUZZLE);
    rects(g, [[x - 1, y + 1, 2, 1, 'ink'], [x - 1, y + 3, 2, 1, 'bark_dark']]);
    if (bite) rects(g, [[x - 2, y + 3, 4, 3, 'blood_dark'], [x - 2, y + 3, 1, 1, 'white'], [x + 1, y + 3, 1, 1, 'white'], [x - 2, y + 5, 4, 1, 'white']]);
    dots(g, hurt ? 'ink' : 'gold', [[x - 4, y - 1], [x + 3, y - 1]]);
  });
}

function drawBearPose(cell, side, pose) {
  const { bob = 0, step = 0, stretch = 0, crouch = false, bite = false, hurt = false } = pose;
  const y = 16 + Math.min(bob, 2);
  // Before a blow the bear rears up, which is easy to see from far away.
  if (side === 'right') {
    const rise = crouch ? 6 : 0;
    bearLeg(cell, 5 - step * 2, 21, 'bark_dark');
    if (!crouch) bearLeg(cell, 23 + step * 2, 20, 'bark_dark');
    bearLeg(cell, 10 + step * 2, 21, 'bark');
    part(cell, (g) => {
      ball(g, 15, y + 1, 12, 8.8, FUR);
      ball(g, 23, y - 2 - rise / 2, 8, 7.5, FUR);
      dots(g, 'bark_dark', [[10, y + 2], [11, y + 3], [16, y + 1], [17, y + 2], [22, y + 2], [23, y + 3], [13, y - 3], [20, y - 4]]);
    });
    if (!crouch) bearLeg(cell, 19 - step * 2, 21, 'bark');
    const [hx, hy] = [29 + Math.min(3, stretch) - (hurt ? 2 : 0), y - 3 - rise];
    part(cell, (g) => ball(g, hx - 3, hy - 4.5, 2.4, 2.4, HEAD));
    part(cell, (g) => {
      ball(g, hx, hy, 6, 5.6, HEAD);
      ball(g, hx + 4.5, hy + 2, 3.4, 2.6, MUZZLE);
      rects(g, [[hx + 6, hy, 2, 2, 'ink'], [hx + 3, hy + 3, 4, 1, 'bark_dark'], [hx + 1, hy - 1, 1, 1, hurt ? 'ink' : 'gold']]);
      if (bite) rects(g, [[hx + 3, hy + 3, 4, 2, 'blood_dark'], [hx + 4, hy + 3, 1, 1, 'white'], [hx + 6, hy + 3, 1, 1, 'white'], [hx + 3, hy + 5, 4, 1, 'wood_light']]);
    });
    if (crouch) paw(cell, [28, y], [35, y - 6]);
    if (bite) paw(cell, [27, y + 3], [34, y + 7]);
    return;
  }
  bearLeg(cell, 11, 22 - 0, step > 0 ? 'bark_dark' : 'bark');
  bearLeg(cell, 24, 22 - 0, step < 0 ? 'bark_dark' : 'bark');
  const rise = crouch ? 4 : 0;
  const body = () => part(cell, (g) => {
    ball(g, 20, y + 1 - rise / 2, 12, 10.5 + rise / 2, FUR);
    dots(g, 'bark_dark', [[12, y], [13, y + 1], [27, y + 1], [26, y + 2], [15, y + 6], [16, y + 7], [24, y + 6], [23, y + 7]]);
  });
  if (side === 'up') {
    if (crouch) for (const [from, to] of [[10, 6], [30, 34]]) paw(cell, [from, y - 1], [to, y - 7]);
    part(cell, (g) => {
      ball(g, 15, y - 10 - rise, 2.4, 2.4, HEAD);
      ball(g, 25, y - 10 - rise, 2.4, 2.4, HEAD);
      ball(g, 20, y - 6 - rise, 7, 6, HEAD);
    });
    body();
    part(cell, (g) => ball(g, 20.5, y + 8, 2, 1.8, HEAD));
    return;
  }
  body();
  bearHead(cell, 20, y - 3 - rise + (bite ? 2 : 0), { bite, hurt });
  if (crouch) for (const [from, to] of [[10, 6], [30, 34]]) paw(cell, [from, y - 1], [to, y - 7]);
  if (bite) for (const [from, to] of [[11, 7], [29, 33]]) paw(cell, [from, y + 1], [to, y + 8]);
}

export function drawBear() {
  const sheet = new Canvas(10 * 40, 4 * 32);
  ['down', 'up', 'right'].forEach((side, row) => {
    POSES.forEach((pose, i) => drawBearPose(sheet.cell(i * 40, row * 32, 40, 32), side, pose));
  });
  [4, 8].forEach((bob, i) => drawBearPose(sheet.cell(i * 40, 96 + bob, 40, 32 - bob), 'right', { hurt: true }));
  const fallen = sheet.cell(80, 96, 40, 32);
  part(fallen, (g) => ball(g, 16, 24, 13, 6.4, FUR));
  for (const x of [8, 19]) part(fallen, (g) => g.rect(x, 28, 7, 3, 'bark_dark'));
  part(fallen, (g) => ball(g, 27, 20.5, 2.2, 2.2, HEAD));
  part(fallen, (g) => {
    ball(g, 30, 25, 5.4, 4.8, HEAD);
    ball(g, 34, 27, 3.2, 2.4, MUZZLE);
    rects(g, [[36, 25, 1, 2, 'ink'], [30, 24, 2, 1, 'ink']]);
  });
  return sheet;
}
