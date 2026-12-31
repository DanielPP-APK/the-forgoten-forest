import { TILE } from '../art/tile-index.mjs';
import { CAVE_ROCK, UndergroundBuilder } from './underground.mjs';

// The Drowned Mine: almost no light, and doors that open when the lamps around them burn.
export function buildMine() {
  const map = new UndergroundBuilder(70, 46, 1202, TILE.caveFloor);
  map.cavern(9, 22, 5, 4);
  map.cavern(22, 22, 8, 5.5);
  map.cavern(20, 8, 6, 4.5);
  map.cavern(22, 38, 7, 5);
  map.cavern(43, 22, 6, 5.5);
  map.cavern(44, 8, 6, 4.5);
  map.cavern(44, 38, 7, 5);
  map.cavern(61, 22, 5, 6);
  map.tunnel([[0, 22], [16, 22]]);
  map.tunnel([[21, 18], [20, 10]]);
  map.tunnel([[22, 26], [22, 35]]);
  map.tunnel([[28, 22], [39, 22]]);
  map.tunnel([[43, 18], [44, 10]]);
  map.tunnel([[43, 26], [44, 35]]);
  map.tunnel([[47, 22], [58, 22]]);
  map.carve(CAVE_ROCK);

  map.rectangle('to caves', 'exit', 0, 21, 2, 3, { to: 'caves', at: 'from_mine' });
  map.point('entrance', 'arrival', 5, 22);
  map.point('spawn', 'spawn', 5, 22);
  map.reserve(0, 20, 9, 5);
  for (const [name, x] of [['mine_door_1', 33], ['mine_door_2', 52]]) {
    map.area(x, 21, 2, 3, (i, j) => map.put('solid', i, j, TILE.mineDoor));
    map.reserve(x - 2, 21, 6, 3);
    map.rectangle(name, 'gate', x, 21, 2, 3);
  }
  [[19, 7], [24, 39], [46, 7], [42, 39]].forEach(([x, y], i) => {
    map.put('solid', x, y, TILE.coldLantern);
    map.reserve(x - 1, y - 1, 3, 3);
    map.point(`mine_lamp_${i + 1}`, 'beacon', x, y);
  });
  map.cache('mine_store', 23, 8);
  map.cache('mine_prize', 63, 22);
  map.pond(18, 38, 2.6, 1.6);
  map.pond(48, 37, 2.6, 1.6);
  for (const [x, y] of [[8, 19], [18, 19], [46, 19]]) map.lamp(x, y, TILE.crystal);
  map.point('lamp', 'lamp', 63, 22, { radius: 110 }); // the light that never went out

  map.enemies('skeleton', 1, 24, 23);
  map.enemies('skeleton', 1, 21, 9);
  map.enemies('slime_venom', 2, 22, 37);
  map.enemies('skeleton', 2, 43, 22);
  map.enemies('skeleton', 1, 43, 9);
  map.elite('slime_venom', 44, 37);
  map.enemies('skeleton', 1, 60, 20);
  map.elite('skeleton', 61, 24);
  map.scatter([[0.03, 'solid', TILE.iron], [0.03, 'detail', TILE.glowcap], [0.03, 'detail', TILE.bones], [0.08, 'detail', TILE.pebbles]]);
  map.write('public/assets/maps/map_mine.json');
}
