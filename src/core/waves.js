import { addSheet } from './extraTiles.js';

const WAVES = 143; // numbered on from the frost edges
const FRAMES = 4;
const KINDS = [8, 9]; // open water, and water under a bank

/** Where on the sheet each tile finds its picture in one frame. Every tile is a little ahead of or behind the next. */
export function waveOrder(frame) {
  return Array.from({ length: KINDS.length * FRAMES }, (_, i) => {
    const kind = Math.floor(i / FRAMES);
    return kind * FRAMES + ((i % FRAMES) + frame) % FRAMES;
  });
}

/** Moving water, drawn over the still water of the map. Returns null if the zone has none. */
export function createWaves(map, tileset, solid) {
  const first = tileset.firstgid;
  const water = solid.filterTiles((tile) => KINDS.includes(tile.index - first));
  if (water.length === 0) return null;
  const sheet = addSheet(map, tileset, 'waves', WAVES);
  const layer = map.createBlankLayer('waves', sheet);
  for (const { index, x, y } of water) {
    const start = (x * 3 + y * 5 + ((x * y) % 3)) % FRAMES;
    layer.putTileAt(first + WAVES + KINDS.indexOf(index - first) * FRAMES + start, x, y);
  }
  const places = [...sheet.texCoordinates];
  const frames = Array.from({ length: FRAMES }, (_, frame) => waveOrder(frame).map((i) => places[i]));
  /** One switch moves all water at once. */
  const show = (frame) => (sheet.texCoordinates = frames[frame % FRAMES]);
  return { layer, show };
}
