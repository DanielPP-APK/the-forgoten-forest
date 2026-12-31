import { TILE } from '../art/tile-index.mjs';
import { RUIN_WALL, UndergroundBuilder } from './underground.mjs';

// The Deep Forge: a round hall with fires along the wall. The Hollow Smith works in the middle.
export function buildForge() {
  const map = new UndergroundBuilder(40, 50, 919, TILE.ruinFloor);
  const [cx, cy] = [20, 32];
  map.all((x, y) => {
    if (Math.hypot(x - cx, y - cy) < 12.5) map.dig(x, y);
  });
  map.tunnel([[20, 0], [20, 22]]);
  map.carve(RUIN_WALL);

  map.rectangle('to caves', 'exit', 19, 0, 3, 2, { to: 'caves', at: 'from_forge' });
  map.point('from_caves', 'arrival', 20, 5);
  map.point('spawn', 'spawn', 20, 5);
  map.reserve(18, 0, 5, 24);
  map.boss('smith', cx, cy, 10);

  map.point('lamp', 'lamp', cx, cy, { radius: 130 }); // glowing coals under the grate, until he puts them out

  // Everything solid stands outside the arena, so nobody gets stuck in a fight.
  for (let i = 0; i < 12; i++) {
    const angle = ((i + 0.5) / 12) * Math.PI * 2 - Math.PI / 2;
    const x = Math.round(cx + Math.cos(angle) * 11.4);
    const y = Math.round(cy + Math.sin(angle) * 11.4);
    if (i % 3 === 1) map.put('solid', x, y, TILE.anvil);
    else map.lamp(x, y, TILE.forgeFire, 92);
  }
  for (const y of [9, 16]) for (const x of [19, 21]) map.point('lamp', 'lamp', x, y, { radius: 34 });
  map.scatter([[0.03, 'detail', TILE.bones], [0.06, 'detail', TILE.pebbles]]);
  map.write('public/assets/maps/map_forge.json');
}
