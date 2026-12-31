import { TILE } from '../art/tile-index.mjs';
import { CAVE_ROCK, UndergroundBuilder } from './underground.mjs';

// The Root Cellar: vents that breathe poison, and roots across the way that only fire opens.
export function buildCellar() {
  const map = new UndergroundBuilder(52, 48, 1101, TILE.caveFloor);
  map.cavern(8, 9, 6, 5);
  map.cavern(25, 10, 8, 6);
  map.cavern(8, 23, 5, 3.5); // the store
  map.cavern(41, 27, 7, 6);
  map.cavern(20, 38, 8, 5.5);
  map.tunnel([[8, 0], [8, 8]]);
  map.tunnel([[12, 9], [20, 10]]);
  map.tunnel([[20, 14], [11, 21]]);
  map.tunnel([[31, 10], [42, 10], [42, 23]]);
  map.tunnel([[36, 28], [25, 28], [22, 35]]);
  map.carve(CAVE_ROCK);

  map.rectangle('to forest', 'exit', 7, 0, 3, 2, { to: 'forest', at: 'from_cellar' });
  map.point('entrance', 'arrival', 8, 5);
  map.point('spawn', 'spawn', 8, 5);
  map.reserve(6, 0, 5, 9);
  for (const [name, x, y] of [['cellar_roots_1', 37, 9], ['cellar_roots_2', 29, 27]]) {
    map.area(x, y, 2, 3, (i, j) => map.put('solid', i, j, TILE.briar));
    map.reserve(x - 2, y, 6, 3);
    map.rectangle(name, 'gate', x, y, 2, 3);
  }
  map.cache('cellar_store', 7, 23);
  map.cache('cellar_prize', 18, 40);

  for (const [x, y] of [[22, 12], [28, 8], [16, 17], [42, 15], [38, 25], [44, 29], [24, 36], [16, 37]]) {
    map.put('detail', x, y, TILE.vent);
    map.reserve(x, y);
    map.point('vent', 'vent', x, y);
  }
  for (const [x, y] of [[6, 7], [11, 11], [25, 6], [30, 12], [6, 21], [42, 19], [39, 30], [45, 25], [20, 34], [14, 38], [25, 40]]) {
    map.put('detail', x, y, TILE.glowflower);
    map.reserve(x, y);
    map.point('lamp', 'lamp', x, y, { radius: 46 });
  }
  map.enemies('slime_venom', 2, 26, 10);
  map.enemies('slime_venom', 1, 10, 24);
  map.enemies('slime_venom', 2, 41, 26);
  map.enemies('seedling', 2, 38, 29);
  map.enemies('seedling', 2, 22, 40);
  map.elite('slime_venom', 19, 37);
  map.scatter([[0.09, 'detail', TILE.roots], [0.03, 'detail', TILE.glowcap], [0.04, 'detail', TILE.pebbles]]);
  map.write('public/assets/maps/map_cellar.json');
}
