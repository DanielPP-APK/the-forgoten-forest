import { TILE } from '../art/tile-index.mjs';
import { RUIN_WALL, UndergroundBuilder } from './underground.mjs';

// The Empty House: one room after another, and every door stays locked until the room is quiet.
export function buildHouse() {
  const map = new UndergroundBuilder(122, 68, 1303, TILE.ruinFloor);
  const rooms = [
    [20, 50, 14, 8], [17, 32, 20, 12], [6, 10, 22, 13], [36, 10, 20, 13], [64, 8, 20, 14], [63, 31, 22, 13], [94, 31, 22, 13], [94, 53, 22, 12], [70, 55, 12, 8],
    [45, 34, 10, 8], [88, 11, 7, 7] // two side rooms
  ];
  rooms.forEach((room) => map.room(...room));
  map.tunnel([[27, 66], [27, 57]]);
  map.tunnel([[27, 50], [27, 43]]);
  map.tunnel([[22, 32], [22, 22]]);
  map.tunnel([[27, 15], [36, 15]]);
  map.tunnel([[55, 15], [64, 15]]);
  map.tunnel([[74, 21], [74, 31]]);
  map.tunnel([[84, 37], [94, 37]]);
  map.tunnel([[105, 43], [105, 53]]);
  map.tunnel([[94, 59], [81, 59]]);
  map.tunnel([[36, 38], [45, 38]], 0);
  map.tunnel([[83, 14], [88, 14]], 0);
  map.carve(RUIN_WALL);
  for (const room of rooms) map.area(...room, (x, y) => map.put('ground', x, y, TILE.planks));

  map.rectangle('to highlands', 'exit', 26, 66, 3, 2, { to: 'wilderness', at: 'from_house' });
  map.point('entrance', 'arrival', 27, 57);
  map.point('spawn', 'spawn', 27, 57);
  map.reserve(25, 55, 5, 13);
  const doors = [['house_door_1', 21, 26, 3, 2], ['house_door_2', 31, 14, 2, 3], ['house_door_3', 59, 14, 2, 3], ['house_door_4', 73, 26, 3, 2], ['house_door_5', 88, 36, 2, 3], ['house_door_6', 104, 47, 3, 2], ['house_door_7', 87, 58, 2, 3]];
  for (const [name, x, y, width, height] of doors) {
    map.area(x, y, width, height, (i, j) => map.put('solid', i, j, TILE.boltedDoor));
    map.reserve(x - 1, y - 1, width + 2, height + 2);
    map.rectangle(name, 'gate', x, y, width, height);
  }
  map.reserve(25, 41, 5, 11);
  map.cache('house_store', 51, 37);
  map.cache('house_store_2', 92, 14);
  map.cache('house_prize', 74, 59);
  const lanterns = [
    [21, 51], [32, 51], [18, 33], [35, 33], [18, 42], [35, 42], [7, 11], [26, 11], [7, 21], [26, 21], [37, 11], [54, 11], [37, 21], [54, 21],
    [65, 9], [82, 9], [65, 20], [82, 20], [64, 32], [83, 32], [64, 42], [83, 42], [71, 56], [80, 56], [95, 32], [114, 32], [95, 42], [114, 42], [95, 54], [114, 54], [95, 63], [114, 63], [53, 35], [93, 12]
  ];
  for (const [x, y] of lanterns) map.lamp(x, y, TILE.lantern, 66);

  map.guards('a', 'skeleton', 2, 23, 36);
  map.guards('a', 'skeleton', 2, 32, 36);
  map.guards('a', 'slime_venom', 1, 27, 41);
  map.guards('b', 'skeleton', 3, 12, 14);
  map.guards('b', 'skeleton', 1, 14, 19, true);
  map.guards('c', 'slime_venom', 2, 42, 18);
  map.guards('c', 'skeleton', 2, 49, 14);
  map.guards('d', 'slime_venom', 1, 72, 12, true);
  map.guards('d', 'skeleton', 3, 78, 16);
  map.guards('e', 'skeleton', 1, 69, 39, true);
  map.guards('e', 'slime_venom', 1, 79, 39, true);
  map.guards('e', 'skeleton', 2, 74, 41);
  map.guards('f', 'skeleton', 3, 100, 35);
  map.guards('f', 'slime_venom', 3, 109, 40);
  map.guards('g', 'skeleton', 1, 100, 57, true);
  map.guards('g', 'skeleton', 1, 110, 57, true);
  map.guards('g', 'skeleton', 2, 105, 62);
  map.scatter([[0.04, 'detail', TILE.bones], [0.04, 'detail', TILE.pebbles]]);
  map.write('public/assets/maps/map_house.json');
}
