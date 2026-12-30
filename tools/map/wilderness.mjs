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
  map.write('public/assets/maps/map_wilderness.json');
}
