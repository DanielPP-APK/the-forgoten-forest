import { ball, box, chain, dots, line, part, rects } from './shape.mjs';
import { stamp } from './stamp.mjs';

const WOOD = ['bark', 'wood', 'wood_light'];
const BONE = ['sand', 'bone', 'white'];
const MEAT = { raw: ['blood_dark', 'blood', 'crimson'], cooked: ['bark', 'rust', 'wood_light'] };

/** Two lumps of rock with veins in them. */
function ore(cell, vein, shine, second) {
  part(cell, (g) => ball(g, 10.5, 6, 3.8, 3.4, ['slate', 'stone_dark', 'stone']));
  part(cell, (g) => ball(g, 7, 9.5, 5.4, 4.6, ['slate', 'stone_dark', 'stone', 'stone_light']));
  for (const [x, y] of [[4, 8], [8, 7], [6, 11], [10, 10], [11, 4]]) rects(cell, [[x, y, 2, 2, vein], [x, y, 1, 1, shine]]);
  dots(cell, second, [[6, 9], [9, 12], [12, 6]]);
}

function bar(cell, [dark, main, light, shine]) {
  part(cell, (g) => {
    for (let i = 0; i < 4; i++) g.rect(5 - i, 5 + i, 9, 1, i ? light : shine);
    g.rect(2, 9, 9, 4, main);
    g.rect(2, 9, 9, 1, light);
    g.rect(2, 12, 9, 1, dark);
    for (let i = 0; i < 4; i++) g.rect(11 + (i < 3 ? 0 : 0), 8 + i, 3 - Math.floor(i / 1.5), 1, dark);
    g.rect(13, 6, 1, 3, dark);
    g.rect(12, 7, 1, 3, dark);
  });
}

function waterskin(cell, water) {
  part(cell, (g) => line(g, [11, 4], [13, 9], 0.7, ['sand']));
  part(cell, (g) => {
    ball(g, 7.5, 9.5, 5, 4.8, WOOD);
    box(g, 6, 3, 3, 4, WOOD);
  });
  part(cell, (g) => g.rect(6, 1, 3, 2, 'sand'));
  if (water) {
    part(cell, (g) => {
      ball(g, 7.5, 10.5, 2.2, 2.2, [water]);
      rects(g, [[7, 7, 1, 1, water], [6, 10, 1, 1, 'white']]);
    }, 'bark');
  } else rects(cell, [[5, 10, 4, 1, 'bark'], [9, 8, 1, 2, 'bark']]);
}

function pelt(cell, [dark, main, light]) {
  part(cell, (g) => {
    ball(g, 7.5, 8, 4.8, 5, [dark, main, main, light]);
    for (const [x, y] of [[3, 3], [12, 3], [3, 13], [12, 13]]) line(g, [7.5, 8], [x, y], 1.8, [dark, main, light], 1.3);
    rects(g, [[6, 5, 1, 5, light], [9, 7, 1, 4, dark], [7, 1, 2, 2, main]]);
  });
}

/** Raw material, food and what is left of a hunt. */
export function drawWildIcons(at) {
  const wood = at(0);
  for (const [x, y] of [[3, 4], [1, 9]]) {
    part(wood, (g) => {
      box(g, x, y, 11, 4, WOOD);
      rects(g, [[x + 9, y, 2, 4, 'sand'], [x + 10, y + 1, 1, 2, 'wood_light'], [x + 2, y + 2, 3, 1, 'bark']]);
    });
  }
  const stone = at(1);
  part(stone, (g) => {
    ball(g, 7.5, 8.5, 6, 4.8, ['stone_dark', 'stone', 'stone_light', 'fog']);
    dots(g, 'stone_dark', [[9, 6], [9, 7], [10, 8], [5, 10], [6, 11]]);
  });
  const fiber = at(2);
  part(fiber, (g) => {
    for (const [from, to, name] of [[[6, 13], [3, 2], 'moss'], [[7, 13], [6, 1], 'moss_light'], [[8, 13], [9, 2], 'moss'], [[9, 13], [12, 3], 'moss_light']]) line(g, from, to, 0.8, [name]);
    rects(g, [[5, 8, 5, 2, 'wood_light'], [5, 8, 4, 1, 'sand']]);
  });
  stamp(at(3), 3, 1, ['....kk....', '...kLdk...', '...kLddk..', '..kLLddk..', '..kLmdDk..', '.kLLmddDk.', '.kLmmdDDk.', 'kLLmmdDDk.', 'kLmmddDDDk', 'kkLmddDDk.', '..kkmDDk..', '....kkk...'], { k: 'ink', L: 'fog', m: 'stone', d: 'slate', D: 'slate_dark' });
  const berries = at(4);
  part(berries, (g) => rects(g, [[7, 2, 1, 4, 'moss'], [8, 2, 4, 2, 'moss'], [9, 2, 2, 1, 'moss_light'], [5, 3, 2, 1, 'moss']]));
  for (const [x, y] of [[4.5, 7.5], [10.5, 7.5], [7.5, 11]]) part(berries, (g) => {
    ball(g, x, y, 2.7, 2.7, ['blood', 'crimson', 'crimson']);
    g.rect(Math.floor(x) - 1, Math.floor(y) - 1, 1, 1, 'white');
  });
  const mushroom = at(5);
  part(mushroom, (g) => box(g, 6, 8, 4, 6, BONE));
  part(mushroom, (g) => {
    ball(g, 8, 8.5, 6, 6, ['blood_dark', 'blood', 'crimson', 'crimson']);
    g.rect(0, 9, 16, 7, null);
    rects(g, [[5, 5, 2, 2, 'bone'], [9, 4, 2, 1, 'bone'], [11, 7, 1, 1, 'bone'], [3, 7, 1, 1, 'bone']]);
  });

  const meat = at(13);
  part(meat, (g) => line(g, [10, 10], [13, 13], 1.1, BONE));
  part(meat, (g) => {
    ball(g, 7, 7, 5.6, 5, MEAT.raw);
    rects(g, [[5, 5, 4, 1, 'bone'], [4, 6, 1, 2, 'bone'], [8, 9, 2, 1, 'bone']]);
  });
  pelt(at(14), WOOD);
  const gel = at(15);
  part(gel, (g) => {
    ball(g, 7.5, 10, 6, 5.6, ['grass_light', 'moss', 'moss', 'moss_light']);
    g.rect(0, 14, 16, 2, null);
    rects(g, [[5, 6, 2, 2, 'bone'], [9, 11, 2, 1, 'grass_light']]);
  });
  part(at(16), (g) => {
    chain(g, [[5, 4], [7, 9], [11.5, 13]], 2.8, BONE, 0.5);
    rects(g, [[3, 2, 5, 2, 'crimson'], [3, 2, 5, 1, 'blood']]);
  });
  part(at(17), (g) => {
    chain(g, [[4, 11], [9, 10.5], [12, 7], [12, 2.5]], 2.2, BONE, 0.6);
    rects(g, [[2, 10, 1, 3, 'sand'], [3, 9, 1, 4, 'sand']]);
  });
  ore(at(21), 'ember', 'flame', 'water_light');
  bar(at(22), ['rust', 'ember', 'flame', 'gold']);
  waterskin(at(31), null);
  waterskin(at(32), 'moss');
  waterskin(at(33), 'ice');
  const steak = at(34);
  part(steak, (g) => line(g, [10, 10], [13, 13], 1.1, BONE));
  part(steak, (g) => {
    ball(g, 7, 7, 5.6, 5, MEAT.cooked);
    for (const [x, y] of [[4, 8], [6, 6], [8, 4]]) line(g, [x, y], [x + 3, y + 3], 0.6, ['bark_dark']);
  });
  const skewer = at(35);
  part(skewer, (g) => line(g, [1.5, 14], [14, 1.5], 0.7, ['wood_light', 'sand']));
  for (const [x, y, ramp] of [[4.5, 11, MEAT.cooked], [8, 7.5, ['blood_dark', 'crimson', 'crimson']], [11.5, 4, MEAT.cooked]]) part(skewer, (g) => ball(g, x, y, 2.3, 2.3, ramp));
  const stew = at(36);
  dots(stew, 'fog', [[5, 1], [4, 2], [5, 3], [10, 0], [11, 1], [10, 2], [10, 3]]);
  part(stew, (g) => {
    ball(g, 7.5, 7, 6, 6.6, WOOD);
    g.rect(0, 0, 16, 7, null);
    rects(g, [[1, 6, 13, 2, 'wood_light'], [2, 6, 11, 1, 'ember'], [4, 6, 2, 1, 'crimson'], [9, 6, 2, 1, 'moss_light']]);
  });
  const salve = at(37);
  part(salve, (g) => {
    ball(g, 7.5, 9.5, 5.4, 4.6, ['grass_light', 'moss', 'moss_light']);
    line(g, [6, 12], [9.5, 8], 1.4, ['forest', 'forest_dark'], 0.8);
    rects(g, [[4, 8, 1, 3, 'bone']]);
  });
  part(salve, (g) => box(g, 4, 3, 7, 3, ['bark', 'wood_light', 'sand']));
  pelt(at(38), ['bark_dark', 'bark', 'wood']);
  ore(at(43), 'fog', 'white', 'rust');
  bar(at(44), ['stone_dark', 'stone_light', 'fog', 'white']);
  part(at(49), (g) => {
    line(g, [4, 11], [11, 4], 1.3, BONE);
    for (const [x, y] of [[2.7, 10.5], [5, 12.8], [10.2, 2.7], [12.6, 5]]) ball(g, x, y, 1.7, 1.7, BONE);
  });
  const glow = at(50);
  for (const [x, y, r] of [[11.5, 11, 2.2], [6.5, 6.5, 4.6]]) part(glow, (g) => {
    rects(g, [[Math.floor(x) - 1, Math.floor(y), 2, 14 - Math.floor(y), 'bone'], [Math.floor(x), Math.floor(y), 1, 14 - Math.floor(y), 'sand']]);
    ball(g, x, y, r, r * 0.72, ['water', 'water_light', 'ice', 'white']);
  });
}
