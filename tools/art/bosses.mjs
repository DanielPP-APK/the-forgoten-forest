import { Canvas } from './canvas.mjs';
import { POSES } from './enemies.mjs';

const SIZE = 64;
const rects = (cell, list) => list.forEach(([x, y, width, height, name]) => cell.rect(x, y, width, height, name));

/** A filled ellipse with a lit top left and a dark rim. */
function lump(cell, cx, cy, rx, ry, [dark, main, light]) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      const far = Math.hypot(dx, dy);
      if (far > 1) continue;
      cell.set(x, y, far > 0.86 || dx * 0.5 + dy > 0.6 ? dark : dx + dy * 1.4 < -0.55 ? light : main);
    }
  }
}

/** A thick crooked line through points. */
function limb(cell, points, width, name, edge) {
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(ax + ((bx - ax) * s) / steps);
      const y = Math.round(ay + ((by - ay) * s) / steps);
      cell.rect(x, y, width, width, name);
      cell.set(x, y, edge);
    }
  }
}

/** A gardener grown into her own hedge: a skirt of roots, a bark body and a crown of thorns. */
function drawMatronBody(cell, { bob = 0, step = 0, crouch = false, bite = false, hurt = false }) {
  const y = Math.min(bob, 3) * (crouch ? 2 : 1) + (hurt ? 4 : 0);
  const sway = step * 2;
  for (const [i, x] of [12, 20, 29, 38, 47].entries()) {
    const reach = (i - 2) * 4 + (i % 2 ? sway : -sway);
    limb(cell, [[x + 2, 44], [x + reach / 2, 54], [x + reach, 61]], 4, 'bark', 'wood');
  }
  lump(cell, 32, 46 + y / 2, 18, 12, ['forest_black', 'forest', 'grass']);
  for (const [x, at] of [[20, 43], [28, 50], [40, 46], [45, 51], [24, 53], [36, 41]]) rects(cell, [[x, at + y / 2, 3, 2, 'moss'], [x + 1, at + y / 2, 1, 1, 'moss_light']]);
  rects(cell, [[26, 24 + y, 13, 20, 'bark'], [27, 24 + y, 3, 19, 'wood'], [36, 26 + y, 2, 17, 'bark_dark'], [31, 30 + y, 2, 9, 'bark_dark']]);
  // Arms: hanging, raised before an attack, thrown forward during it
  const left = crouch ? [[26, 27 + y], [15, 20], [11, 6]] : bite ? [[26, 27 + y], [12, 30], [3, 40]] : [[26, 27 + y], [17, 35 + y], [13, 45 + y]];
  const right = crouch ? [[37, 27 + y], [47, 20], [51, 6]] : bite ? [[37, 27 + y], [50, 30], [58, 40]] : [[37, 27 + y], [45, 35 + y], [49, 45 + y]];
  for (const arm of [left, right]) {
    limb(cell, arm, 4, 'bark', 'wood_light');
    const [hx, hy] = arm.at(-1);
    rects(cell, [[hx - 2, hy + 2, 2, 5, 'wood'], [hx + 1, hy + 3, 2, 5, 'wood'], [hx + 4, hy + 2, 2, 5, 'wood'], [hx - 1, hy, 6, 2, 'moss']]);
  }
  // Face, with hair of leaves
  lump(cell, 32, 17 + y, 9, 9, ['forest_dark', 'grass', 'moss']);
  rects(cell, [[27, 13 + y, 11, 11, 'sand'], [28, 12 + y, 9, 1, 'sand'], [28, 23 + y, 9, 2, 'wood_light'], [27, 13 + y, 2, 9, 'bone']]);
  const eyes = hurt ? 'bark_dark' : bite || crouch ? 'crimson' : 'moss_light';
  rects(cell, [[29, 17 + y, 3, 2, 'ink'], [34, 17 + y, 3, 2, 'ink'], [30, 17 + y, 1, 1, eyes], [35, 17 + y, 1, 1, eyes], [31, 21 + y, 4, bite || crouch ? 2 : 1, 'blood_dark']]);
  // Crown
  for (const [x, height] of [[22, 6], [26, 10], [31, 13], [36, 10], [40, 6]]) rects(cell, [[x, 11 + y - height + (x === 31 ? 1 : 0), 2, height, 'bark'], [x, 11 + y - height, 1, 2, 'bone']]);
  rects(cell, [[24, 9 + y, 3, 3, 'crimson'], [37, 9 + y, 3, 3, 'crimson'], [25, 9 + y, 1, 1, 'white'], [38, 9 + y, 1, 1, 'white']]);
}

/** Empty armor around a fire that never goes out, and a hammer as big as a door. */
function drawSmithBody(cell, { bob = 0, step = 0, crouch = false, bite = false, hurt = false }) {
  const y = Math.min(bob, 3) + (hurt ? 4 : 0);
  rects(cell, [
    [21 - step * 2, 46, 8, 13, 'slate_dark'], [35 + step * 2, 46, 8, 13, 'slate_dark'], [22 - step * 2, 46, 2, 12, 'stone_dark'], [36 + step * 2, 46, 2, 12, 'stone_dark'],
    [18 - step * 2, 58, 12, 4, 'ink'], [34 + step * 2, 58, 12, 4, 'ink']
  ]);
  lump(cell, 32, 34 + y, 17, 15, ['ink', 'slate_dark', 'stone_dark']);
  // The fire inside
  const core = hurt ? ['rust', 'rust', 'ember'] : ['ember', 'flame', 'gold'];
  rects(cell, [[25, 30 + y, 14, 11, 'ink'], [26, 31 + y, 12, 9, core[0]], [28, 32 + y, 8, 7, core[1]], [30, 34 + y, 4, 4, core[2]], [29, 30 + y, 1, 11, 'ink'], [34, 30 + y, 1, 11, 'ink']]);
  rects(cell, [[17, 45 + y, 30, 3, 'bark'], [30, 44 + y, 5, 5, 'gold']]);
  // Shoulders and helmet
  lump(cell, 16, 25 + y, 7, 6, ['ink', 'stone_dark', 'stone_light']);
  lump(cell, 48, 25 + y, 7, 6, ['ink', 'stone_dark', 'stone_light']);
  rects(cell, [[25, 8 + y, 14, 15, 'stone_dark'], [26, 7 + y, 12, 2, 'stone'], [25, 8 + y, 2, 13, 'stone'], [25, 14 + y, 14, 4, 'ink'], [31, 14 + y, 2, 9, 'ink'], [24, 22 + y, 16, 2, 'slate']]);
  rects(cell, [[28, 15 + y, 3, 2, hurt ? 'rust' : 'flame'], [34, 15 + y, 3, 2, hurt ? 'rust' : 'flame'], [21, 6 + y, 3, 7, 'bone'], [40, 6 + y, 3, 7, 'bone'], [22, 4 + y, 2, 3, 'fog'], [40, 4 + y, 2, 3, 'fog']]);
  limb(cell, [[15, 29 + y], [11, 38 + y], [15, 44 + y]], 5, 'slate_dark', 'stone');
  // Hammer: carried, lifted, then on the floor
  const hammer = (x, top, sideways) => rects(cell, sideways
    ? [[x - 14, top + 5, 14, 3, 'wood'], [x, top, 10, 14, 'stone_dark'], [x, top, 10, 2, 'fog'], [x + 8, top, 3, 14, 'ember'], [x + 9, top + 3, 2, 8, 'gold']]
    : [[x + 6, top + 9, 3, 24, 'wood'], [x, top, 15, 10, 'stone_dark'], [x, top, 15, 2, 'fog'], [x, top + 7, 15, 3, 'ember'], [x + 3, top + 8, 9, 2, 'gold']]);
  if (crouch) {
    limb(cell, [[47, 29], [50, 20], [49, 14]], 5, 'slate_dark', 'stone');
    hammer(43, 1, false);
  } else if (bite) {
    limb(cell, [[47, 29 + y], [50, 40], [46, 48]], 5, 'slate_dark', 'stone');
    hammer(52, 47, true);
  } else {
    limb(cell, [[47, 29 + y], [52, 36 + y], [51, 40 + y]], 5, 'slate_dark', 'stone');
    hammer(46, 18 + y, false);
  }
}

/** Your own green hood, far too large, over a face with nothing on it. Paper names hang from the cloak. */
function drawUnrememberedBody(cell, { bob = 0, step = 0, crouch = false, bite = false, hurt = false }) {
  const y = Math.min(bob, 3) + (hurt ? 5 : 0) + (crouch ? 3 : 0);
  // It floats: the cloak ends in rags
  for (const [i, x] of [16, 22, 28, 34, 40, 45].entries()) rects(cell, [[x + (i % 2 ? step : -step), 48 + y, 5, 8 + ((i * 5) % 7) - y, i % 2 ? 'forest_black' : 'forest_dark']]);
  lump(cell, 32, 38 + y, 17, 16, ['forest_black', 'forest_dark', 'forest']);
  rects(cell, [[24, 24 + y, 16, 26, 'forest_dark'], [30, 26 + y, 4, 26, 'ink'], [24, 26 + y, 1, 22, 'forest']]);
  for (const [x, at, turn] of [[18, 34, 0], [23, 42, 1], [38, 36, 1], [42, 43, 0], [20, 47, 1], [36, 47, 0]]) rects(cell, [[x + step * (turn ? 1 : -1), at + y, 4, 5, 'bone'], [x + 1 + step * (turn ? 1 : -1), at + 1 + y, 2, 1, 'bark'], [x + 1 + step * (turn ? 1 : -1), at + 3 + y, 2, 1, 'bark']]);
  // Long arms
  const left = crouch ? [[20, 28 + y], [11, 22], [8, 10]] : bite ? [[20, 28 + y], [9, 33], [2, 38]] : [[20, 28 + y], [14, 38 + y], [13, 49 + y]];
  const right = crouch ? [[41, 28 + y], [50, 22], [54, 10]] : bite ? [[41, 28 + y], [52, 33], [59, 38]] : [[41, 28 + y], [47, 38 + y], [48, 49 + y]];
  for (const arm of [left, right]) {
    limb(cell, arm, 3, 'forest_dark', 'forest');
    const [hx, hy] = arm.at(-1);
    rects(cell, [[hx - 1, hy, 5, 3, 'fog'], [hx - 1, hy + 3, 1, 4, 'fog'], [hx + 1, hy + 3, 1, 5, 'fog'], [hx + 3, hy + 3, 1, 4, 'fog']]);
  }
  // Hood and the empty face
  lump(cell, 32, 16 + y, 12, 13, ['forest_black', 'forest', 'grass_dark']);
  rects(cell, [[30, 1 + y, 4, 4, 'forest'], [25, 11 + y, 14, 14, 'ink'], [27, 10 + y, 10, 1, 'ink'], [27, 12 + y, 10, 11, 'bone'], [28, 23 + y, 8, 1, 'sand'], [27, 12 + y, 2, 10, 'white']]);
  if (hurt) rects(cell, [[32, 12 + y, 1, 5, 'ink'], [31, 16 + y, 1, 4, 'ink'], [33, 15 + y, 3, 1, 'ink'], [30, 19 + y, 1, 4, 'ink']]);
  else if (bite || crouch) rects(cell, [[29, 15 + y, 2, 3, 'violet'], [34, 15 + y, 2, 3, 'violet'], [30, 20 + y, 5, 2, 'violet']]);
}

function drawBoss(body, remains) {
  const sheet = new Canvas(10 * SIZE, 2 * SIZE);
  POSES.forEach((pose, i) => body(sheet.cell(i * SIZE, 0, SIZE, SIZE), pose));
  // Sinking into the ground, then what is left
  [10, 26].forEach((down, i) => body(sheet.cell(i * SIZE, SIZE + down, SIZE, SIZE - down), { hurt: true }));
  rects(sheet.cell(2 * SIZE, SIZE, SIZE, SIZE), remains);
  return sheet;
}

export const drawMatron = () => drawBoss(drawMatronBody, [
  [14, 56, 36, 5, 'bark'], [18, 53, 9, 4, 'wood'], [36, 54, 10, 3, 'wood'], [28, 51, 8, 7, 'sand'], [30, 53, 2, 1, 'ink'], [33, 53, 2, 1, 'ink'], [22, 51, 3, 3, 'crimson'], [42, 52, 3, 3, 'crimson'], [12, 59, 40, 2, 'forest']
]);
export const drawSmith = () => drawBoss(drawSmithBody, [
  [14, 55, 34, 6, 'slate_dark'], [18, 52, 11, 6, 'stone_dark'], [31, 50, 12, 9, 'stone_dark'], [32, 54, 10, 2, 'ink'], [44, 53, 11, 8, 'stone_dark'], [44, 53, 11, 2, 'fog'], [20, 58, 3, 2, 'ember'], [38, 59, 4, 1, 'ember']
]);
export const drawUnremembered = () => drawBoss(drawUnrememberedBody, [
  [12, 57, 40, 5, 'forest_dark'], [16, 54, 30, 4, 'forest'], [18, 55, 12, 1, 'grass_dark'], [27, 50, 11, 9, 'bone'], [27, 50, 2, 8, 'white'], [32, 50, 1, 4, 'ink'], [33, 53, 2, 1, 'ink'],
  [10, 59, 4, 3, 'bone'], [20, 60, 4, 2, 'bone'], [43, 58, 4, 4, 'bone'], [50, 60, 4, 2, 'bone'], [44, 59, 2, 1, 'bark']
]);
