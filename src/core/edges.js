import { addSheet } from './extraTiles.js';

/**
 * Grass growing over the edge of paths and ponds. Which sides have grass (1 up, 2 right, 4 down, 8 left)
 * picks one of 15 tiles, which sit in slots of the tile sheet that no map uses.
 */
export const EDGE_TILES = [null, 10, 11, 12, 13, 14, 15, 114, 115, 116, 117, 118, 119, 120, 121, 122];
/** Frozen ground has its own sheet of 15 edges, numbered on from the 128 tiles of the main sheet. */
export const FROST_EDGES = 128;
const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const isGrass = (index) => index >= 0 && index <= 3;
const isFrost = (index) => index >= 20 && index <= 23;
const isPath = (index) => index === 4 || index === 5;
const isWater = (index) => index === 8 || index === 9;

/** The edge tile for one place, or null. `ground` and `solid` give the tile at a place, -1 if there is none. */
export function edgeAt(ground, solid, x, y) {
  const water = isWater(solid(x, y));
  if (!water && !(isPath(ground(x, y)) && solid(x, y) < 0)) return null;
  const sides = (grows) => SIDES.reduce((sum, [dx, dy], i) => {
    const grown = grows(ground(x + dx, y + dy)) && !isWater(solid(x + dx, y + dy));
    return sum + (grown ? 1 << i : 0);
  }, 0);
  const frost = sides(isFrost);
  return frost ? FROST_EDGES + frost - 1 : EDGE_TILES[sides(isGrass)];
}

/** A layer of its own that is only seen: nothing collides with it and nothing is saved. */
export function createEdges(map, tileset, layers) {
  const first = tileset.firstgid;
  const reader = (layer) => (x, y) => (layer.getTileAt(x, y)?.index ?? first - 1) - first;
  const [ground, solid] = [reader(layers.ground), reader(layers.solid)];
  const frost = addSheet(map, tileset, 'frost_edges', FROST_EDGES);
  const edges = map.createBlankLayer('edges', [tileset, frost]);
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const tile = edgeAt(ground, solid, x, y);
      if (tile !== null) edges.putTileAt(tile + first, x, y);
    }
  }
  return edges;
}
