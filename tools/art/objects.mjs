import { Canvas } from './canvas.mjs';
import { drawGearIcons } from './gear.mjs';
import { drawMagicIcons } from './magic-icons.mjs';

/** Four burning frames, then cold ash. */
export function drawCampfire() {
  const sheet = new Canvas(5 * 16, 16);
  const flames = [[8, 4], [7, 3], [9, 5], [8, 3]];
  for (let i = 0; i < 5; i++) {
    const cell = sheet.cell(i * 16, 0, 16, 16);
    const lit = i < 4;
    for (const [x, y] of [[2, 11], [5, 13], [9, 13], [12, 11], [3, 9], [11, 9]]) {
      cell.rect(x, y, 3, 2, 'stone');
      cell.rect(x, y + 1, 3, 1, 'stone_dark');
    }
    cell.rect(4, 11, 8, 2, lit ? 'wood' : 'slate_dark');
    cell.rect(6, 10, 4, 3, lit ? 'bark' : 'slate');
    if (!lit) continue;
    const [tip, top] = flames[i];
    cell.rect(5, 8, 6, 4, 'ember');
    cell.rect(tip - 2, top + 2, 4, 4, 'ember');
    cell.rect(tip - 1, top, 2, 3, 'ember');
    cell.rect(6, 8, 4, 4, 'flame');
    cell.rect(tip - 1, top + 3, 2, 4, 'flame');
    cell.rect(7, 9, 2, 3, 'gold');
  }
  return sheet;
}

export function drawGrave() {
  const sheet = new Canvas(16, 16);
  sheet.rect(1, 13, 14, 3, 'dirt');
  sheet.rect(3, 12, 10, 1, 'dirt_light');
  sheet.rect(5, 2, 6, 11, 'stone');
  sheet.rect(4, 4, 8, 9, 'stone');
  sheet.rect(4, 4, 1, 9, 'stone_light');
  sheet.rect(5, 2, 6, 1, 'stone_light');
  sheet.rect(11, 5, 1, 8, 'stone_dark');
  sheet.rect(6, 6, 4, 1, 'slate');
  sheet.rect(6, 8, 3, 1, 'slate');
  return sheet;
}

export function drawMarker() {
  const sheet = new Canvas(7, 5);
  for (let y = 0; y < 4; y++) sheet.rect(y, y, 7 - y * 2, 1, 'gold');
  return sheet;
}

/** Points right, so the game can turn it to any angle. */
export function drawArrow() {
  const sheet = new Canvas(12, 5);
  sheet.rect(1, 2, 9, 1, 'wood_light');
  sheet.rect(9, 1, 2, 3, 'stone_light');
  sheet.set(11, 2, 'white');
  sheet.rect(0, 1, 2, 1, 'bone');
  sheet.rect(0, 3, 2, 1, 'bone');
  return sheet;
}

/** All item icons, 10 across. The order matches "icon" in items.json. */
export function drawItems() {
  const sheet = new Canvas(10 * 16, 9 * 16);
  const at = (i) => sheet.cell((i % 10) * 16, Math.floor(i / 10) * 16, 16, 16);

  drawMagicIcons(at);
  const wood = at(0);
  for (const [x, y] of [[2, 9], [4, 5]]) {
    wood.rect(x, y, 10, 4, 'wood');
    wood.rect(x, y, 10, 1, 'wood_light');
    wood.rect(x, y + 3, 10, 1, 'bark');
    wood.rect(x + 8, y, 2, 4, 'sand');
  }

  const stone = at(1);
  stone.rect(3, 6, 10, 7, 'stone');
  stone.rect(5, 4, 6, 2, 'stone');
  stone.rect(5, 4, 5, 2, 'stone_light');
  stone.rect(3, 11, 10, 2, 'stone_dark');

  const fiber = at(2);
  for (let i = 0; i < 5; i++) {
    fiber.rect(4 + i * 2, 3 + (i % 2), 1, 10, i % 2 ? 'moss' : 'moss_light');
  }
  fiber.rect(3, 8, 11, 2, 'wood_light');

  const flint = at(3);
  for (let y = 0; y < 10; y++) flint.rect(8 - Math.floor(y / 2), 3 + y, 1 + Math.floor(y * 0.8), 1, 'slate');
  flint.rect(7, 5, 1, 6, 'fog');

  const berries = at(4);
  for (const [x, y] of [[3, 7], [8, 6], [6, 10]]) {
    berries.rect(x, y, 4, 4, 'blood');
    berries.rect(x, y, 3, 3, 'crimson');
    berries.set(x + 1, y + 1, 'bone');
  }
  berries.rect(7, 3, 4, 2, 'moss');

  const mushroom = at(5);
  mushroom.rect(6, 8, 4, 5, 'bone');
  mushroom.rect(3, 5, 10, 4, 'blood');
  mushroom.rect(5, 3, 6, 3, 'crimson');
  mushroom.rect(6, 5, 2, 1, 'bone');

  const torch = at(6);
  torch.rect(7, 7, 2, 8, 'wood');
  torch.rect(6, 6, 4, 2, 'sand');
  torch.rect(6, 2, 4, 4, 'ember');
  torch.rect(7, 1, 2, 5, 'flame');
  torch.rect(7, 4, 2, 2, 'gold');

  const fire = at(7);
  fire.rect(2, 11, 12, 2, 'wood');
  fire.rect(4, 13, 8, 1, 'bark');
  fire.rect(5, 6, 6, 5, 'ember');
  fire.rect(6, 3, 3, 8, 'flame');
  fire.rect(7, 8, 2, 3, 'gold');

  // Weapons point to the upper right; the game turns them while swinging.
  const club = at(8);
  for (let i = 0; i < 11; i++) club.rect(2 + i, 13 - i, i > 5 ? 4 : 2, i > 5 ? 3 : 2, i > 5 ? 'wood' : 'bark');
  for (let i = 6; i < 11; i++) club.set(2 + i, 13 - i, 'wood_light');

  const spear = at(9);
  for (let i = 0; i < 11; i++) spear.rect(1 + i, 13 - i, 2, 1, 'wood_light');
  spear.rect(11, 2, 3, 3, 'stone_light');
  spear.rect(13, 1, 2, 2, 'white');
  spear.rect(9, 4, 2, 2, 'moss');

  const bow = at(10);
  for (const [x, y] of [[4, 2], [6, 2], [8, 3], [10, 4], [11, 6], [12, 8], [13, 10], [13, 11]]) bow.rect(x, y, 2, 2, 'wood');
  for (let i = 0; i < 9; i++) bow.set(4 + i, 4 + i, 'bone');

  const arrow = at(11);
  for (let i = 0; i < 10; i++) arrow.rect(3 + i, 12 - i, 1, 1, 'wood_light');
  arrow.rect(11, 2, 3, 3, 'stone_light');
  arrow.rect(2, 11, 2, 3, 'bone');

  const bandage = at(12);
  bandage.rect(3, 5, 10, 7, 'bone');
  bandage.rect(3, 10, 10, 2, 'fog');
  bandage.rect(6, 7, 4, 2, 'blood');
  bandage.rect(7, 6, 2, 4, 'blood');

  const meat = at(13);
  meat.rect(3, 5, 9, 7, 'blood');
  meat.rect(4, 4, 7, 7, 'crimson');
  meat.rect(6, 6, 3, 2, 'bone');
  meat.rect(11, 10, 3, 2, 'white');

  const hide = at(14);
  hide.rect(3, 4, 10, 9, 'wood');
  hide.rect(1, 3, 3, 3, 'wood');
  hide.rect(12, 3, 3, 3, 'wood');
  hide.rect(5, 6, 6, 5, 'wood_light');

  const gel = at(15);
  gel.rect(3, 7, 10, 6, 'moss');
  gel.rect(5, 5, 6, 2, 'moss');
  gel.rect(5, 6, 3, 2, 'moss_light');

  const fang = at(16);
  for (let i = 0; i < 9; i++) fang.rect(5 + Math.floor(i / 3), 3 + i, Math.max(1, 5 - Math.floor(i / 2)), 1, 'bone');
  fang.rect(5, 2, 6, 2, 'fog');

  const tusk = at(17);
  for (const [x, y, w] of [[3, 11, 4], [5, 10, 4], [8, 8, 3], [10, 5, 3], [11, 3, 2]]) tusk.rect(x, y, w, 3, 'bone');
  tusk.rect(3, 13, 3, 1, 'sand');
  drawGearIcons(at);
  return sheet;
}
