import { TILE } from '../art/tile-index.mjs';
import { RUIN_WALL, UndergroundBuilder } from './underground.mjs';

// The Nameless Hall: scratched-out names on the floor, and a ring of lanterns and pillars.
export function buildNameless() {
  const map = new UndergroundBuilder(42, 52, 1031, TILE.ruinFloor);
  const [cx, cy] = [20, 34];
  map.all((x, y) => {
    if (Math.hypot(x - cx, y - cy) < 13.5) map.dig(x, y);
  });
  map.room(15, 8, 11, 7); // a small hall to get ready in
  map.tunnel([[20, 0], [20, 24]]);
  map.carve(RUIN_WALL);

  map.rectangle('to ruins', 'exit', 19, 0, 3, 2, { to: 'ruins', at: 'from_nameless' });
  map.point('from_ruins', 'arrival', 20, 5);
  map.point('spawn', 'spawn', 20, 5);
  map.reserve(18, 0, 5, 26);
  map.boss('unremembered', cx, cy, 10);
  map.lamp(16, 9, TILE.lantern, 60);
  map.lamp(24, 9, TILE.lantern, 60);
  map.point('lamp', 'lamp', 20, 19, { radius: 40 });

  // Outside the arena, so nobody gets stuck in a fight.
  map.point('lamp', 'lamp', cx, cy, { radius: 135 });
  for (let i = 0; i < 16; i++) {
    const angle = ((i + 0.5) / 16) * Math.PI * 2 - Math.PI / 2;
    const x = Math.round(cx + Math.cos(angle) * 12);
    const y = Math.round(cy + Math.sin(angle) * 12);
    if (i % 2) {
      map.put('solid', x, y, TILE.pillar);
      map.reserve(x, y);
    } else map.lamp(x, y, TILE.lantern, 88);
  }
  map.scatter([[0.16, 'detail', TILE.nameSlab], [0.03, 'detail', TILE.pebbles]]);
  map.write('public/assets/maps/map_nameless.json');
}
