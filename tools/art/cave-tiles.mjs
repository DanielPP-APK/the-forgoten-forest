import { TILE } from './tile-index.mjs';

const rects = (cell, list) => list.forEach(([x, y, width, height, name]) => cell.rect(x, y, width, height, name));

/** Tiles for the caves and the ruins. */
export function drawCaveTiles({ at, random, speckle, blob }) {
  for (let i = 0; i < 4; i++) {
    const cave = at(TILE.caveFloor + i);
    cave.rect(0, 0, 16, 16, 'dirt');
    speckle(cave, random, 18, ['bark', 'stone_dark']);
    speckle(cave, random, i * 2, ['dirt_light']);

    const slab = at(TILE.ruinFloor + i);
    slab.rect(0, 0, 16, 16, 'stone_dark');
    rects(slab, [[0, 15, 16, 1, 'slate'], [15, 0, 1, 16, 'slate'], [0, 0, 15, 1, 'stone']]);
    speckle(slab, random, 5, ['slate', 'stone']);
    if (i === 1) rects(slab, [[3, 4, 1, 4, 'slate_dark'], [4, 7, 3, 1, 'slate_dark'], [6, 8, 1, 4, 'slate_dark']]);
    if (i === 2) rects(slab, [[0, 7, 16, 1, 'slate'], [8, 8, 1, 7, 'slate']]);
    if (i === 3) speckle(slab, random, 12, ['forest', 'grass_dark']);
  }
  for (let i = 0; i < 2; i++) {
    const top = at(TILE.caveTop + i);
    top.rect(0, 0, 16, 16, 'black');
    speckle(top, random, 9, ['ink', 'slate_dark']);
  }
  const face = at(TILE.caveFace);
  face.rect(0, 0, 16, 16, 'slate_dark');
  blob(face, random, { cx: 8, cy: 7, rx: 10, ry: 10, rough: 0.3, colors: ['ink', 'slate_dark', 'slate', 'stone_dark'] });
  rects(face, [[0, 0, 16, 2, 'stone_dark'], [0, 14, 16, 2, 'ink']]);

  const fall = at(TILE.rockfall);
  fall.rect(0, 0, 16, 16, 'ink');
  for (const [cx, cy, r] of [[4, 4, 4.5], [12, 5, 4.5], [8, 11, 5], [2, 13, 3.4], [14, 13, 3.4]]) {
    blob(fall, random, { cx, cy, rx: r, ry: r, rough: 0.12, colors: ['slate_dark', 'stone_dark', 'stone', 'fog'] });
  }

  rects(at(TILE.runeDoor), [
    [0, 0, 16, 16, 'slate'], [0, 0, 16, 1, 'stone_light'], [0, 15, 16, 1, 'ink'], [0, 0, 1, 16, 'slate_dark'], [15, 0, 1, 16, 'slate_dark'],
    [7, 3, 1, 10, 'ice'], [8, 4, 3, 1, 'ice'], [8, 8, 2, 1, 'ice'], [4, 10, 3, 1, 'ice'], [4, 6, 1, 4, 'water_light']
  ]);
  rects(at(TILE.forgeDoor), [
    [0, 0, 16, 16, 'ink'], [1, 0, 14, 15, 'slate_dark'], [0, 3, 16, 2, 'stone_dark'], [0, 11, 16, 2, 'stone_dark'],
    [2, 3, 1, 1, 'fog'], [13, 3, 1, 1, 'fog'], [2, 11, 1, 1, 'fog'], [13, 11, 1, 1, 'fog'], [7, 6, 2, 4, 'ember'], [7, 7, 2, 2, 'flame'], [4, 8, 8, 1, 'rust']
  ]);
  rects(at(TILE.crystal), [
    [2, 11, 12, 4, 'slate_dark'], [6, 2, 4, 12, 'water_light'], [7, 1, 2, 3, 'ice'], [7, 4, 1, 9, 'white'],
    [3, 7, 2, 7, 'water_light'], [3, 7, 1, 5, 'ice'], [11, 6, 3, 8, 'water_light'], [11, 6, 1, 6, 'ice']
  ]);
  rects(at(TILE.pillar), [
    [2, 0, 12, 3, 'stone_light'], [3, 3, 10, 10, 'stone'], [4, 3, 2, 10, 'fog'], [11, 3, 2, 10, 'stone_dark'], [8, 3, 1, 10, 'stone_dark'], [1, 13, 14, 3, 'stone_dark'], [1, 13, 14, 1, 'stone_light']
  ]);
  rects(at(TILE.lantern), [
    [5, 12, 6, 4, 'stone_dark'], [7, 8, 2, 5, 'slate_dark'], [4, 1, 8, 8, 'slate_dark'], [5, 2, 6, 6, 'ember'], [6, 3, 4, 4, 'flame'], [7, 4, 2, 3, 'gold'], [6, 0, 4, 1, 'stone']
  ]);
  const iron = at(TILE.iron);
  blob(iron, random, { cx: 8, cy: 9, rx: 7.8, ry: 6.8, rough: 0.12, colors: ['ink', 'slate_dark', 'slate', 'stone_dark'] });
  for (const [x, y, width] of [[4, 6, 3], [9, 5, 3], [6, 9, 4], [3, 11, 3], [10, 11, 3]]) {
    iron.rect(x, y, width, 2, 'fog');
    iron.set(x, y, 'white');
    iron.set(x + width - 1, y + 1, 'rust');
  }
  rects(at(TILE.glowcap), [
    [4, 9, 2, 4, 'bone'], [2, 7, 6, 2, 'water_light'], [3, 6, 4, 1, 'ice'], [10, 11, 2, 3, 'bone'], [9, 9, 4, 2, 'water_light'], [10, 8, 2, 1, 'white']
  ]);
  rects(at(TILE.bones), [
    [3, 5, 5, 4, 'bone'], [4, 6, 1, 1, 'ink'], [6, 6, 1, 1, 'ink'], [4, 9, 3, 1, 'fog'], [8, 11, 6, 1, 'bone'], [8, 10, 1, 1, 'white'], [13, 12, 1, 1, 'white'], [10, 7, 4, 1, 'fog']
  ]);
  drawLairTiles(at);
}

/** Tiles for the two lairs. They use no random numbers, so older tiles stay as they were. */
function drawLairTiles(at) {
  rects(at(TILE.briar), [
    [0, 0, 16, 16, 'forest_black'], [0, 3, 16, 2, 'bark'], [0, 9, 16, 3, 'bark'], [3, 0, 2, 16, 'wood'], [10, 0, 3, 16, 'bark'], [6, 5, 2, 8, 'wood'],
    [2, 6, 1, 2, 'bone'], [8, 2, 2, 1, 'bone'], [13, 7, 2, 1, 'bone'], [5, 13, 1, 2, 'bone'], [9, 13, 1, 1, 'bone'], [14, 1, 1, 2, 'bone'], [7, 7, 2, 2, 'crimson'], [12, 13, 2, 2, 'crimson']
  ]);
  const furnace = (cell, fire) => {
    rects(cell, [[0, 2, 16, 14, 'slate_dark'], [0, 2, 16, 2, 'stone'], [1, 6, 14, 1, 'ink'], [0, 13, 16, 3, 'ink'], [3, 6, 10, 8, 'ink']]);
    rects(cell, fire);
  };
  furnace(at(TILE.forgeFire), [[4, 8, 8, 6, 'ember'], [5, 7, 2, 4, 'ember'], [9, 7, 2, 4, 'ember'], [5, 10, 6, 4, 'flame'], [7, 8, 2, 4, 'flame'], [6, 12, 4, 2, 'gold']]);
  furnace(at(TILE.forgeCold), [[4, 12, 8, 2, 'slate'], [6, 11, 3, 1, 'slate'], [10, 13, 1, 1, 'rust']]);
  rects(at(TILE.anvil), [[1, 4, 14, 4, 'stone_dark'], [1, 4, 14, 1, 'fog'], [0, 5, 2, 2, 'stone_dark'], [5, 8, 6, 3, 'slate'], [3, 11, 10, 4, 'slate_dark'], [3, 11, 10, 1, 'stone_dark']]);
  rects(at(TILE.roots), [[1, 3, 6, 1, 'bark'], [6, 4, 4, 1, 'wood'], [9, 5, 5, 1, 'bark'], [3, 10, 5, 1, 'wood'], [7, 11, 6, 1, 'bark'], [5, 6, 1, 4, 'bark'], [12, 6, 1, 3, 'wood']]);
  rects(at(TILE.glowflower), [[7, 8, 1, 6, 'moss'], [5, 5, 5, 3, 'orchid'], [6, 4, 3, 1, 'orchid'], [7, 5, 1, 2, 'white'], [9, 11, 2, 1, 'moss_light'], [3, 10, 2, 2, 'violet'], [4, 12, 1, 2, 'moss']]);
  rects(at(TILE.facelessDoor), [
    [0, 0, 16, 16, 'slate_dark'], [0, 0, 16, 1, 'stone'], [0, 0, 1, 16, 'ink'], [15, 0, 1, 16, 'ink'], [3, 2, 10, 12, 'stone_dark'], [4, 1, 8, 14, 'stone_dark'],
    [4, 3, 3, 1, 'stone'], [5, 6, 2, 1, 'ink'], [9, 6, 2, 1, 'ink'], [6, 11, 4, 1, 'ink'],
    [3, 4, 3, 1, 'fog'], [6, 5, 3, 1, 'fog'], [9, 7, 3, 1, 'fog'], [4, 8, 4, 1, 'fog'], [8, 10, 4, 1, 'fog'], [11, 3, 1, 3, 'fog']
  ]);
  // Lines of writing, scratched out
  rects(at(TILE.nameSlab), [
    [2, 3, 5, 1, 'stone_dark'], [8, 3, 4, 1, 'stone_dark'], [3, 6, 3, 1, 'stone_dark'], [7, 6, 6, 1, 'stone_dark'], [2, 9, 6, 1, 'stone_dark'], [10, 9, 3, 1, 'stone_dark'], [4, 12, 7, 1, 'stone_dark'],
    [4, 2, 1, 3, 'ink'], [9, 5, 1, 3, 'ink'], [5, 8, 1, 3, 'ink'], [11, 8, 1, 3, 'ink'], [7, 11, 1, 3, 'ink']
  ]);
  rects(at(TILE.hatch), [[1, 2, 14, 13, 'bark_dark'], [2, 3, 12, 11, 'black'], [2, 3, 5, 11, 'wood'], [2, 3, 5, 1, 'wood_light'], [2, 8, 5, 1, 'bark'], [9, 4, 1, 10, 'wood_light'], [13, 4, 1, 10, 'wood_light'], [9, 6, 5, 1, 'sand'], [9, 9, 5, 1, 'wood_light'], [9, 12, 5, 1, 'bark']]);
  rects(at(TILE.dugHole), [[3, 6, 10, 7, 'dirt'], [2, 8, 12, 4, 'dirt'], [4, 7, 8, 5, 'bark_dark'], [5, 8, 6, 3, 'black'], [11, 4, 4, 3, 'dirt_light'], [12, 3, 2, 1, 'dirt_light']]);
  rects(at(TILE.vent), [[4, 5, 8, 7, 'forest_black'], [3, 6, 10, 5, 'forest_black'], [5, 6, 6, 5, 'black'], [3, 5, 3, 1, 'moss'], [10, 5, 3, 2, 'moss'], [4, 11, 4, 1, 'poison'], [9, 11, 3, 1, 'moss'], [2, 8, 1, 2, 'poison'], [13, 8, 1, 2, 'moss_light']]);
  rects(at(TILE.coldLantern), [[7, 8, 2, 7, 'bark'], [5, 14, 6, 1, 'bark'], [4, 1, 8, 8, 'stone_dark'], [5, 2, 6, 6, 'ink'], [7, 5, 2, 2, 'slate'], [6, 0, 4, 1, 'stone']]);
  rects(at(TILE.mineDoor), [[0, 0, 16, 16, 'bark'], [1, 0, 4, 16, 'wood'], [6, 0, 4, 16, 'wood'], [11, 0, 4, 16, 'wood'], [0, 3, 16, 2, 'stone_dark'], [0, 11, 16, 2, 'stone_dark'], [2, 3, 1, 1, 'fog'], [8, 3, 1, 1, 'fog'], [13, 3, 1, 1, 'fog'], [2, 11, 1, 1, 'fog'], [8, 11, 1, 1, 'fog'], [13, 11, 1, 1, 'fog']]);
  rects(at(TILE.boltedDoor), [[0, 0, 16, 16, 'bark_dark'], [1, 1, 14, 15, 'bark'], [3, 3, 4, 5, 'bark_dark'], [9, 3, 4, 5, 'bark_dark'], [3, 10, 4, 4, 'bark_dark'], [9, 10, 4, 4, 'bark_dark'], [7, 8, 2, 2, 'gold'], [2, 2, 12, 1, 'wood']]);
}
