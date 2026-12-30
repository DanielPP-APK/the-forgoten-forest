import { TILE } from '../art/tile-index.mjs';

/** A clearing with tents, stakes, a chest and its goblins. Entered from the south. */
export function goblinCamp(map, cx, cy, cacheName) {
  map.clearing(cx, cy, 9, TILE.path);
  for (const [x, y] of [[cx - 5, cy - 3], [cx + 4, cy - 3], [cx - 6, cy + 2]]) {
    map.area(0, 0, 2, 2, (i, j) => map.put('solid', x + i, y + j, TILE.tent + i + j * 16));
  }
  for (let angle = 0; angle < Math.PI * 2; angle += 0.16) {
    const south = Math.abs(angle - Math.PI / 2) < 0.45;
    if (!south) map.put('solid', Math.round(cx + Math.cos(angle) * 8), Math.round(cy + Math.sin(angle) * 8), TILE.stakes);
  }
  map.cache(cacheName, cx, cy - 5);
  map.enemies('goblin', 2, cx - 2, cy);
  map.enemies('goblin', 1, cx + 3, cy + 1);
  map.enemies('goblin', 1, cx + 1, cy - 3);
}
