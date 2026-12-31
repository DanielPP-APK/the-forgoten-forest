import { TILE } from '../art/tile-index.mjs';
import { CAVE_ROCK, UndergroundBuilder } from './underground.mjs';

// The Hollow Deep: always dark. Three shards open the way to the ruins in the east.
export function buildCaves() {
  const map = new UndergroundBuilder(84, 62, 707, TILE.caveFloor);
  map.cavern(10, 30, 7, 5);
  map.cavern(27, 20, 9, 6);
  map.cavern(24, 46, 10, 7);
  map.cavern(45, 32, 9, 7);
  map.cavern(48, 11, 11, 6);
  map.cavern(70, 14, 8, 7);
  map.cavern(65, 48, 11, 8);
  map.tunnel([[0, 30], [10, 30]]);
  map.tunnel([[12, 28], [20, 22]]);
  map.tunnel([[12, 33], [18, 42]]);
  map.tunnel([[34, 23], [40, 29]]);
  map.tunnel([[33, 44], [40, 36]]);
  map.tunnel([[32, 16], [40, 12]]);
  map.tunnel([[47, 16], [46, 26]]);
  map.tunnel([[58, 11], [64, 13]]);
  map.tunnel([[50, 37], [57, 44]]);
  map.tunnel([[70, 20], [68, 41]]);
  map.tunnel([[52, 32], [83, 32]]);
  map.room(64, 35, 9, 7); // the hall in front of the forge joins the big cave
  map.carve(CAVE_ROCK);

  map.rectangle('to highlands', 'exit', 0, 29, 2, 3, { to: 'wilderness', at: 'from_caves' });
  map.point('from_wilderness', 'arrival', 5, 30);
  map.point('spawn', 'spawn', 5, 30);
  map.reserve(0, 28, 10, 5);

  map.area(76, 31, 2, 3, (x, y) => map.put('solid', x, y, TILE.runeDoor));
  map.reserve(72, 31, 12, 3);
  map.rectangle('rune_door', 'gate', 76, 31, 2, 3);
  map.rectangle('to ruins', 'exit', 82, 31, 2, 3, { to: 'ruins', at: 'from_caves' });
  map.point('from_ruins', 'arrival', 79, 32);

  // Where the Hollow Smith works.
  const door = 55;
  map.area(63, door, 4, 3, (x, y) => map.put('solid', x, y, y === door ? TILE.forgeDoor : TILE.caveTop));
  map.rectangle('forge_door', 'gate', 63, door, 4, 2);
  map.reserve(61, door - 3, 8, 6);

  map.cache('shard_pool', 19, 49);
  map.cache('shard_vein', 53, 8);
  map.cache('shard_watch', 73, 10);
  map.pond(27, 48, 4, 2.4);

  for (const [x, y] of [[12, 26], [24, 16], [32, 21], [17, 44], [31, 42], [41, 29], [50, 35], [42, 9], [55, 13], [66, 12], [60, 44], [72, 50], [62, 53], [68, 53], [68, 30], [74, 30]]) {
    map.lamp(x, y, TILE.crystal);
  }

  map.enemies('slime_venom', 2, 27, 21);
  map.enemies('slime_venom', 2, 22, 44);
  map.enemies('slime_venom', 1, 30, 50);
  map.enemies('skeleton', 1, 44, 30);
  map.enemies('skeleton', 1, 48, 35);
  map.enemies('skeleton', 2, 46, 11);
  map.enemies('skeleton', 1, 69, 26);
  map.enemies('skeleton', 2, 66, 47);
  map.elite('skeleton', 71, 13);

  map.scatter([
    [0.035, 'solid', TILE.rock], [0.022, 'solid', TILE.iron], [0.012, 'solid', TILE.copper],
    [0.03, 'detail', TILE.glowcap], [0.02, 'detail', TILE.bones], [0.07, 'detail', TILE.pebbles]
  ]);
  // The way in, behind the door. No random numbers here, so the rest of the map stays the same.
  map.area(63, door, 4, 3, (x, y) => {
    map.put('ground', x, y, TILE.ruinFloor + ((x + y) % 4));
    if (y === door + 2) map.put('solid', x, y, null);
  });
  map.rectangle('to forge', 'exit', 63, door + 2, 4, 1, { to: 'forge', at: 'from_caves' });
  map.point('from_forge', 'arrival', 64, 54);
  map.digSpot('mine_2', 15, 48);
  map.wayUp('from_mine', 14, 46);
  map.write('public/assets/maps/map_caves.json');
}
