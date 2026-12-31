import { TILE } from '../art/tile-index.mjs';
import { UndergroundBuilder } from './underground.mjs';

// The Sunken Grove: a round clearing in a hedge that nobody planted. The Briar Matron waits in it.
export function buildGrove() {
  const map = new UndergroundBuilder(50, 38, 811, TILE.grass);
  const [cx, cy] = [19, 18];
  map.all((x, y) => {
    if (Math.hypot(x - cx, y - cy) < 11.5) map.dig(x, y);
  });
  map.tunnel([[28, 18], [49, 18]]);
  map.carve({ top: TILE.thicket, topKinds: 2, face: TILE.thicket });

  map.rectangle('to highlands', 'exit', 49, 17, 1, 3, { to: 'wilderness', at: 'from_grove' });
  map.point('from_wilderness', 'arrival', 45, 18);
  map.point('spawn', 'spawn', 45, 18);
  map.area(30, 17, 20, 3, (x, y) => map.put('ground', x, y, TILE.path + ((x + y) % 2)));
  map.boss('matron', cx, cy, 10);

  // Flowers that shine at night, all the way around
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 + 0.3;
    const x = Math.round(cx + Math.cos(angle) * 10);
    const y = Math.round(cy + Math.sin(angle) * 10);
    map.put('detail', x, y, TILE.glowflower);
    map.reserve(x, y);
    map.point('lamp', 'lamp', x, y, { radius: 62 });
  }
  for (const x of [34, 41]) map.point('lamp', 'lamp', x, 18, { radius: 50 });
  map.scatter([[0.09, 'detail', TILE.roots], [0.05, 'detail', TILE.flower], [0.04, 'detail', TILE.pebbles]]);
  map.write('public/assets/maps/map_grove.json');
}
