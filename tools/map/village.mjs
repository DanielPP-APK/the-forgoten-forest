import { TILE } from '../art/tile-index.mjs';
import { MapBuilder } from './builder.mjs';

function house(map, x, y) {
  map.reserve(x - 1, y - 1, 9, 8);
  map.area(x, y, 7, 3, (i, j) => map.put('solid', i, j, TILE.roof));
  for (let i = 0; i < 7; i++) {
    map.put('solid', x + i, y + 3, i === 3 ? TILE.houseDoor : i % 4 === 1 ? TILE.houseWindow : TILE.houseWall);
  }
  map.area(x + 2, y + 4, 3, 2, (i, j) => map.put('ground', i, j, TILE.path));
}

function field(map, x, y, width, height) {
  map.reserve(x, y, width, height);
  map.area(x, y, width, height, (i, j) => {
    const edge = i === x || j === y || i === x + width - 1 || j === y + height - 1;
    const opening = j === y + height - 1 && Math.abs(i - x - Math.floor(width / 2)) <= 1;
    if (edge && !opening) map.put('solid', i, j, TILE.fence);
    if (edge) return;
    map.put('ground', i, j, TILE.path);
    if (j % 2 === 0) map.put('detail', i, j, map.random() < 0.6 ? TILE.tuft : TILE.flower);
  });
}

// A safe place, where people live.
export function buildVillage() {
  const map = new MapBuilder(64, 52, 233);
  map.base(TILE.grass, TILE.thicket);
  map.path([[0, 28], [32, 28]]);
  map.path([[32, 28], [52, 30]]);
  map.path([[32, 28], [32, 0]]);
  map.clearing(32, 28, 6, TILE.path);

  // The north wall, with the locked gate to the wilderness
  for (let x = 2; x < 62; x++) {
    map.put('solid', x, 8, TILE.wall);
    map.put('solid', x, 7, TILE.wallTop);
  }
  map.reserve(0, 6, 64, 5);
  map.area(31, 7, 3, 2, (x, y) => {
    map.put('ground', x, y, TILE.path);
    map.put('solid', x, y, TILE.gate);
  });
  map.rectangle('village_gate', 'gate', 31, 7, 3, 2);
  map.rectangle('to wilderness', 'exit', 29, 0, 7, 2, { to: 'wilderness', at: 'from_village' });
  map.point('from_wilderness', 'arrival', 32, 4);
  map.rectangle('to forest', 'exit', 0, 26, 2, 5, { to: 'forest', at: 'from_village' });
  map.point('from_forest', 'arrival', 5, 28);
  map.point('spawn', 'spawn', 28, 30);

  map.put('solid', 32, 27, TILE.well);
  house(map, 16, 17);
  house(map, 40, 17);
  house(map, 14, 34);
  house(map, 43, 35);
  house(map, 28, 37);
  field(map, 50, 15, 10, 9);
  field(map, 5, 14, 9, 8);
  map.pond(55, 42, 4, 2.6);

  map.trees(700, TILE.canopy, () => 0.4);
  map.scatter([
    [0.01, 'solid', TILE.bush], [0.08, 'detail', TILE.tuft], [0.06, 'detail', TILE.flower], [0.01, 'detail', TILE.pebbles]
  ]);
  map.npc('maren', 35, 27);
  map.npc('hale', 41, 22);
  map.npc('pell', 28, 26);
  map.npc('odile', 19, 39);
  map.npc('bram', 44, 40);
  map.digSpot('garden_1', 52, 47);
  map.write('public/assets/maps/map_village.json');
}
