import { bow, sword } from './icons-gear.mjs';
import { ball, box, chain, dots, line, part, rects } from './shape.mjs';

const WOOD = ['bark', 'wood', 'wood_light'];
const BONE = ['sand', 'bone', 'white'];
const GOLD = ['ember', 'flame', 'gold'];
const THORN = ['grass_light', 'moss', 'moss_light'];
const NIGHT = ['plum', 'violet', 'orchid'];

function potion(cell, [dark, main, light]) {
  part(cell, (g) => {
    rects(g, [[6, 3, 3, 4, 'fog'], [6, 3, 1, 4, 'white']]);
    ball(g, 7.5, 9.5, 5, 4.6, ['stone_light', 'fog', 'fog']);
    ball(g, 7.5, 9.8, 4, 3.6, [dark, main, main]);
    rects(g, [[3, 6, 9, 2, 'fog'], [4, 8, 7, 1, light], [5, 9, 1, 2, 'white']]);
  });
  part(cell, (g) => rects(g, [[6, 1, 3, 2, 'wood'], [6, 1, 2, 1, 'wood_light']]));
}

/** An old map with the ribbon of its hunt. */
function map(cell, ribbon, shade) {
  part(cell, (g) => {
    box(g, 2, 3, 11, 9, BONE);
    rects(g, [[5, 3, 1, 9, 'sand'], [9, 3, 1, 9, 'sand'], [3, 6, 2, 1, 'bark'], [6, 7, 2, 1, 'bark'], [7, 5, 1, 1, 'bark']]);
    dots(g, 'crimson', [[10, 6], [12, 6], [11, 7], [10, 8], [12, 8]]);
    rects(g, [[4, 10, 3, 1, 'wood_light']]);
  });
  part(cell, (g) => rects(g, [[1, 2, 13, 2, 'sand'], [1, 2, 12, 1, 'bone'], [1, 12, 13, 2, 'sand'], [1, 12, 12, 1, 'bone']]));
  part(cell, (g) => rects(g, [[2, 1, 2, 5, ribbon], [3, 1, 1, 5, shade]]));
}

/** Potions and spells. */
function drawSpells(at) {
  potion(at(66), ['blood', 'crimson', 'white']);
  potion(at(67), ['grass_light', 'moss', 'moss_light']);
  potion(at(68), ['slate', 'stone_dark', 'stone']);
  potion(at(69), ['plum', 'violet', 'orchid']);
  potion(at(51), ['water', 'water_light', 'ice']);

  const bolt = at(70);
  part(bolt, (g) => {
    for (const [from, y] of [[2, 5], [1, 8], [3, 11]]) line(g, [9, y * 0.5 + 4], [from, y], 1.4, ['ember'], 0.5);
    ball(g, 10, 8, 4, 4, ['ember']);
    ball(g, 10.4, 8, 2.8, 2.8, ['flame']);
    ball(g, 10.8, 7.8, 1.5, 1.5, ['white']);
  }, 'rust');
  const ward = at(71);
  part(ward, (g) => {
    ball(g, 7.5, 7.5, 6.6, 6.6, ['water_light', 'ice', 'white']);
    ball(g, 7.5, 7.5, 5, 5, ['water']);
    chain(g, [[4, 5], [7.5, 4], [11, 5], [10.5, 8.5], [7.5, 11.4], [4.5, 8.5], [4, 5]], 0.7, ['ice']);
    rects(g, [[7, 6, 1, 4, 'white'], [5, 7, 5, 1, 'white']]);
  }, 'water_dark');
  const snare = at(72);
  part(snare, (g) => ball(g, 7.5, 13, 6, 1.8, ['bark', 'dirt', 'dirt_light']));
  for (const [points, ramp] of [[[[4, 13], [2.5, 8], [5, 3]], WOOD], [[[11, 13], [13, 8], [10, 2.5]], WOOD], [[[7.5, 13], [6, 9], [8.5, 5]], THORN]]) part(snare, (g) => chain(g, points, 1.5, ramp, 0.6));
  dots(snare, 'bone', [[2, 6], [13, 5], [9, 7], [5, 9]]);
  const veil = at(73);
  const ghost = (x, ramp, edge) => part(veil, (g) => {
    ball(g, x, 4.4, 2.2, 2.4, ramp);
    ball(g, x, 9.6, 2.7, 4, ramp);
  }, edge);
  for (const [x, y, w] of [[1, 4, 4], [0, 7, 6], [2, 10, 4], [1, 13, 5]]) rects(veil, [[x, y, w, 1, 'violet'], [x + 1, y + 1, w - 1, 1, 'plum']]);
  ghost(10, NIGHT, 'ink');
  dots(veil, 'white', [[10, 4], [12, 4]]);
}

/** What the bosses leave behind, and what is made from it. */
function drawBossGear(at) {
  const heart = at(57);
  part(heart, (g) => line(g, [10, 4], [12.6, 1.8], 1.4, THORN, 0.8));
  part(heart, (g) => {
    ball(g, 5.4, 6, 3.6, 3.8, WOOD);
    ball(g, 9.8, 6, 3.6, 3.8, WOOD);
    line(g, [7.5, 8], [7.5, 13], 4, WOOD, 0.9);
    ball(g, 7.5, 7.6, 2.2, 2.8, ['blood', 'crimson', 'crimson']);
    rects(g, [[7, 6, 1, 1, 'white'], [4, 9, 1, 2, 'bark'], [11, 7, 1, 2, 'bark']]);
  });
  const core = at(58);
  part(core, (g) => {
    ball(g, 7.5, 8.5, 5.6, 5.4, ['ink', 'slate_dark', 'slate', 'stone_dark']);
    ball(g, 7.5, 8.5, 3.6, 3.4, ['ember']);
    ball(g, 7.5, 8.5, 2.4, 2.2, ['flame']);
    ball(g, 7.5, 8.5, 1.1, 1.1, ['white']);
    for (const [from, to] of [[[4, 6], [2, 4.5]], [[11, 11], [13, 12.5]], [[11, 5.5], [12.5, 4]]]) line(g, from, to, 0.6, ['ember']);
  });
  dots(core, 'flame', [[7, 1], [10, 2], [4, 1]]);

  const blade = at(59);
  sword(blade, THORN, WOOD);
  dots(blade, 'bone', [[7, 5], [10, 2], [10, 8], [13, 5], [8, 10]]);
  rects(blade, [[5, 10, 2, 2, 'crimson']]);
  const thorn = at(60);
  bow(thorn, ['bark', 'wood', 'moss'], 'moss_light', 'crimson');
  dots(thorn, 'bone', [[9, 1], [13, 4], [14, 9], [12, 13], [7, 1], [7, 15]]);

  part(at(74), (g) => {
    box(g, 2, 1, 11, 13, BONE);
    rects(g, [[4, 3, 6, 1, 'bark'], [4, 5, 7, 1, 'bark'], [4, 7, 4, 1, 'bark'], [12, 1, 1, 2, null], [11, 1, 1, 1, null], [11, 2, 1, 1, 'sand']]);
    chain(g, [[4, 11.5], [6, 10], [7.5, 12], [10.5, 10.4]], 0.8, ['ember', 'flame']);
  });
  const last = at(75);
  sword(last, ['stone_light', 'fog', 'bone', 'white'], GOLD);
  dots(last, 'flame', [[8, 9], [10, 7], [12, 5], [13, 3]]);
  rects(last, [[5, 10, 2, 2, 'crimson'], [5, 10, 1, 1, 'white']]);
  const word = at(76);
  bow(word, ['stone_light', 'fog', 'white'], 'gold', 'ember');
  dots(word, 'gold', [[4, 1], [4, 14], [11, 6], [11, 9]]);
  part(at(77), (g) => {
    for (const [x, ramp] of [[2, NIGHT], [10, ['plum', 'plum', 'violet']]]) box(g, x, 3, 3, 7, ramp);
    box(g, 4, 2, 7, 12, NIGHT);
    rects(g, [[7, 2, 1, 12, 'flame'], [5, 1, 5, 1, 'gold'], [2, 9, 3, 1, 'gold'], [10, 9, 3, 1, 'gold'], [4, 13, 7, 1, 'gold']]);
    rects(g, [[5, 4, 2, 1, 'bone'], [8, 5, 2, 1, 'bone'], [5, 7, 1, 1, 'bone'], [8, 8, 2, 1, 'bone'], [5, 10, 2, 1, 'bone'], [8, 11, 1, 1, 'bone']]);
  });
}

function drawMythical(at) {
  map(at(78), 'moss', 'grass_light');
  map(at(82), 'ember', 'rust');
  map(at(83), 'violet', 'plum');
  const root = at(79);
  part(root, (g) => chain(g, [[2.4, 13.6], [5, 10], [8, 8.6], [11.4, 4]], 1.2, NIGHT, 1.8));
  part(root, (g) => line(g, [11, 5], [13.6, 1.8], 1.5, BONE, 0.5));
  for (const [from, to] of [[[8, 8], [5.4, 5.4]], [[9, 8], [12, 9.4]]]) part(root, (g) => line(g, from, to, 1, THORN, 0.6));
  dots(root, 'white', [[10, 5], [6, 9]]);
  const lamp = at(80);
  part(lamp, (g) => chain(g, [[5, 4], [5.6, 1.6], [9.4, 1.6], [10, 4]], 0.6, ['fog']));
  part(lamp, (g) => {
    box(g, 3, 3, 9, 11, ['slate', 'stone_dark', 'stone_light'], true);
    g.rect(4, 5, 7, 7, 'water_dark');
    ball(g, 7.5, 8.5, 3, 3.2, ['water_light', 'ice', 'ice']);
    ball(g, 7.5, 8.6, 1.4, 1.8, ['white']);
  });
  part(at(81), (g) => {
    for (const x of [3, 7.5, 12]) line(g, [x, 10], [x, x === 7.5 ? 3 : 5], 1.6, GOLD, 0.6);
    box(g, 2, 8, 11, 5, GOLD);
    rects(g, [[2, 11, 11, 1, 'ember'], [7, 9, 1, 2, 'black'], [4, 9, 1, 1, 'white'], [10, 9, 1, 1, 'white'], [7, 1, 1, 1, 'crimson'], [2, 3, 1, 1, 'crimson'], [12, 3, 1, 1, 'crimson']]);
  });
  const essence = at(52);
  part(essence, (g) => {
    ball(g, 7.5, 9, 4.4, 4.4, NIGHT);
    chain(g, [[7, 6], [6, 3.6], [9, 1.6]], 2, NIGHT, 0.5);
    ball(g, 7, 9, 1.8, 2, ['orchid', 'white']);
  });
  dots(essence, 'orchid', [[2, 4], [13, 5], [2, 12], [13, 12]]);
  part(at(54), (g) => {
    line(g, [7, 11], [8, 4], 4, ['slate_dark', 'slate', 'stone_dark'], 2.6);
    rects(g, [[7, 4, 1, 8, 'ice'], [8, 5, 2, 1, 'ice'], [9, 6, 1, 1, 'ice'], [5, 9, 2, 1, 'ice'], [7, 4, 1, 1, 'white']]);
  });
}

/** Potions, spells and everything rare. */
export function drawMagicIcons(at) {
  drawSpells(at);
  drawBossGear(at);
  drawMythical(at);
}
