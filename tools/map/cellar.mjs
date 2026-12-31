import { TILE } from '../art/tile-index.mjs';
import { CAVE_ROCK, UndergroundBuilder } from './underground.mjs';

// The Root Cellar: vents that breathe poison, and roots across the way that only fire opens.
export function buildCellar() {
  const map = new UndergroundBuilder(98, 106, 1101, TILE.caveFloor);
  map.cavern(12, 13, 7, 5.5);
  map.cavern(34, 14, 10, 7);
  map.cavern(12, 34, 6, 4.5); // the first store
  map.cavern(66, 14, 9, 6.5);
  map.cavern(85, 32, 7, 7);
  map.cavern(58, 38, 10, 7);
  map.cavern(35, 34, 5, 4); // the second store
  map.cavern(26, 58, 10, 7);
  map.cavern(54, 66, 9, 6);
  map.cavern(82, 66, 9, 7);
  map.cavern(84, 92, 8, 6);
  map.cavern(54, 92, 10, 7);
  map.cavern(32, 82, 6, 4.5); // the third store
  map.cavern(22, 95, 9, 6);
  map.tunnel([[12, 0], [12, 12]]);
  map.tunnel([[17, 13], [28, 14]]);
  map.tunnel([[28, 18], [22, 26], [15, 32]]);
  map.tunnel([[42, 14], [59, 14]]);
  map.tunnel([[72, 14], [85, 16], [85, 27]]);
  map.tunnel([[80, 34], [66, 38]]);
  map.tunnel([[49, 36], [39, 34]]);
  map.tunnel([[52, 43], [46, 50], [30, 50], [28, 54]]);
  map.tunnel([[32, 62], [40, 66], [48, 66]]);
  map.tunnel([[61, 66], [75, 66]]);
  map.tunnel([[82, 72], [84, 87]]);
  map.tunnel([[77, 92], [63, 92]]);
  map.tunnel([[46, 90], [40, 84], [36, 82]]);
  map.tunnel([[45, 95], [30, 95]]);
  map.carve(CAVE_ROCK);

  map.rectangle('to forest', 'exit', 11, 0, 3, 2, { to: 'forest', at: 'from_cellar' });
  map.point('entrance', 'arrival', 12, 5);
  map.point('spawn', 'spawn', 12, 5);
  map.reserve(10, 0, 5, 9);
  const roots = [['cellar_roots_1', 48, 13], ['cellar_roots_2', 72, 35], ['cellar_roots_3', 38, 49], ['cellar_roots_4', 67, 65], ['cellar_roots_5', 69, 91], ['cellar_roots_6', 37, 94]];
  for (const [name, x, y] of roots) {
    map.area(x, y - 1, 2, 5, (i, j) => map.isDug(i, j) && map.put('solid', i, j, TILE.briar));
    map.reserve(x - 2, y - 1, 6, 5);
    map.rectangle(name, 'gate', x, y - 1, 2, 5);
  }
  map.cache('cellar_store', 10, 34);
  map.cache('cellar_store_2', 33, 34);
  map.cache('cellar_store_3', 30, 82);
  map.cache('cellar_prize', 18, 95);

  const vents = [
    [30, 12], [36, 17], [40, 11], [22, 26], [62, 12], [69, 17], [79, 15], [85, 22], [83, 31], [88, 35], [55, 36], [62, 41], [50, 40],
    [47, 49], [31, 51], [22, 56], [29, 61], [40, 66], [51, 64], [57, 68], [63, 66], [79, 63], [84, 70], [83, 79],
    [81, 90], [87, 95], [74, 92], [50, 90], [57, 95], [54, 88], [60, 91], [41, 85], [41, 95], [25, 93], [21, 98]
  ];
  for (const [x, y] of vents) {
    map.put('detail', x, y, TILE.vent);
    map.reserve(x, y);
    map.point('vent', 'vent', x, y);
  }
  const flowers = [
    [9, 11], [15, 16], [33, 9], [38, 19], [26, 21], [10, 31], [65, 9], [71, 11], [84, 18], [81, 28], [89, 30], [57, 33], [63, 43], [36, 31],
    [51, 46], [41, 51], [21, 54], [30, 63], [44, 67], [55, 62], [59, 70], [76, 61], [87, 62], [80, 71], [85, 83],
    [79, 95], [88, 89], [72, 91], [48, 96], [59, 88], [53, 97], [33, 79], [33, 94], [26, 98], [18, 92]
  ];
  for (const [x, y] of flowers) {
    map.put('detail', x, y, TILE.glowflower);
    map.reserve(x, y);
    map.point('lamp', 'lamp', x, y, { radius: 46 });
  }
  map.enemies('slime_venom', 3, 35, 13);
  map.enemies('slime_venom', 1, 14, 35);
  map.enemies('slime_venom', 2, 66, 14);
  map.enemies('seedling', 2, 70, 12);
  map.enemies('slime_venom', 4, 86, 33);
  map.elite('slime_venom', 57, 39);
  map.enemies('seedling', 2, 62, 37);
  map.enemies('seedling', 2, 36, 35);
  map.enemies('slime_venom', 3, 25, 58);
  map.enemies('seedling', 3, 54, 66);
  map.enemies('slime_venom', 1, 52, 68);
  map.enemies('seedling', 3, 81, 65);
  map.enemies('slime_venom', 2, 84, 63);
  map.enemies('slime_venom', 3, 84, 92);
  map.enemies('seedling', 3, 86, 94);
  map.elite('slime_venom', 54, 91);
  map.enemies('slime_venom', 2, 58, 94);
  map.enemies('seedling', 3, 50, 93);
  map.enemies('seedling', 2, 34, 82);
  map.elite('slime_venom', 20, 95);
  map.elite('slime_venom', 25, 96);
  map.scatter([[0.09, 'detail', TILE.roots], [0.03, 'detail', TILE.glowcap], [0.04, 'detail', TILE.pebbles]]);
  map.write('public/assets/maps/map_cellar.json');
}
