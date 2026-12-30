// Where each tile sits in tiles_forest.png (16 columns by 8 rows of 16x16 tiles).
export const COLUMNS = 16;
export const ROWS = 8;

export const TILE = {
  grass: 0, // four variants: 0 to 3
  path: 4, // two variants: 4 and 5
  planks: 6,
  blocked: 7, // stays empty: the game puts it under things the player builds
  water: 8,
  waterBank: 9,
  tuft: 16,
  flower: 17,
  mushroom: 18,
  pebbles: 19,
  rock: 24,
  thicket: 25, // two variants: 25 and 26
  stump: 27,
  wall: 28,
  wallTop: 29,
  copper: 30,
  trunk: 32,
  bush: 40,
  bushEmpty: 41,
  canopy: 34 // three wide, two high: 34 to 36 and 50 to 52
};

const SOLID = [7, 8, 9, 24, 25, 26, 27, 28, 29, 30, 32, 40, 41];
const CANOPY = [34, 35, 36, 50, 51, 52];

/** Tiles the player can gather from. The value names an entry in src/data/nodes.json. */
const NODES = { 8: 'water', 9: 'water', 16: 'tuft', 18: 'mushroom', 24: 'rock', 30: 'copper', 32: 'tree', 40: 'bush' };

/** Tile properties in Tiled's format. */
export function tileProperties() {
  const tiles = new Map();
  const add = (id, name, type, value) => {
    if (!tiles.has(id)) tiles.set(id, []);
    tiles.get(id).push({ name, type, value });
  };
  for (const [name, id] of Object.entries(TILE)) add(id, 'name', 'string', name);
  for (const id of SOLID) add(id, 'solid', 'bool', true);
  for (const id of CANOPY) add(id, 'canopy', 'bool', true);
  for (const [id, node] of Object.entries(NODES)) add(Number(id), 'node', 'string', node);
  return [...tiles].sort(([a], [b]) => a - b).map(([id, properties]) => ({ id, properties }));
}
