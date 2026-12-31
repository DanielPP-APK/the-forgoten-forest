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
  frost: 20, // four variants: 20 to 23
  rock: 24,
  thicket: 25, // two variants: 25 and 26
  stump: 27,
  wall: 28,
  wallTop: 29,
  copper: 30,
  well: 31,
  trunk: 32,
  bush: 40,
  bushEmpty: 41,
  houseWall: 42,
  houseWindow: 43,
  houseDoor: 44,
  roof: 45,
  fence: 46,
  gate: 47,
  bridgeBroken: 56,
  tent: 57, // two wide, two high: 57, 58, 73 and 74
  cliff: 59, // two variants: 59 and 60
  stakes: 61,
  pine: 37, // three wide, two high: 37 to 39 and 53 to 55
  caveFloor: 80, // four variants: 80 to 83
  caveTop: 84, // rock seen from above, two variants: 84 and 85
  caveFace: 86, // the side of the rock, above open floor
  rockfall: 87,
  ruinFloor: 88, // four variants: 88 to 91
  runeDoor: 92,
  forgeDoor: 93,
  crystal: 94,
  pillar: 95,
  iron: 96,
  glowcap: 97,
  bones: 98,
  lantern: 99,
  briar: 100,
  forgeFire: 101,
  forgeCold: 102, // a forge fire while the Hollow Smith keeps it out
  anvil: 103,
  roots: 104,
  glowflower: 105,
  facelessDoor: 106,
  nameSlab: 107,
  hatch: 108, // the way down to a hidden dungeon
  dugHole: 109,
  vent: 110,
  coldLantern: 111,
  mineDoor: 112,
  boltedDoor: 113,
  canopy: 34 // three wide, two high: 34 to 36 and 50 to 52
};

const SOLID = [7, 8, 9, 24, 25, 26, 27, 28, 29, 30, 31, 32, 40, 41, 42, 43, 44, 45, 46, 47, 56, 57, 58, 59, 60, 61, 73, 74, 84, 85, 86, 87, 92, 93, 94, 95, 96, 99, 100, 101, 102, 103, 106, 111, 112, 113];
const CANOPY = [34, 35, 36, 37, 38, 39, 50, 51, 52, 53, 54, 55];

/** Tiles that enemies can't see through. */
const OPAQUE = [28, 29, 84, 85, 86, 87, 92, 93, 100, 106, 112, 113];

/** Tiles the player can gather from. The value names an entry in src/data/nodes.json. */
const NODES = { 8: 'water', 9: 'water', 16: 'tuft', 18: 'mushroom', 24: 'rock', 30: 'copper', 31: 'well', 32: 'tree', 40: 'bush', 96: 'iron', 97: 'glowcap' };

/** Tile properties in Tiled's format. */
export function tileProperties() {
  const tiles = new Map();
  const add = (id, name, type, value) => {
    if (!tiles.has(id)) tiles.set(id, []);
    tiles.get(id).push({ name, type, value });
  };
  for (const [name, id] of Object.entries(TILE)) add(id, 'name', 'string', name);
  for (const id of SOLID) add(id, 'solid', 'bool', true);
  for (const id of OPAQUE) add(id, 'opaque', 'bool', true);
  for (const id of CANOPY) add(id, 'canopy', 'bool', true);
  for (const [id, node] of Object.entries(NODES)) add(Number(id), 'node', 'string', node);
  return [...tiles].sort(([a], [b]) => a - b).map(([id, properties]) => ({ id, properties }));
}
