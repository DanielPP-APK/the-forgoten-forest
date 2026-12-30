import { Canvas } from './canvas.mjs';

const rects = (cell, list) => list.forEach(([x, y, width, height, name]) => cell.rect(x, y, width, height, name));

/** Workbench, chest, shelter and opened chest. Each stands on the bottom left of its 32x24 frame. */
export function drawProps() {
  const sheet = new Canvas(4 * 32, 24);
  rects(sheet.cell(0, 0, 32, 24), [
    [1, 11, 14, 5, 'wood'], [0, 10, 16, 2, 'wood_light'], [0, 12, 16, 1, 'bark'],
    [1, 16, 2, 8, 'bark'], [13, 16, 2, 8, 'bark'], [3, 18, 10, 2, 'wood'],
    [3, 7, 2, 3, 'wood_light'], [2, 5, 4, 2, 'stone_light'], [9, 8, 5, 2, 'stone'], [9, 8, 5, 1, 'fog']
  ]);
  rects(sheet.cell(32, 0, 32, 24), [
    [1, 12, 14, 11, 'bark'], [2, 13, 12, 4, 'wood_light'], [2, 18, 12, 4, 'wood'],
    [1, 17, 14, 1, 'bark_dark'], [3, 12, 1, 11, 'stone_dark'], [12, 12, 1, 11, 'stone_dark'],
    [7, 16, 2, 3, 'gold'], [1, 23, 14, 1, 'bark_dark']
  ]);
  const shelter = sheet.cell(64, 0, 32, 24);
  // A sloping roof of branches and leaves, with a bedroll in the shade under it
  shelter.rect(3, 12, 26, 12, 'bark_dark');
  rects(shelter, [[6, 18, 18, 5, 'blood'], [6, 18, 18, 1, 'crimson'], [21, 17, 5, 5, 'bone'], [6, 22, 18, 1, 'blood_dark']]);
  for (let y = 0; y < 13; y++) {
    const inset = Math.max(0, 4 - Math.floor(y / 2));
    shelter.rect(inset, y + 1, 32 - inset * 2, 1, y % 4 === 3 ? 'forest_dark' : y % 4 === 0 ? 'moss' : 'grass');
  }
  for (let x = 2; x < 30; x += 5) shelter.rect(x, 3 + (x % 3), 1, 10, 'wood');
  rects(shelter, [[1, 12, 2, 12, 'wood'], [29, 12, 2, 12, 'wood'], [4, 1, 24, 1, 'wood_light']]);
  // An opened chest
  rects(sheet.cell(96, 0, 32, 24), [
    [1, 8, 14, 5, 'bark'], [2, 9, 12, 3, 'wood'], [1, 13, 14, 10, 'bark'], [2, 14, 12, 3, 'black'],
    [2, 18, 12, 4, 'wood'], [3, 17, 1, 6, 'stone_dark'], [12, 17, 1, 6, 'stone_dark'], [1, 23, 14, 1, 'bark_dark']
  ]);
  return sheet;
}

function waterskin(cell, water) {
  rects(cell, [
    [5, 4, 6, 10, 'wood'], [4, 7, 8, 6, 'wood'], [5, 7, 2, 5, 'wood_light'], [6, 2, 4, 2, 'bark'], [11, 5, 1, 5, 'sand']
  ]);
  if (water) cell.rect(6, 9, 4, 4, water);
}

/** Icons 18 to 56 of items.png. */
export function drawGearIcons(at) {
  rects(at(18), [[1, 5, 14, 3, 'wood_light'], [1, 8, 14, 1, 'bark'], [2, 9, 2, 6, 'wood'], [12, 9, 2, 6, 'wood'], [4, 2, 4, 2, 'stone_light'], [5, 4, 2, 1, 'wood']]);
  rects(at(19), [[2, 4, 12, 10, 'bark'], [3, 5, 10, 3, 'wood_light'], [3, 9, 10, 4, 'wood'], [7, 7, 2, 3, 'gold']]);
  const shelter = at(20);
  for (let y = 0; y < 8; y++) shelter.rect(7 - y, 3 + y, 2 + y * 2, 1, y % 3 ? 'grass' : 'moss');
  rects(shelter, [[2, 11, 12, 3, 'bark_dark'], [4, 12, 7, 2, 'crimson'], [10, 11, 2, 3, 'bone'], [1, 11, 1, 3, 'wood'], [14, 11, 1, 3, 'wood']]);
  rects(at(21), [[3, 6, 10, 7, 'stone_dark'], [5, 4, 6, 2, 'stone_dark'], [5, 5, 3, 2, 'ember'], [9, 7, 3, 2, 'ember'], [5, 10, 3, 2, 'flame'], [4, 7, 2, 1, 'water_light'], [9, 11, 2, 1, 'water_light']]);
  rects(at(22), [[4, 6, 10, 3, 'flame'], [2, 9, 10, 4, 'ember'], [12, 8, 2, 4, 'rust'], [4, 6, 9, 1, 'gold']]);

  const sword = at(23);
  for (let i = 0; i < 9; i++) sword.rect(5 + i, 10 - i, 2, 2, 'ember');
  for (let i = 0; i < 9; i++) sword.set(5 + i, 10 - i, 'gold');
  rects(sword, [[3, 8, 2, 2, 'wood'], [6, 11, 2, 2, 'wood'], [4, 9, 3, 3, 'bark'], [2, 12, 2, 2, 'wood_light'], [3, 11, 2, 2, 'bark']]);

  rects(at(24), [[4, 3, 8, 2, 'flame'], [3, 5, 10, 5, 'ember'], [3, 9, 10, 1, 'rust'], [3, 10, 3, 3, 'ember'], [10, 10, 3, 3, 'ember'], [7, 9, 2, 4, 'flame'], [5, 4, 3, 2, 'gold']]);
  rects(at(25), [[4, 4, 8, 4, 'wood_light'], [3, 7, 10, 3, 'wood'], [2, 10, 12, 2, 'sand'], [3, 12, 2, 2, 'wood'], [11, 12, 2, 2, 'wood']]);
  rects(at(26), [[4, 3, 8, 11, 'wood'], [1, 4, 3, 7, 'wood'], [12, 4, 3, 7, 'wood'], [6, 3, 4, 2, 'sand'], [7, 5, 2, 9, 'bark'], [5, 6, 1, 6, 'wood_light'], [1, 10, 3, 1, 'sand'], [12, 10, 3, 1, 'sand']]);
  rects(at(27), [[4, 2, 8, 3, 'bark'], [4, 5, 3, 9, 'wood'], [9, 5, 3, 9, 'wood'], [7, 5, 2, 2, 'wood'], [4, 5, 1, 9, 'wood_light'], [9, 5, 1, 9, 'wood_light']]);
  rects(at(28), [[2, 4, 4, 7, 'wood'], [2, 11, 6, 3, 'bark'], [9, 4, 4, 7, 'wood'], [9, 11, 6, 3, 'bark'], [2, 4, 4, 2, 'sand'], [9, 4, 4, 2, 'sand']]);
  rects(at(29), [[3, 3, 1, 5, 'sand'], [12, 3, 1, 5, 'sand'], [4, 2, 8, 1, 'sand'], [4, 8, 2, 1, 'sand'], [10, 8, 2, 1, 'sand'], [5, 9, 2, 3, 'bone'], [7, 9, 2, 5, 'white'], [9, 9, 2, 3, 'bone']]);
  rects(at(30), [[7, 1, 2, 4, 'sand'], [5, 5, 6, 2, 'bark'], [4, 7, 3, 4, 'bone'], [5, 11, 3, 2, 'bone'], [9, 7, 3, 4, 'fog'], [8, 11, 3, 2, 'fog'], [7, 8, 2, 2, 'crimson']]);
  waterskin(at(31), null);
  waterskin(at(32), 'moss');
  waterskin(at(33), 'ice');
  rects(at(34), [[3, 5, 9, 7, 'rust'], [4, 4, 7, 7, 'wood'], [5, 5, 4, 2, 'wood_light'], [5, 8, 6, 1, 'bark'], [11, 10, 3, 2, 'white']]);
  const skewer = at(35);
  for (let i = 0; i < 13; i++) skewer.set(1 + i, 14 - i, 'wood_light');
  rects(skewer, [[3, 8, 4, 4, 'rust'], [6, 5, 4, 4, 'blood'], [9, 2, 4, 4, 'rust'], [4, 8, 2, 1, 'sand'], [7, 5, 2, 1, 'sand'], [10, 2, 2, 1, 'sand']]);
  rects(at(36), [[2, 7, 12, 3, 'bark'], [3, 10, 10, 3, 'wood'], [5, 13, 6, 1, 'bark'], [3, 7, 10, 2, 'ember'], [5, 7, 2, 1, 'crimson'], [9, 7, 2, 1, 'moss_light'], [5, 3, 1, 3, 'fog'], [9, 2, 1, 4, 'fog']]);
  rects(at(37), [[4, 6, 8, 8, 'moss'], [3, 8, 10, 5, 'moss'], [4, 4, 8, 2, 'wood_light'], [5, 8, 2, 4, 'moss_light']]);
  rects(at(38), [[3, 3, 10, 11, 'bark'], [1, 2, 3, 3, 'bark'], [12, 2, 3, 3, 'bark'], [1, 12, 3, 3, 'bark'], [12, 12, 3, 3, 'bark'], [5, 5, 6, 7, 'wood'], [6, 6, 2, 4, 'wood_light']]);
  rects(at(39), [[4, 3, 8, 11, 'bark'], [1, 4, 3, 8, 'bark'], [12, 4, 3, 8, 'bark'], [4, 2, 8, 3, 'sand'], [7, 5, 2, 9, 'sand'], [5, 7, 1, 6, 'wood'], [1, 11, 3, 1, 'sand'], [12, 11, 3, 1, 'sand']]);
  drawDepthIcons(at);
  rects(at(41), [[2, 4, 12, 9, 'bone'], [2, 4, 12, 1, 'sand'], [2, 12, 12, 1, 'sand'], [3, 5, 2, 1, 'sand'], [5, 6, 2, 1, 'sand'], [11, 5, 2, 1, 'sand'], [9, 6, 2, 1, 'sand'], [7, 7, 2, 1, 'sand'], [6, 8, 4, 4, 'blood'], [7, 9, 2, 2, 'crimson']]);
  rects(at(40), [[3, 3, 5, 5, 'gold'], [4, 4, 3, 3, 'ink'], [7, 7, 2, 2, 'gold'], [9, 9, 2, 2, 'gold'], [11, 11, 2, 2, 'gold'], [11, 9, 2, 1, 'flame'], [13, 11, 1, 2, 'flame']]);
}

/** Icons 42 to 56: what the caves and the ruins hold. */
function drawDepthIcons(at) {
  const blade = (cell, main, edge) => {
    for (let i = 0; i < 10; i++) cell.rect(4 + i, 10 - i, 2, 2, main);
    for (let i = 0; i < 10; i++) cell.set(4 + i, 10 - i, edge);
    rects(cell, [[2, 8, 2, 2, 'bark'], [6, 11, 2, 2, 'bark'], [3, 9, 3, 3, 'slate_dark'], [1, 12, 2, 2, 'gold'], [2, 11, 2, 2, 'bark']]);
  };
  const pick = at(42);
  for (let i = 0; i < 10; i++) pick.rect(2 + i, 13 - i, 2, 2, 'wood');
  rects(pick, [[5, 1, 6, 2, 'ember'], [3, 2, 3, 2, 'rust'], [10, 2, 4, 3, 'ember'], [12, 5, 3, 5, 'ember'], [13, 9, 1, 2, 'rust'], [6, 1, 4, 1, 'flame']]);
  rects(at(43), [[3, 6, 10, 7, 'slate'], [5, 4, 6, 2, 'slate'], [5, 5, 3, 2, 'fog'], [9, 7, 3, 2, 'stone_light'], [5, 10, 3, 2, 'fog'], [4, 8, 1, 1, 'rust'], [10, 11, 2, 1, 'rust']]);
  rects(at(44), [[4, 6, 10, 3, 'fog'], [2, 9, 10, 4, 'stone_light'], [12, 8, 2, 4, 'stone_dark'], [4, 6, 9, 1, 'white']]);
  blade(at(45), 'stone_light', 'white');
  rects(at(46), [[4, 2, 8, 2, 'fog'], [3, 4, 10, 6, 'stone_light'], [3, 9, 10, 1, 'stone_dark'], [3, 10, 3, 4, 'stone_light'], [10, 10, 3, 4, 'stone_light'], [4, 7, 8, 2, 'ink'], [7, 4, 2, 9, 'stone'], [5, 3, 3, 2, 'white']]);
  rects(at(47), [[4, 3, 8, 11, 'stone_light'], [1, 3, 4, 4, 'fog'], [11, 3, 4, 4, 'fog'], [6, 3, 4, 2, 'slate_dark'], [7, 5, 2, 9, 'stone'], [5, 5, 2, 4, 'white'], [4, 10, 8, 1, 'stone_dark'], [4, 13, 8, 1, 'stone_dark']]);
  rects(at(48), [[4, 2, 8, 3, 'stone_dark'], [4, 5, 3, 9, 'stone_light'], [9, 5, 3, 9, 'stone_light'], [4, 8, 3, 2, 'fog'], [9, 8, 3, 2, 'fog'], [4, 5, 1, 3, 'white'], [9, 5, 1, 3, 'white']]);
  const bone = at(49);
  for (let i = 0; i < 8; i++) bone.rect(4 + i, 10 - i, 2, 2, 'bone');
  rects(bone, [[2, 9, 3, 3, 'white'], [4, 11, 3, 3, 'bone'], [9, 2, 3, 3, 'white'], [11, 4, 3, 3, 'bone']]);
  rects(at(50), [[7, 8, 3, 6, 'bone'], [3, 5, 11, 3, 'water_light'], [5, 3, 7, 2, 'ice'], [5, 6, 2, 1, 'white'], [10, 5, 2, 1, 'white'], [2, 11, 4, 2, 'water_light'], [3, 13, 2, 2, 'bone']]);
  rects(at(51), [[6, 1, 4, 2, 'bark'], [6, 3, 4, 3, 'fog'], [4, 6, 8, 8, 'fog'], [5, 8, 6, 5, 'ice'], [5, 8, 6, 1, 'white'], [6, 10, 1, 2, 'white']]);
  rects(at(52), [[6, 2, 4, 3, 'orchid'], [4, 5, 8, 6, 'violet'], [6, 11, 4, 3, 'plum'], [6, 6, 3, 3, 'orchid'], [7, 7, 1, 1, 'white'], [2, 3, 1, 2, 'violet'], [13, 10, 1, 2, 'violet']]);
  rects(at(53), [[3, 1, 1, 5, 'fog'], [12, 1, 1, 5, 'fog'], [4, 6, 2, 1, 'fog'], [10, 6, 2, 1, 'fog'], [5, 7, 6, 7, 'stone_light'], [6, 8, 4, 5, 'violet'], [7, 9, 2, 2, 'orchid']]);
  rects(at(54), [[5, 2, 6, 11, 'slate'], [4, 4, 1, 7, 'slate'], [11, 3, 2, 7, 'slate_dark'], [6, 13, 4, 1, 'slate_dark'], [7, 4, 1, 7, 'ice'], [8, 5, 2, 1, 'ice'], [6, 8, 1, 1, 'ice'], [9, 9, 1, 1, 'ice']]);
  const bow = at(55);
  rects(bow, [[4, 1, 5, 2, 'bone'], [8, 2, 3, 3, 'bone'], [10, 4, 2, 8, 'white'], [8, 11, 3, 3, 'bone'], [4, 13, 5, 2, 'bone'], [4, 3, 1, 10, 'fog'], [10, 7, 2, 2, 'violet']]);
  rects(at(56), [[5, 5, 6, 1, 'fog'], [4, 6, 2, 6, 'stone_light'], [10, 6, 2, 6, 'stone_light'], [5, 12, 6, 2, 'stone_light'], [6, 2, 4, 4, 'rarity_blue'], [7, 3, 1, 1, 'white']]);
}
