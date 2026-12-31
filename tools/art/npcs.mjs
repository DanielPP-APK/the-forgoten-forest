import { Canvas } from './canvas.mjs';
import { ball, box, dots, line, part, rects } from './shape.mjs';

// One row per villager, in the order of npcs.json: two idle frames of 16x24. Ramps run from dark to light.
const LOOKS = [
  { cloth: ['water_dark', 'water', 'water_light'], hair: ['bark', 'wood', 'wood_light'], hat: ['wood_light', 'sand', 'bone'], scarf: 'crimson' }, // Wren, ferry hand
  { cloth: ['plum', 'violet', 'orchid'], hair: ['stone_light', 'fog', 'white'], long: true, staff: true, trim: 'gold' }, // Maren, elder
  { cloth: ['blood_dark', 'rust', 'ember'], hair: ['ink', 'bark_dark', 'bark'], apron: ['bark_dark', 'bark', 'wood'], beard: true, broad: true }, // Hale, smith
  { cloth: ['ember', 'flame', 'gold'], hair: ['rust', 'rust', 'ember'], hat: ['blood_dark', 'blood', 'crimson'], trim: 'blood', pack: true }, // Pell, trader
  { cloth: ['stone_light', 'fog', 'bone'], hair: ['bark_dark', 'bark', 'wood'], long: true, apron: ['grass', 'moss', 'moss_light'], leaf: true }, // Odile, healer
  { cloth: ['forest', 'grass_light', 'moss'], hair: ['wood', 'wood_light', 'sand'], beard: true, hat: ['forest_black', 'forest_dark', 'forest'], feather: true } // Bram, hunter
];

function drawPerson(cell, look, bob) {
  const { cloth, hair, hat, apron, beard, long, staff, broad, trim, pack, scarf, leaf, feather } = look;
  const y = bob;
  for (const [x, name] of [[5, 'wood'], [9, 'bark']]) part(cell, (g) => rects(g, [[x, 18, 2, 4, name], [x, 21, 2, 1, 'bark_dark']]));
  if (pack) part(cell, (g) => box(g, 1, 9 + y, 4, 7, ['bark', 'wood', 'wood_light'], true));
  if (long) part(cell, (g) => box(g, 3, 5 + y, 10, 10, hair, true));
  // Coat and sleeves
  const [left, wide] = broad ? [3, 10] : [4, 8];
  part(cell, (g) => {
    box(g, left, 11 + y, wide, 9 - y, cloth, true);
    if (trim) rects(g, [[left + 1, 18, wide - 2, 1, trim], [7, 12 + y, 1, 6 - y, trim]]);
  });
  for (const [x, name, skin] of [[left - 1, cloth[2], 'skin'], [left + wide - 1, cloth[0], 'skin_dark']]) {
    part(cell, (g) => rects(g, [[x, 12 + y, 2, 4, name], [x, 16 + y, 2, 2, skin]]));
  }
  if (apron) {
    box(cell, 6, 12 + y, 5, 8 - y, apron);
    cell.rect(6, 15 + y, 5, 1, apron[0]);
  } else cell.rect(left + 1, 16 + y, wide - 2, 1, 'bark_dark');
  if (!apron) cell.set(7, 16 + y, 'gold');
  if (leaf) dots(cell, 'moss_light', [[8, 13 + y], [9, 14 + y]]);
  // Head
  part(cell, (g) => {
    ball(g, 8, 7 + y, 4.5, 4.4, ['skin_dark', 'skin', 'skin']);
    rects(g, [[4, 3 + y, 8, 2, hair[1]], [4, 3 + y, 4, 1, hair[2]], [3, 5 + y, 2, long ? 7 : 3, hair[1]], [11, 5 + y, 2, long ? 7 : 3, hair[0]], [5, 5 + y, 2, 1, hair[1]]]);
    dots(g, 'ink', [[6, 7 + y], [9, 7 + y]]);
    dots(g, 'skin_dark', [[8, 9 + y]]);
    if (beard) rects(g, [[4, 9 + y, 8, 2, hair[1]], [5, 11 + y, 6, 2, hair[1]], [5, 9 + y, 2, 2, hair[2]], [7, 9 + y, 2, 1, 'skin_dark']]);
  });
  if (scarf) part(cell, (g) => rects(g, [[5, 11 + y, 6, 1, scarf], [9, 12 + y, 2, 2, 'blood']]));
  if (hat) {
    part(cell, (g) => {
      box(g, 5, 1 + y, 6, 3, hat, true);
      rects(g, [[2, 4 + y, 12, 1, hat[1]], [3, 4 + y, 5, 1, hat[2]], [5, 3 + y, 6, 1, hat[0]]]);
      if (feather) rects(g, [[11, 0 + y, 1, 3, 'crimson']]);
    });
  }
  if (staff) {
    part(cell, (g) => line(g, [14, 6], [14, 22], 0.8, ['wood', 'wood_light', 'wood_light']));
    part(cell, (g) => {
      ball(g, 14, 4, 1.8, 2, ['water_light', 'ice', 'white']);
    });
  }
}

export function drawNpcs() {
  const sheet = new Canvas(2 * 16, LOOKS.length * 24);
  LOOKS.forEach((look, row) => {
    for (let i = 0; i < 2; i++) drawPerson(sheet.cell(i * 16, row * 24, 16, 24), look, i);
  });
  return sheet;
}
