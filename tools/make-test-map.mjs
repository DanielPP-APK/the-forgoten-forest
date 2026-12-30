// Writes the stage 1 test map in Tiled JSON format. An existing map is kept unless you
// pass --force, so edits made in Tiled are safe.
import { makeRandom, writeGenerated } from './art/canvas.mjs';
import { COLUMNS, ROWS, TILE, tileProperties } from './art/tile-index.mjs';

const WIDTH = 64;
const HEIGHT = 40;
const SPAWN = { x: 14, y: 21 };

// Spawn points. Easy ones near the start, wolves far to the east, and a pack that hunts at night.
const ENEMIES = [
  { enemy: 'slime', count: 1, x: 27, y: 23 },
  { enemy: 'slime', count: 2, x: 35, y: 29 },
  { enemy: 'slime', count: 1, x: 12, y: 33 },
  { enemy: 'boar', count: 1, x: 42, y: 9 },
  { enemy: 'boar', count: 1, x: 25, y: 34 },
  { enemy: 'wolf', count: 2, x: 56, y: 17 },
  { enemy: 'wolf', count: 1, x: 56, y: 33 },
  { enemy: 'wolf', count: 2, x: 27, y: 18, night: true }
];

const random = makeRandom(77);
const pick = (first, count) => first + Math.floor(random() * count);
const index = (x, y) => y * WIDTH + x;
const layers = Object.fromEntries(
  // Tiled numbers tiles from 1; 0 means empty.
  ['ground', 'detail', 'solid', 'above'].map((name) => [name, new Array(WIDTH * HEIGHT).fill(0)])
);
const put = (layer, x, y, tile) => (layers[layer][index(x, y)] = tile + 1);
const reserved = new Set();
const reserve = (x, y) => reserved.add(index(x, y));

function eachTile(visit) {
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) visit(x, y);
}

const pathY = (x) => Math.round(21 + Math.sin(x / 7) * 3);

eachTile((x, y) => {
  put('ground', x, y, pick(TILE.grass, 4));
  // The edge of the map is a visible wall of undergrowth.
  const edge = Math.min(x, y, WIDTH - 1 - x, HEIGHT - 1 - y);
  if (edge < 2 || (edge === 2 && random() < 0.5)) {
    put('solid', x, y, pick(TILE.thicket, 2));
    reserve(x, y);
  }
});

// A winding path
for (let x = 3; x < WIDTH - 3; x++) {
  for (let y = pathY(x) - 1; y <= pathY(x) + 1; y++) {
    if (y !== pathY(x) && random() < 0.25) continue;
    put('ground', x, y, pick(TILE.path, 2));
    reserve(x, y);
  }
}

// A pond
const inPond = (x, y) => Math.hypot((x - 44) / 7, (y - 31) / 3.6) < 1;
eachTile((x, y) => {
  if (Math.hypot((x - 44) / 9, (y - 31) / 5.6) < 1) reserve(x, y);
  if (inPond(x, y)) put('solid', x, y, inPond(x, y - 1) ? TILE.water : TILE.waterBank);
});

// A ruined cabin with a doorway in its south wall
const cabin = { left: 26, top: 7, right: 34, bottom: 13, door: 30 };
for (let y = cabin.top - 1; y <= cabin.bottom + 3; y++) {
  for (let x = cabin.left - 1; x <= cabin.right + 1; x++) reserve(x, y);
}
for (let y = cabin.top; y <= cabin.bottom; y++) {
  for (let x = cabin.left; x <= cabin.right; x++) {
    const side = x === cabin.left || x === cabin.right;
    const end = y === cabin.top || y === cabin.bottom;
    put('ground', x, y, TILE.planks);
    if ((!side && !end) || (y === cabin.bottom && x === cabin.door)) continue;
    // Walls that run up the screen show their top; walls that run across show their face.
    put('solid', x, y, side && y !== cabin.bottom ? TILE.wallTop : TILE.wall);
  }
}

for (let y = SPAWN.y - 2; y <= SPAWN.y + 2; y++) {
  for (let x = SPAWN.x - 2; x <= SPAWN.x + 2; x++) reserve(x, y);
}

// Trees: one solid trunk tile under a canopy that hides whoever walks behind it
for (let attempt = 0; attempt < 1500; attempt++) {
  const x = pick(3, WIDTH - 6);
  const y = pick(5, HEIGHT - 8);
  const area = [];
  for (let j = -2; j <= 0; j++) for (let i = -1; i <= 1; i++) area.push([x + i, y + j]);
  if (area.some(([i, j]) => reserved.has(index(i, j)))) continue;
  put('solid', x, y, TILE.trunk);
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 3; i++) put('above', x - 1 + i, y - 2 + j, TILE.canopy + i + j * COLUMNS);
  }
  area.forEach(([i, j]) => reserve(i, j));
  reserve(x, y + 1);
  if (random() < 0.4) attempt += 12; // leaves some open ground
}

eachTile((x, y) => {
  if (reserved.has(index(x, y))) return;
  const roll = random();
  if (roll < 0.04) put('solid', x, y, TILE.rock);
  else if (roll < 0.07) put('solid', x, y, TILE.bush);
  else if (roll < 0.16) put('detail', x, y, TILE.tuft);
  else if (roll < 0.19) put('detail', x, y, TILE.flower);
  else if (roll < 0.21) put('detail', x, y, TILE.mushroom);
  else if (roll < 0.24) put('detail', x, y, TILE.pebbles);
});

// Copper: a few rocks in the dangerous eastern half turn green
const rocks = [];
eachTile((x, y) => {
  if (x > 36 && layers.solid[index(x, y)] === TILE.rock + 1) rocks.push([x, y]);
});
for (let i = 0; i < 6; i++) put('solid', ...rocks[Math.floor(((i + 0.5) * rocks.length) / 6)], TILE.copper);

const tileLayers = Object.entries(layers).map(([name, data], i) => ({
  id: i + 1, name, type: 'tilelayer', visible: true, opacity: 1,
  x: 0, y: 0, width: WIDTH, height: HEIGHT, data
}));

const map = {
  type: 'map', version: '1.10', tiledversion: '1.10.2', compressionlevel: -1,
  orientation: 'orthogonal', renderorder: 'right-down', infinite: false,
  width: WIDTH, height: HEIGHT, tilewidth: 16, tileheight: 16,
  nextlayerid: 6, nextobjectid: 2 + ENEMIES.length,
  layers: [
    ...tileLayers,
    {
      id: 5, name: 'objects', type: 'objectgroup', draworder: 'topdown',
      visible: true, opacity: 1, x: 0, y: 0,
      objects: [{
        id: 1, name: 'spawn', type: 'spawn', point: true, visible: true, rotation: 0,
        x: SPAWN.x * 16 + 8, y: SPAWN.y * 16 + 8, width: 0, height: 0
      }, ...ENEMIES.map(({ enemy, count, night, x, y }, i) => ({
        id: i + 2, name: night ? `${enemy} (night)` : enemy, type: 'enemies', point: true, visible: true,
        rotation: 0, x: x * 16 + 8, y: y * 16 + 8, width: 0, height: 0,
        properties: [
          { name: 'count', type: 'int', value: count },
          { name: 'enemy', type: 'string', value: enemy },
          { name: 'night', type: 'bool', value: Boolean(night) }
        ]
      }))]
    }
  ],
  tilesets: [{
    firstgid: 1, name: 'tiles_forest', image: '../tiles/tiles_forest.png',
    imagewidth: COLUMNS * 16, imageheight: ROWS * 16, columns: COLUMNS, tilecount: COLUMNS * ROWS,
    tilewidth: 16, tileheight: 16, margin: 0, spacing: 0,
    tiles: tileProperties()
  }]
};

writeGenerated('public/assets/maps/map_test.json', JSON.stringify(map));
