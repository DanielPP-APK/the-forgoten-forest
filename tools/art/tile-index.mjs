// Where each tile sits in tiles_forest.png (16 columns by 8 rows of 16x16 tiles).
export const COLUMNS = 16;
export const ROWS = 8;

export const TILE = {
  grass: 0, // four variants: 0 to 3
  path: 4, // two variants: 4 and 5
  planks: 6,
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
  trunk: 32,
  canopy: 34 // three wide, two high: 34 to 36 and 50 to 52
};

export const SOLID = [8, 9, 24, 25, 26, 27, 28, 29, 32];
