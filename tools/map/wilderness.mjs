import { TILE } from '../art/tile-index.mjs';
import { MapBuilder } from './builder.mjs';
import { goblinCamp } from './camp.mjs';

// Frozen highlands north of the village: bears, larger packs and plenty of copper.
export function buildWilderness() {
  const map = new MapBuilder(96, 80, 904);
  map.base(TILE.frost, TILE.cliff);
  map.path([[48, 79], [46, 60], [30, 44], [42, 26], [76, 18]]);
  map.path([[46, 60], [70, 56]]);
  map.path([[34, 38], [22, 26]]);
  map.pond(62, 38, 9, 5);
  map.pond(18, 64, 6, 3.4);

  map.rectangle('to village', 'exit', 45, 78, 7, 2, { to: 'village', at: 'from_wilderness' });
  map.point('from_village', 'arrival', 48, 75);
  map.point('spawn', 'spawn', 48, 74);
  map.reserve(42, 68, 13, 10);

  map.ruin(74, 12, 8, 6, 77);
  map.cache('frozen_tower', 79, 14);
  goblinCamp(map, 20, 17, 'highland_camp');

  map.enemies('wolf', 3, 34, 58);
  map.enemies('wolf', 3, 78, 44);
  map.enemies('wolf', 3, 48, 14);
  map.enemies('wolf', 2, 56, 66, true);
  map.enemies('boar', 2, 74, 66);
  map.enemies('boar', 1, 14, 46);
  map.enemies('bear', 1, 72, 26);
  map.enemies('bear', 1, 48, 44);
  map.enemies('bear', 1, 26, 70);
  map.enemies('bear', 1, 86, 60);

  map.trees(4200, TILE.pine, (x, y) => 0.35 + 0.35 * Math.sin(x / 8) * Math.cos(y / 7));
  map.scatter([
    [0.06, 'solid', TILE.rock], [0.01, 'solid', TILE.bush], [0.05, 'detail', TILE.tuft],
    [0.012, 'detail', TILE.mushroom], [0.05, 'detail', TILE.pebbles]
  ]);
  map.copper(20, () => true);
  caveEntrance(map);
  groveEntrance(map);
  map.digSpot('mine_1', 69, 44);
  map.digSpot('house_2', 23, 60);
  map.wayUp('from_house', 25, 59);
  map.write('public/assets/maps/map_wilderness.json');
}

/** The way to the caves, in the east. Added in stage 7, on top of the finished map. */
function caveEntrance(map) {
  map.clear(71, 55, 25, 3);
  map.clear(90, 52, 6, 9);
  map.area(71, 55, 25, 3, (x, y) => map.put('ground', x, y, TILE.path + ((x * 7 + y * 3) % 2)));
  for (const [y, height] of [[52, 3], [58, 3]]) {
    map.area(91, y, 5, height, (x, j) => map.put('solid', x, j, TILE.cliff + ((x + j) % 2)));
  }
  map.area(94, 55, 2, 3, (x, y) => map.put('ground', x, y, TILE.caveFloor));
  map.area(92, 55, 2, 3, (x, y) => map.put('solid', x, y, TILE.rockfall));
  map.rectangle('rockfall', 'gate', 92, 55, 2, 3);
  map.rectangle('to caves', 'exit', 94, 55, 2, 3, { to: 'caves', at: 'from_wilderness' });
  map.point('from_caves', 'arrival', 89, 56);
}

/**
 * The way to the Briar Matron, in the west. Added in stage 8. Only the outermost two columns get
 * something new and solid. Nobody could ever build there, so no save has anything in the way.
 */
function groveEntrance(map) {
  map.clear(2, 36, 15, 3);
  map.area(0, 36, 17, 3, (x, y) => map.put('ground', x, y, TILE.path + ((x * 7 + y * 3) % 2)));
  map.area(0, 36, 1, 3, (x, y) => map.put('solid', x, y, null));
  map.area(1, 36, 1, 3, (x, y) => map.put('solid', x, y, TILE.briar));
  for (const [x, y] of [[3, 36], [5, 38], [8, 37]]) map.put('detail', x, y, TILE.roots);
  map.rectangle('briar_gate', 'gate', 1, 36, 1, 3);
  map.rectangle('to grove', 'exit', 0, 36, 1, 3, { to: 'grove', at: 'from_wilderness' });
  map.point('from_grove', 'arrival', 6, 37);
}
