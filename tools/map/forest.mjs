import { TILE } from '../art/tile-index.mjs';
import { MapBuilder } from './builder.mjs';
import { goblinCamp } from './camp.mjs';

// West: the start and easy animals. North: the goblin camp. East: a river, and the way to the village.
export function buildForest() {
  const map = new MapBuilder(96, 80, 512);
  map.base(TILE.grass, TILE.thicket);

  const riverAt = (y) => 80 + Math.round(Math.sin(y / 9) * 2 * Math.min(1, Math.abs(y - 44) / 10));
  const inRiver = (x, y) => Math.abs(x - riverAt(y)) <= 2;
  map.water(inRiver);
  map.pond(35, 65, 7, 3.6);

  map.path([[5, 50], [30, 46], [52, 51], [76, 44]]);
  map.path([[84, 44], [95, 44]]);
  map.path([[41, 49], [45, 32], [52, 22]]);
  map.path([[23, 47], [24, 38]]);

  // The broken bridge. gates.json says what repairing it costs.
  map.area(78, 43, 5, 3, (x, y) => map.put('solid', x, y, TILE.bridgeBroken));
  map.reserve(75, 41, 11, 7);
  map.rectangle('forest_bridge', 'gate', 78, 43, 5, 3);
  map.rectangle('to village', 'exit', 94, 42, 2, 5, { to: 'village', at: 'from_forest' });
  map.point('from_village', 'arrival', 91, 44);

  map.point('spawn', 'spawn', 14, 50);
  map.reserve(6, 47, 18, 11); // room to build, and for things moved here from older saves

  map.ruin(20, 29, 9, 7, 24);
  map.cache('old_cabin', 26, 31);
  goblinCamp(map, 52, 15, 'goblin_camp');

  map.enemies('slime', 1, 28, 53);
  map.enemies('slime', 1, 33, 41);
  map.enemies('slime', 2, 18, 64);
  map.enemies('slime', 2, 46, 58);
  map.enemies('slime', 2, 13, 36);
  map.enemies('boar', 1, 35, 33);
  map.enemies('boar', 1, 58, 60);
  map.enemies('boar', 1, 28, 73);
  map.enemies('boar', 1, 16, 20);
  map.enemies('wolf', 2, 62, 36);
  map.enemies('wolf', 2, 67, 63);
  map.enemies('wolf', 2, 32, 14);
  map.enemies('wolf', 2, 25, 42, true);
  map.enemies('wolf', 2, 50, 42, true);
  map.enemies('bear', 1, 71, 15);

  map.trees(5200, TILE.canopy, (x, y) => 0.45 + 0.35 * Math.sin(x / 7) * Math.cos(y / 6) + (x < 34 ? 0 : 0.2));
  map.scatter([
    [0.035, 'solid', TILE.rock], [0.03, 'solid', TILE.bush], [0.1, 'detail', TILE.tuft],
    [0.03, 'detail', TILE.flower], [0.02, 'detail', TILE.mushroom], [0.03, 'detail', TILE.pebbles]
  ]);
  map.copper(9, (x) => x > 44 && x < 77);
  map.npc('wren', 17, 46);
  map.digSpot('garden_2', 36, 60);
  map.wayUp('from_cellar', 38, 60);
  map.write('public/assets/maps/map_forest.json');
}
