import { TILE } from '../art/tile-index.mjs';
import { CAVE_ROCK, UndergroundBuilder } from './underground.mjs';

// The Drowned Mine: almost no light, and doors that open when the lamps around them burn.
export function buildMine() {
  const map = new UndergroundBuilder(146, 68, 1202, TILE.caveFloor);
  map.cavern(10, 24, 5.5, 4.5);
  map.cavern(28, 24, 9, 6);
  map.cavern(26, 8, 7, 5);
  map.cavern(28, 43, 8, 5.5);
  map.cavern(56, 24, 8, 6);
  map.cavern(54, 8, 7, 4.5);
  map.cavern(56, 42, 8, 5.5);
  map.cavern(42, 58, 7, 5);
  map.cavern(84, 24, 8, 6.5);
  map.cavern(84, 8, 7, 4.5);
  map.cavern(92, 43, 7, 5.5);
  map.cavern(72, 58, 8, 5);
  map.cavern(112, 24, 8, 6);
  map.cavern(112, 8, 7, 4.5);
  map.cavern(120, 43, 7, 5.5);
  map.cavern(102, 58, 8, 5);
  map.cavern(135, 24, 6.5, 6.5);
  map.tunnel([[0, 24], [22, 24]]);
  map.tunnel([[27, 19], [26, 10]]);
  map.tunnel([[28, 29], [28, 40]]);
  map.tunnel([[36, 24], [50, 24]]);
  map.tunnel([[56, 19], [54, 10]]);
  map.tunnel([[56, 29], [56, 39]]);
  map.tunnel([[52, 46], [44, 55]]);
  map.tunnel([[63, 24], [78, 24]]);
  map.tunnel([[84, 19], [84, 10]]);
  map.tunnel([[86, 29], [91, 39]]);
  map.tunnel([[88, 47], [76, 56]]);
  map.tunnel([[91, 24], [106, 24]]);
  map.tunnel([[112, 19], [112, 10]]);
  map.tunnel([[114, 29], [119, 39]]);
  map.tunnel([[116, 47], [106, 56]]);
  map.tunnel([[119, 24], [130, 24]]);
  map.carve(CAVE_ROCK);

  map.rectangle('to caves', 'exit', 0, 23, 2, 3, { to: 'caves', at: 'from_mine' });
  map.point('entrance', 'arrival', 5, 24);
  map.point('spawn', 'spawn', 5, 24);
  map.reserve(0, 22, 9, 5);
  for (const [name, x] of [['mine_door_1', 42], ['mine_door_2', 69], ['mine_door_3', 97], ['mine_door_4', 124]]) {
    map.area(x, 23, 2, 3, (i, j) => map.put('solid', i, j, TILE.mineDoor));
    map.reserve(x - 2, 23, 6, 3);
    map.rectangle(name, 'gate', x, 23, 2, 3);
  }
  [[24, 7], [31, 44], [52, 7], [59, 43], [39, 59], [82, 7], [95, 44], [69, 59], [110, 7], [123, 44], [99, 59]].forEach(([x, y], i) => {
    map.put('solid', x, y, TILE.coldLantern);
    map.reserve(x - 1, y - 1, 3, 3);
    map.point(`mine_lamp_${i + 1}`, 'beacon', x, y);
  });
  map.cache('mine_store', 29, 8);
  map.cache('mine_store_2', 45, 60);
  map.cache('mine_store_3', 105, 59);
  map.cache('mine_prize', 137, 24);
  map.pond(24, 43, 2.6, 1.6);
  map.pond(52, 41, 2.4, 1.6);
  map.pond(90, 42, 2, 1.4);
  map.pond(75, 59, 2.4, 1.4);
  map.pond(118, 42, 2, 1.4);
  for (const [x, y] of [[9, 21], [24, 20], [59, 20], [48, 57], [88, 20], [78, 56], [116, 20], [108, 56]]) map.lamp(x, y, TILE.crystal);
  map.point('lamp', 'lamp', 137, 24, { radius: 110 }); // the light that never went out

  map.enemies('skeleton', 3, 30, 25);
  map.enemies('skeleton', 1, 27, 9);
  map.enemies('slime_venom', 2, 28, 42);
  map.enemies('skeleton', 2, 56, 24);
  map.enemies('skeleton', 2, 55, 9);
  map.elite('slime_venom', 57, 41);
  map.enemies('slime_venom', 1, 60, 44);
  map.enemies('skeleton', 2, 42, 58);
  map.enemies('skeleton', 3, 84, 25);
  map.enemies('slime_venom', 2, 84, 8);
  map.elite('skeleton', 92, 44);
  map.enemies('slime_venom', 2, 71, 57);
  map.enemies('skeleton', 3, 112, 25);
  map.enemies('skeleton', 2, 113, 9);
  map.elite('slime_venom', 120, 44);
  map.enemies('slime_venom', 2, 122, 41);
  map.enemies('skeleton', 2, 101, 57);
  map.elite('skeleton', 134, 21);
  map.elite('skeleton', 134, 27);
  map.scatter([[0.03, 'detail', TILE.glowcap], [0.03, 'detail', TILE.bones], [0.08, 'detail', TILE.pebbles]]);
  map.keepTunnelsFree();
  map.scatter([[0.04, 'solid', TILE.iron]]);
  map.write('public/assets/maps/map_mine.json');
}
