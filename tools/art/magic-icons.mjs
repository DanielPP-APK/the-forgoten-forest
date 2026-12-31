const rects = (cell, list) => list.forEach(([x, y, width, height, name]) => cell.rect(x, y, width, height, name));

/** Icons 57 to 73: what bosses leave behind, epic gear, potions and spells. */
export function drawMagicIcons(at) {
  rects(at(57), [[4, 3, 8, 10, 'bark'], [5, 2, 6, 12, 'wood'], [6, 4, 4, 7, 'wood_light'], [7, 5, 2, 5, 'crimson'], [11, 2, 3, 2, 'moss'], [12, 1, 2, 1, 'moss_light'], [2, 11, 3, 2, 'moss'], [7, 6, 1, 2, 'white']]);
  rects(at(58), [[4, 5, 8, 8, 'slate_dark'], [5, 4, 6, 10, 'slate_dark'], [5, 6, 6, 6, 'ember'], [6, 7, 4, 4, 'flame'], [7, 8, 2, 2, 'white'], [7, 1, 2, 3, 'ember'], [5, 2, 1, 2, 'flame'], [10, 2, 1, 2, 'flame']]);
  const blade = at(59);
  for (let i = 0; i < 11; i++) blade.rect(4 + i, 10 - i, 2, 2, 'moss');
  for (let i = 0; i < 11; i++) blade.set(4 + i, 10 - i, 'moss_light');
  rects(blade, [[8, 4, 1, 2, 'bone'], [11, 7, 2, 1, 'bone'], [5, 7, 1, 2, 'bone'], [8, 10, 2, 1, 'bone'], [2, 8, 2, 3, 'bark'], [5, 12, 3, 2, 'bark'], [3, 10, 3, 3, 'wood'], [1, 13, 2, 2, 'crimson']]);
  rects(at(60), [[4, 1, 5, 2, 'wood'], [8, 2, 3, 3, 'wood'], [10, 4, 2, 8, 'bark'], [8, 11, 3, 3, 'wood'], [4, 13, 5, 2, 'wood'], [4, 3, 1, 10, 'moss_light'], [12, 5, 2, 1, 'bone'], [12, 10, 2, 1, 'bone'], [10, 7, 2, 2, 'crimson'], [7, 0, 1, 1, 'bone'], [7, 15, 1, 1, 'bone']]);
  rects(at(61), [[4, 3, 8, 2, 'stone_dark'], [3, 5, 10, 6, 'slate_dark'], [3, 10, 3, 4, 'slate_dark'], [10, 10, 3, 4, 'slate_dark'], [4, 7, 8, 2, 'ember'], [6, 7, 4, 1, 'gold'], [1, 1, 2, 5, 'bone'], [13, 1, 2, 5, 'bone'], [5, 3, 3, 1, 'fog']]);
  rects(at(62), [[4, 3, 8, 11, 'slate_dark'], [1, 3, 4, 4, 'stone_dark'], [11, 3, 4, 4, 'stone_dark'], [6, 6, 4, 5, 'ember'], [7, 7, 2, 3, 'gold'], [4, 12, 8, 1, 'ember'], [2, 3, 2, 1, 'fog'], [12, 3, 2, 1, 'fog']]);
  rects(at(63), [[4, 2, 8, 3, 'ink'], [4, 5, 3, 9, 'slate_dark'], [9, 5, 3, 9, 'slate_dark'], [5, 8, 2, 2, 'ember'], [9, 8, 2, 2, 'ember'], [4, 5, 1, 8, 'stone'], [11, 5, 1, 8, 'stone_dark'], [6, 2, 4, 1, 'gold']]);
  rects(at(64), [[2, 4, 4, 7, 'slate_dark'], [2, 11, 6, 3, 'ink'], [9, 4, 4, 7, 'slate_dark'], [9, 11, 6, 3, 'ink'], [2, 5, 4, 1, 'ember'], [9, 5, 4, 1, 'ember'], [5, 12, 3, 1, 'flame'], [12, 12, 3, 1, 'flame']]);
  rects(at(65), [[3, 1, 1, 4, 'sand'], [12, 1, 1, 4, 'sand'], [4, 5, 8, 2, 'wood'], [3, 7, 3, 5, 'wood'], [10, 7, 3, 5, 'wood'], [5, 12, 6, 2, 'wood'], [6, 8, 4, 3, 'violet'], [7, 9, 2, 1, 'orchid'], [4, 5, 5, 1, 'wood_light']]);
  const potion = (cell, dark, main, light) =>
    rects(cell, [[6, 1, 4, 2, 'bark'], [6, 3, 4, 3, 'fog'], [3, 7, 10, 6, 'fog'], [4, 6, 8, 8, 'fog'], [4, 8, 8, 5, dark], [4, 8, 8, 3, main], [5, 9, 2, 2, light], [4, 7, 1, 3, 'white']]);
  potion(at(66), 'blood', 'crimson', 'white');
  potion(at(67), 'moss', 'moss_light', 'white');
  potion(at(68), 'stone_dark', 'stone', 'bone');
  potion(at(69), 'violet', 'orchid', 'white');
  rects(at(70), [[8, 5, 6, 6, 'ember'], [9, 4, 4, 8, 'ember'], [9, 6, 4, 4, 'flame'], [10, 7, 3, 2, 'white'], [4, 6, 4, 1, 'flame'], [2, 8, 6, 1, 'ember'], [5, 10, 3, 1, 'flame'], [1, 5, 2, 1, 'rust'], [2, 11, 2, 1, 'rust']]);
  rects(at(71), [[5, 1, 6, 1, 'ice'], [3, 2, 2, 2, 'ice'], [11, 2, 2, 2, 'ice'], [2, 4, 1, 8, 'ice'], [13, 4, 1, 8, 'ice'], [3, 12, 2, 2, 'ice'], [11, 12, 2, 2, 'ice'], [5, 14, 6, 1, 'ice'], [5, 4, 2, 3, 'white'], [7, 6, 3, 5, 'water_light'], [8, 7, 1, 3, 'white']]);
  rects(at(72), [[2, 13, 12, 2, 'bark'], [3, 6, 2, 7, 'wood'], [5, 4, 2, 3, 'wood'], [7, 8, 2, 5, 'moss'], [8, 5, 2, 4, 'moss'], [11, 7, 2, 6, 'wood'], [9, 3, 3, 2, 'moss_light'], [12, 5, 2, 2, 'wood'], [6, 3, 1, 1, 'bone'], [4, 9, 1, 1, 'bone'], [13, 9, 1, 1, 'bone']]);
  rects(at(73), [[9, 2, 4, 4, 'orchid'], [8, 6, 6, 5, 'violet'], [9, 11, 2, 3, 'violet'], [12, 11, 2, 3, 'violet'], [5, 3, 2, 3, 'plum'], [4, 6, 3, 5, 'plum'], [1, 4, 2, 2, 'plum'], [1, 7, 2, 3, 'plum'], [10, 3, 1, 1, 'white']]);

  // Legendary: what the last boss leaves behind, and what is made from it
  rects(at(74), [[3, 2, 10, 12, 'bone'], [4, 1, 8, 1, 'bone'], [4, 14, 8, 1, 'sand'], [12, 3, 1, 11, 'sand'], [5, 4, 5, 1, 'bark'], [5, 6, 6, 1, 'bark'], [5, 8, 3, 1, 'bark'], [5, 11, 6, 2, 'flame'], [6, 11, 3, 1, 'gold']]);
  const sword = at(75);
  for (let i = 0; i < 11; i++) sword.rect(4 + i, 10 - i, 2, 2, 'fog');
  for (let i = 0; i < 11; i++) sword.set(4 + i, 10 - i, 'white');
  rects(sword, [[7, 8, 1, 1, 'flame'], [9, 6, 1, 1, 'flame'], [11, 4, 1, 1, 'flame'], [13, 2, 1, 1, 'flame'], [2, 7, 2, 3, 'gold'], [6, 12, 3, 2, 'gold'], [3, 9, 4, 4, 'ember'], [4, 10, 2, 2, 'gold'], [1, 13, 2, 2, 'gold']]);
  rects(at(76), [[4, 1, 5, 2, 'fog'], [8, 2, 3, 3, 'fog'], [10, 4, 2, 8, 'stone_light'], [8, 11, 3, 3, 'fog'], [4, 13, 5, 2, 'fog'], [4, 3, 1, 10, 'white'], [10, 6, 2, 4, 'ember'], [10, 7, 2, 2, 'gold'], [3, 1, 2, 1, 'flame'], [3, 14, 2, 1, 'flame']]);
  rects(at(77), [[4, 2, 8, 12, 'plum'], [2, 3, 3, 7, 'violet'], [11, 3, 3, 7, 'violet'], [3, 13, 10, 2, 'violet'], [7, 2, 2, 12, 'flame'], [5, 5, 2, 1, 'bone'], [9, 5, 2, 1, 'bone'], [5, 7, 1, 1, 'bone'], [10, 7, 2, 1, 'bone'], [5, 9, 2, 1, 'bone'], [9, 9, 1, 1, 'bone'], [5, 11, 1, 1, 'bone'], [9, 11, 2, 1, 'bone'], [6, 2, 4, 1, 'gold']]);

  // Treasure hunts: a map, and the three mythical items
  for (const [cell, ribbon] of [[78, 'moss'], [82, 'ember'], [83, 'violet']]) {
    rects(at(cell), [[2, 3, 12, 10, 'sand'], [3, 2, 4, 12, 'sand'], [9, 2, 4, 12, 'sand'], [3, 4, 10, 8, 'bone'], [7, 3, 1, 10, 'sand'], [4, 6, 2, 1, 'bark'], [6, 8, 2, 1, 'bark'], [8, 7, 1, 1, 'bark'], [10, 8, 1, 1, 'crimson'], [12, 8, 1, 1, 'crimson'], [11, 9, 1, 1, 'crimson'], [10, 10, 1, 1, 'crimson'], [12, 10, 1, 1, 'crimson'], [2, 2, 3, 3, ribbon], [3, 5, 1, 2, ribbon]]);
  }
  const root = at(79);
  for (let i = 0; i < 11; i++) root.rect(1 + i, 13 - i, 2, 2, i % 3 ? 'violet' : 'orchid');
  rects(root, [[10, 3, 3, 3, 'orchid'], [12, 1, 3, 3, 'bone'], [13, 1, 2, 1, 'white'], [8, 3, 2, 1, 'moss_light'], [12, 6, 1, 2, 'moss_light'], [4, 8, 2, 1, 'moss'], [7, 10, 1, 2, 'moss']]);
  rects(at(80), [[6, 0, 4, 1, 'fog'], [5, 1, 1, 3, 'fog'], [10, 1, 1, 3, 'fog'], [4, 3, 8, 2, 'stone_dark'], [4, 13, 8, 2, 'stone_dark'], [4, 5, 1, 8, 'stone'], [11, 5, 1, 8, 'stone'], [5, 5, 6, 8, 'water'], [6, 6, 4, 6, 'ice'], [7, 7, 2, 4, 'white']]);
  rects(at(81), [[2, 5, 2, 8, 'gold'], [12, 5, 2, 8, 'gold'], [7, 3, 2, 10, 'gold'], [2, 9, 12, 4, 'gold'], [2, 12, 12, 1, 'ember'], [4, 7, 1, 2, 'flame'], [11, 7, 1, 2, 'flame'], [2, 4, 2, 1, 'crimson'], [12, 4, 2, 1, 'crimson'], [7, 2, 2, 1, 'crimson'], [7, 10, 2, 1, 'black'], [4, 10, 1, 1, 'white'], [11, 10, 1, 1, 'white']]);
}
