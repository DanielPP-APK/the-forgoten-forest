import { TILE } from '../art/tile-index.mjs';
import { RUIN_WALL, UndergroundBuilder } from './underground.mjs';

// The Empty House: one room after another, and every door stays locked until the room is quiet.
export function buildHouse() {
  const map = new UndergroundBuilder(56, 42, 1303, TILE.ruinFloor);
  const rooms = [[14, 29, 14, 8], [12, 15, 18, 10], [8, 3, 20, 9], [34, 3, 16, 12], [36, 21, 12, 9]];
  rooms.forEach((room) => map.room(...room));
  map.tunnel([[20, 40], [20, 36]]);
  map.tunnel([[20, 28], [20, 25]]);
  map.tunnel([[20, 15], [20, 11]]);
  map.tunnel([[27, 7], [34, 7]]);
  map.tunnel([[42, 14], [42, 21]]);
  map.carve(RUIN_WALL);
  for (const room of rooms) map.area(...room, (x, y) => map.put('ground', x, y, TILE.planks));

  map.rectangle('to highlands', 'exit', 19, 40, 3, 2, { to: 'wilderness', at: 'from_house' });
  map.point('entrance', 'arrival', 20, 35);
  map.point('spawn', 'spawn', 20, 35);
  map.reserve(18, 33, 5, 9);
  for (const [name, x, y, width, height] of [['house_door_1', 19, 12, 3, 2], ['house_door_2', 30, 6, 2, 3], ['house_door_3', 41, 17, 3, 2]]) {
    map.area(x, y, width, height, (i, j) => map.put('solid', i, j, TILE.boltedDoor));
    map.reserve(x - 1, y - 1, width + 2, height + 2);
    map.rectangle(name, 'gate', x, y, width, height);
  }
  map.reserve(18, 23, 5, 7);
  map.cache('house_store', 10, 5);
  map.cache('house_prize', 42, 26);
  for (const [x, y] of [[15, 30], [26, 30], [13, 16], [28, 16], [13, 23], [28, 23], [9, 10], [26, 4], [35, 4], [48, 4], [35, 13], [48, 13], [37, 22], [46, 22]]) map.lamp(x, y, TILE.lantern, 66);

  map.guards('a', 'skeleton', 2, 17, 19);
  map.guards('a', 'skeleton', 1, 25, 20);
  map.guards('b', 'skeleton', 1, 13, 7);
  map.guards('b', 'skeleton', 1, 22, 9);
  map.guards('b', 'skeleton', 1, 18, 5, true);
  map.guards('c', 'slime_venom', 1, 39, 10, true);
  map.guards('c', 'skeleton', 1, 45, 7, true);
  map.guards('c', 'skeleton', 1, 43, 11);
  map.scatter([[0.04, 'detail', TILE.bones], [0.04, 'detail', TILE.pebbles]]);
  map.write('public/assets/maps/map_house.json');
}
