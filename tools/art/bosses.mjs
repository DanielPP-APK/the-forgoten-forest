import { Canvas } from './canvas.mjs';
import { POSES } from './enemies.mjs';
import { ball, box, chain, dots, line, part, rects } from './shape.mjs';

const SIZE = 64;
const BARK = ['bark_dark', 'bark', 'wood', 'wood_light'];
const LEAVES = ['forest_dark', 'forest', 'grass_dark', 'grass_light'];
const BONE = ['sand', 'bone', 'white'];

/** A leafy lump with lighter sprigs on it. */
function shrub(cell, cx, cy, rx, ry) {
  part(cell, (g) => {
    ball(g, cx, cy, rx, ry, LEAVES);
    for (let i = 0; i < 26; i++) {
      const [x, y] = [Math.round(cx + Math.cos(i * 2.4) * rx * Math.sqrt(i / 28)), Math.round(cy + Math.sin(i * 2.4) * ry * Math.sqrt(i / 28))];
      const lit = x - cx + (y - cy) < 0;
      dots(g, lit ? 'moss' : 'grass', [[x, y], [x + 1, y - 1]]);
      g.set(x + 1, y, lit ? 'grass_light' : 'forest_dark');
    }
  }, 'forest_black');
}

/** A gardener grown into her own hedge: a skirt of roots, a bark body and a crown of thorns. */
function drawMatronPose(cell, { bob = 0, step = 0, crouch = false, bite = false, hurt = false }) {
  const y = Math.min(bob, 3) * (crouch ? 2 : 1) + (hurt ? 4 : 0);
  for (const [i, x] of [13, 22, 32, 42, 51].entries()) {
    const reach = (i - 2) * 4 + (i % 2 ? step : -step) * 2;
    part(cell, (g) => chain(g, [[x, 46], [x + reach / 2, 54], [x + reach, 60]], 3.2, BARK, 1.2));
  }
  shrub(cell, 32, 46 + Math.floor(y / 2), 19, 11);
  for (const [x, at] of [[20, 44], [44, 47], [30, 53]]) part(cell, (g) => {
    ball(g, x, at + Math.floor(y / 2), 2.2, 2.2, ['blood', 'crimson', 'crimson']);
    g.rect(x - 1, at + Math.floor(y / 2) - 1, 1, 1, 'white');
  });
  part(cell, (g) => {
    line(g, [32, 27 + y], [32, 42], 6.5, BARK, 5.4);
    rects(g, [[29, 29 + y, 1, 12, 'bark_dark'], [34, 32 + y, 1, 11, 'bark_dark'], [32, 27 + y, 1, 6, 'bark'], [36, 30 + y, 1, 6, 'bark_dark']]);
  });
  // Arms: hanging, raised before an attack, thrown forward during it
  const hanging = [[25, 28 + y], [17, 36 + y], [14, 46 + y]];
  const left = crouch ? [[25, 28 + y], [14, 21], [11, 9]] : bite ? [[25, 28 + y], [13, 31], [6, 42]] : hanging;
  for (const mirror of [false, true]) {
    const points = left.map(([px, py]) => [mirror ? 64 - px : px, py]);
    const [hx, hy] = points.at(-1);
    const down = crouch ? -1 : 1;
    for (const dx of [-3, 0, 3]) part(cell, (g) => line(g, [hx + dx * 0.6, hy], [hx + dx * 1.3, hy + down * 7], 1.4, BARK, 0.5));
    part(cell, (g) => chain(g, points, 3, BARK, 2.2));
    part(cell, (g) => ball(g, hx, hy, 3, 2, LEAVES), 'forest_black');
  }
  // Hair of leaves, then the face
  shrub(cell, 32, 17 + y, 11, 10);
  part(cell, (g) => {
    ball(g, 32, 18 + y, 6.4, 7.4, ['wood_light', 'sand', 'bone', 'bone']);
    const eyes = hurt ? 'bark_dark' : bite || crouch ? 'crimson' : 'moss_light';
    rects(g, [[28, 16 + y, 3, 3, 'ink'], [33, 16 + y, 3, 3, 'ink'], [29, 17 + y, 1, 1, eyes], [34, 17 + y, 1, 1, eyes], [28, 15 + y, 3, 1, 'wood'], [33, 15 + y, 3, 1, 'wood']]);
    rects(g, bite || crouch ? [[30, 21 + y, 4, 3, 'blood_dark'], [30, 21 + y, 1, 1, 'white'], [33, 21 + y, 1, 1, 'white']] : [[30, 22 + y, 4, 1, 'blood_dark']]);
    dots(g, 'wood_light', [[27, 20 + y], [28, 21 + y], [36, 20 + y], [36, 21 + y], [32, 19 + y], [32, 20 + y]]);
  }, 'bark_dark');
  // Crown
  for (const [from, to] of [[22, 18], [27, 25], [32, 32], [37, 39], [42, 46]]) {
    const height = 11 - Math.abs(from - 32) * 0.5;
    part(cell, (g) => line(g, [from, 11 + y], [to, 11 + y - height], 1.8, BARK, 0.6));
  }
  part(cell, (g) => chain(g, [[21, 13 + y], [27, 10 + y], [32, 9.5 + y], [37, 10 + y], [43, 13 + y]], 1.5, BARK));
  for (const x of [25, 39]) part(cell, (g) => {
    ball(g, x, 10 + y, 2.6, 2.4, ['blood', 'crimson', 'crimson']);
    rects(g, [[x - 1, 9 + y, 1, 1, 'white'], [x, 10 + y, 1, 1, 'blood_dark']]);
  });
}

const PLATE = ['ink', 'slate_dark', 'slate', 'stone_dark', 'stone'];
const STEEL = ['slate', 'stone_dark', 'stone', 'stone_light'];

/** A block of iron with a glowing face, on a long handle. */
function hammer(cell, x, y, sideways) {
  const [from, to] = sideways ? [[x - 16, y + 8], [x, y + 8]] : [[x + 8, y + 10], [x + 8, y + 36]];
  part(cell, (g) => line(g, from, to, 1.6, BARK));
  part(cell, (g) => {
    const [w, h] = sideways ? [10, 16] : [17, 11];
    box(g, x, y, w, h, ['slate', 'stone_dark', 'fog']);
    if (sideways) rects(g, [[x + 2, y + 2, 1, 12, 'stone'], [x + 7, y, 3, 16, 'ember'], [x + 8, y + 2, 2, 12, 'flame'], [x + 9, y + 5, 1, 6, 'gold']]);
    else rects(g, [[x + 2, y + 2, 13, 1, 'stone'], [x, y + 8, 17, 3, 'ember'], [x + 2, y + 9, 13, 2, 'flame'], [x + 5, y + 10, 7, 1, 'gold']]);
  });
}

/** Empty armor around a fire that never goes out, and a hammer as big as a door. */
function drawSmithPose(cell, { bob = 0, step = 0, crouch = false, bite = false, hurt = false }) {
  const y = Math.min(bob, 3) + (hurt ? 4 : 0);
  for (const [x, move] of [[25, -step * 2], [39, step * 2]]) {
    part(cell, (g) => {
      box(g, x - 4 + move, 45, 9, 13, ['ink', 'slate_dark', 'stone_dark']);
      rects(g, [[x - 2 + move, 49, 5, 3, 'slate'], [x - 2 + move, 49, 5, 1, 'stone']]);
    });
    part(cell, (g) => box(g, x - 6 + move, 57, 13, 5, ['ink', 'slate_dark', 'slate'], true));
  }
  const arm = (points) => {
    part(cell, (g) => chain(g, points, 3.6, PLATE, 3));
    part(cell, (g) => ball(g, ...points.at(-1), 3.8, 3.8, STEEL));
  };
  arm([[16, 28 + y], [11, 37 + y], [14, 45 + y]]);
  part(cell, (g) => {
    ball(g, 32, 34 + y, 17, 14.5, PLATE);
    for (const [x, at] of [[19, 31], [21, 40], [44, 31], [42, 41], [32, 23]]) g.rect(x, at + y, 2, 1, 'fog');
  });
  // The fire inside, behind bars
  part(cell, (g) => {
    ball(g, 32, 35 + y, 8, 7, ['black']);
    const core = hurt ? ['rust', 'rust', 'ember'] : ['ember', 'flame', 'gold'];
    ball(g, 32, 36.5 + y, 6.6, 5.4, [core[0]]);
    ball(g, 32, 37.5 + y, 4.8, 4, [core[1]]);
    ball(g, 32, 38.5 + y, 2.8, 2.6, [core[2]]);
    for (const x of [28, 32, 36]) g.rect(x - 1, 28 + y, 1, 15, 'ink');
  }, 'stone_dark');
  part(cell, (g) => rects(g, [[18, 45 + y, 28, 3, 'bark'], [18, 45 + y, 26, 1, 'wood']]));
  part(cell, (g) => box(g, 29, 43 + y, 7, 6, ['ember', 'flame', 'gold'], true));
  for (const x of [16, 48]) part(cell, (g) => {
    ball(g, x, 25 + y, 7.6, 6.4, STEEL);
    dots(g, 'fog', [[x - 3, 23 + y], [x + 3, 26 + y], [x, 28 + y]]);
  });
  // Horns and helmet
  for (const side of [-1, 1]) part(cell, (g) => chain(g, [[32 + side * 7, 13 + y], [32 + side * 12, 10 + y], [32 + side * 12, 4 + y]], 2.2, BONE, 0.6));
  part(cell, (g) => {
    box(g, 25, 8 + y, 14, 15, ['slate', 'stone_dark', 'stone_light'], true);
    rects(g, [[27, 6 + y, 10, 2, 'stone'], [31, 5 + y, 2, 9, 'stone_light'], [25, 13 + y, 14, 5, 'black'], [31, 13 + y, 2, 8, 'stone'], [28, 20 + y, 1, 2, 'black'], [30, 20 + y, 1, 2, 'black'], [34, 20 + y, 1, 2, 'black'], [36, 20 + y, 1, 2, 'black']]);
    const eye = hurt ? 'rust' : 'flame';
    rects(g, [[27, 15 + y, 3, 2, eye], [34, 15 + y, 3, 2, eye], [28, 15 + y, 1, 1, hurt ? 'rust' : 'gold'], [35, 15 + y, 1, 1, hurt ? 'rust' : 'gold']]);
  });
  // Hammer: carried, lifted, then on the floor
  if (crouch) {
    hammer(cell, 41, 1, false);
    arm([[47, 28], [51, 21], [49, 14]]);
  } else if (bite) {
    hammer(cell, 53, 45, true);
    arm([[47, 28 + y], [50, 39], [45, 50]]);
  } else {
    hammer(cell, 45, 18 + y, false);
    arm([[47, 28 + y], [52, 35 + y], [53, 40 + y]]);
  }
}

const CLOAK = ['forest_black', 'forest_dark', 'forest', 'grass_dark'];

/** Your own green hood, far too large, over a face with nothing on it. Paper names hang from the cloak. */
function drawUnrememberedPose(cell, { bob = 0, step = 0, crouch = false, bite = false, hurt = false }) {
  const y = Math.min(bob, 3) + (hurt ? 5 : 0) + (crouch ? 3 : 0);
  // It floats: the cloak ends in rags
  for (const [i, x] of [17, 23, 29, 35, 41, 47].entries()) {
    part(cell, (g) => line(g, [x, 46 + y], [x + (i % 2 ? step : -step) * 1.5, 56 + ((i * 5) % 7)], 3.4, i % 2 ? CLOAK.slice(0, 2) : CLOAK.slice(0, 3), 0.8), 'black');
  }
  part(cell, (g) => {
    line(g, [32, 28 + y], [32, 42 + y], 11, CLOAK, 16.5);
    g.rect(0, 53 + y, 64, 20, null);
    for (const [x, top] of [[22, 34], [27, 30], [38, 31], [43, 36]]) rects(g, [[x, top + y, 1, 53 - top, 'forest_black'], [x - 1, top + y + 2, 1, 14, 'grass_dark']]);
    for (let j = 0; j < 26; j++) g.rect(32 - Math.floor(j / 7), 27 + y + j, 1 + Math.floor(j / 3.5), 1, 'black');
  }, 'black');
  for (const [i, [x, at]] of [[17, 36], [24, 43], [38, 38], [43, 45], [20, 48], [36, 48]].entries()) part(cell, (g) => {
    const sway = x + (i % 2 ? step : -step);
    rects(g, [[sway, at + y, 4, 7, 'bone'], [sway, at + y, 3, 1, 'white'], [sway + 3, at + y, 1, 7, 'sand']]);
    for (const row of [2, 4]) rects(g, [[sway + (row === 4 ? 1 : 0), at + row + y, 2, 1, 'bark']]);
  }, 'forest_black');
  // Long arms with hands of bone
  const left = crouch ? [[21, 28 + y], [11, 23], [9, 12]] : bite ? [[21, 28 + y], [10, 33], [5, 40]] : [[21, 28 + y], [14, 38 + y], [13, 48 + y]];
  for (const mirror of [false, true]) {
    const points = left.map(([px, py]) => [mirror ? 64 - px : px, py]);
    const [hx, hy] = points.at(-1);
    const down = crouch ? -1 : 1;
    for (const dx of [-3, -1, 1, 3]) part(cell, (g) => line(g, [hx + dx * 0.7, hy], [hx + dx * 1.2, hy + down * (Math.abs(dx) === 1 ? 8 : 6.5)], 0.9, ['stone_light', 'fog', 'white'], 0.5));
    part(cell, (g) => chain(g, points, 3.8, CLOAK, 3), 'black');
  }
  // Hood and the empty face
  part(cell, (g) => {
    ball(g, 32, 17 + y, 13, 13, CLOAK);
    line(g, [32, 8 + y], [34, 2 + y], 4, CLOAK, 1);
    for (const [x, at] of [[22, 13], [24, 9], [41, 12]]) line(g, [x, at + y], [x + 1, at + y + 8], 0.6, ['forest_black']);
  }, 'black');
  part(cell, (g) => ball(g, 32, 18.5 + y, 8, 8.6, ['black']), 'forest_black');
  part(cell, (g) => {
    ball(g, 32, 18.5 + y, 6, 6.8, ['sand', 'bone', 'white', 'white']);
    if (hurt) for (const [from, to] of [[[32, 12], [31, 17]], [[31, 17], [34, 20]], [[31, 17], [28, 22]], [[34, 20], [33, 25]]]) line(g, [from[0], from[1] + y], [to[0], to[1] + y], 0.6, ['ink']);
    else if (bite || crouch) rects(g, [[28, 16 + y, 3, 3, 'violet'], [33, 16 + y, 3, 3, 'violet'], [29, 17 + y, 1, 1, 'orchid'], [34, 17 + y, 1, 1, 'orchid'], [30, 21 + y, 4, 3, 'plum']]);
    else dots(g, 'sand', [[29, 17 + y], [30, 17 + y], [34, 17 + y], [35, 17 + y]]);
  }, 'black');
}

function drawBoss(pose, remains) {
  const sheet = new Canvas(10 * SIZE, 2 * SIZE);
  POSES.forEach((one, i) => pose(sheet.cell(i * SIZE, 0, SIZE, SIZE), one));
  // Sinking into the ground, then what is left
  [10, 26].forEach((down, i) => pose(sheet.cell(i * SIZE, SIZE + down, SIZE, SIZE - 1 - down), { hurt: true }));
  remains(sheet.cell(2 * SIZE, SIZE, SIZE, SIZE));
  return sheet;
}

export const drawMatron = () => drawBoss(drawMatronPose, (cell) => {
  for (const points of [[[10, 60], [20, 55], [30, 58]], [[54, 60], [46, 54], [36, 57]], [[16, 61], [32, 60], [50, 61]]]) part(cell, (g) => chain(g, points, 2.6, BARK, 1.6));
  shrub(cell, 24, 56, 8, 5);
  part(cell, (g) => {
    ball(g, 35, 55, 5, 5.4, ['wood_light', 'sand', 'bone']);
    rects(g, [[32, 54, 2, 1, 'ink'], [36, 54, 2, 1, 'ink'], [34, 58, 3, 1, 'blood_dark']]);
  }, 'bark_dark');
  for (const [x, y] of [[20, 53], [46, 57]]) part(cell, (g) => ball(g, x, y, 2.4, 2.2, ['blood', 'crimson', 'crimson']));
});

export const drawSmith = () => drawBoss(drawSmithPose, (cell) => {
  part(cell, (g) => ball(g, 23, 57, 10, 5, PLATE));
  part(cell, (g) => ball(g, 15, 58, 5, 3.6, STEEL));
  part(cell, (g) => {
    box(g, 33, 48, 12, 12, ['slate', 'stone_dark', 'stone_light'], true);
    rects(g, [[33, 53, 12, 3, 'black'], [38, 53, 2, 6, 'stone']]);
  });
  part(cell, (g) => box(g, 47, 51, 11, 10, ['slate', 'stone_dark', 'fog']));
  dots(cell, 'ember', [[21, 57], [22, 57], [24, 58], [56, 56], [56, 57], [56, 58]]);
});

export const drawUnremembered = () => drawBoss(drawUnrememberedPose, (cell) => {
  part(cell, (g) => ball(g, 32, 58, 21, 4.6, CLOAK), 'black');
  part(cell, (g) => ball(g, 27, 55, 11, 4, CLOAK), 'black');
  part(cell, (g) => {
    ball(g, 34, 53, 5.4, 6, ['sand', 'bone', 'white']);
    chain(g, [[35, 47], [34, 51], [36, 54], [34, 58]], 0.6, ['ink']);
  }, 'black');
  for (const [x, y] of [[8, 57], [18, 59], [44, 56], [52, 58]]) part(cell, (g) => {
    box(g, x, y, 5, 4, BONE);
    g.rect(x + 1, y + 1, 2, 1, 'bark');
  }, 'forest_black');
});
