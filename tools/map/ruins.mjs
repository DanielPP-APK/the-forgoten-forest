import { TILE } from '../art/tile-index.mjs';
import { RUIN_WALL, UndergroundBuilder } from './underground.mjs';

// The Sunken Halls: straight walls, many skeletons, and the best chests so far.
export function buildRuins() {
  const map = new UndergroundBuilder(76, 58, 808, TILE.ruinFloor);
  map.room(5, 22, 15, 13); // entrance hall
  map.room(28, 18, 19, 21); // plaza
  map.room(29, 4, 17, 9); // library
  map.room(29, 45, 17, 9); // crypt
  map.room(54, 17, 17, 23); // hall of names
  map.room(8, 5, 11, 10); // guard room
  map.room(8, 43, 11, 9); // store room
  map.tunnel([[0, 28], [6, 28]]);
  map.tunnel([[19, 28], [29, 28]]);
  map.tunnel([[37, 11], [37, 20]]);
  map.tunnel([[37, 37], [37, 46]]);
  map.tunnel([[46, 28], [55, 28]]);
  map.tunnel([[13, 14], [13, 23]]);
  map.tunnel([[13, 34], [13, 44]]);
  map.tunnel([[18, 9], [30, 9]]);
  map.tunnel([[18, 48], [30, 48]]);
  map.carve(RUIN_WALL);

  map.rectangle('to caves', 'exit', 0, 27, 2, 3, { to: 'caves', at: 'from_ruins' });
  map.point('from_caves', 'arrival', 7, 28);
  map.point('spawn', 'spawn', 7, 28);
  map.reserve(0, 26, 12, 5);

  const pillars = [[32, 22], [42, 22], [32, 34], [42, 34], [37, 28], [58, 21], [66, 21], [58, 35], [66, 35], [9, 24], [15, 24], [9, 32], [15, 32]];
  for (const [x, y] of pillars) {
    map.put('solid', x, y, TILE.pillar);
    map.reserve(x - 1, y - 1, 3, 3);
  }
  const lanterns = [[6, 23], [18, 33], [29, 19], [45, 19], [29, 37], [45, 37], [30, 5], [44, 5], [30, 52], [44, 52], [55, 18], [69, 18], [55, 38], [69, 38], [9, 6], [9, 50]];
  for (const [x, y] of lanterns) map.lamp(x, y, TILE.lantern, 72);

  map.cache('ruin_guard', 13, 7);
  map.cache('ruin_library', 37, 6);
  map.cache('ruin_crypt', 37, 51);
  map.cache('ruin_store', 16, 50);
  map.cache('ruin_names', 68, 28);

  map.enemies('skeleton', 1, 15, 28);
  map.enemies('skeleton', 1, 13, 11);
  map.enemies('slime_venom', 2, 13, 46);
  map.enemies('skeleton', 2, 34, 25);
  map.enemies('skeleton', 1, 41, 31);
  map.enemies('skeleton', 2, 37, 9);
  map.enemies('skeleton', 1, 33, 48);
  map.elite('slime_venom', 40, 48);
  map.enemies('skeleton', 2, 59, 28);
  map.elite('skeleton', 65, 28);

  map.scatter([
    [0.012, 'solid', TILE.rock], [0.01, 'solid', TILE.iron], [0.012, 'detail', TILE.glowcap],
    [0.04, 'detail', TILE.bones], [0.05, 'detail', TILE.pebbles]
  ]);
  // The way down to the last boss, in the south wall of the hall of names. Added in stage 8, without
  // random numbers, so that everything above stays where it is.
  map.clear(60, 36, 6, 4);
  map.area(61, 40, 4, 3, (x, y) => {
    map.put('ground', x, y, TILE.ruinFloor + ((x + y) % 4));
    map.put('solid', x, y, y === 40 ? TILE.facelessDoor : y === 41 ? TILE.caveTop : null);
  });
  map.rectangle('nameless_door', 'gate', 61, 40, 4, 2);
  map.rectangle('to nameless', 'exit', 61, 42, 4, 1, { to: 'nameless', at: 'from_ruins' });
  map.point('from_nameless', 'arrival', 62, 37);
  map.digSpot('house_1', 29, 9);
  map.write('public/assets/maps/map_ruins.json');
}
