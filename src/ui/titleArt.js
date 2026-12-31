import Phaser from 'phaser';
import { color } from './theme.js';

// Rows of trees from far to near: color, space between trunks, thinnest and widest trunk, height of the leaves
const ROWS = [
  ['forest', 30, 3, 6, 0.2],
  ['forest_dark', 44, 7, 12, 0.15],
  ['forest_black', 76, 13, 22, 0.1],
  ['black', 150, 24, 38, 0.05]
];

/** The moon hangs below the title, in a gap between the trees. */
const moonAt = (width, height) => [Math.round(width * 0.82), Math.round(height * 0.44)];

/** A round moon behind mist, both in flat steps of color. */
function drawSky(art, width, height) {
  art.fillStyle(color('water_dark')).fillRect(0, 0, width, height);
  const [x, y] = moonAt(width, height);
  for (const [name, radius, alpha] of [['water', 74, 0.35], ['water', 52, 0.6], ['water_light', 36, 0.6], ['bone', 23, 1]]) {
    art.fillStyle(color(name), alpha);
    for (let row = -radius; row <= radius; row++) {
      const half = Math.round(Math.sqrt(radius * radius - row * row));
      art.fillRect(x - half, y + row, half * 2, 1);
    }
  }
  art.fillStyle(color('sand'), 0.5);
  for (const [dx, dy, size] of [[-9, -6, 6], [4, 3, 8], [-4, 10, 4], [8, -11, 4]]) art.fillRect(x + dx, y + dy, size, size - 2);
}

/** A trunk that gets wider at the ground, with a few bare branches. */
function drawTree(art, random, x, trunk, row, height) {
  art.fillRect(x, 0, trunk, height);
  for (let i = 0; i < 4 + row * 3; i++) {
    const wide = Math.round(((i + 1) / (4 + row * 3)) ** 2 * (3 + row * 3));
    art.fillRect(x - wide, height - (7 + row * 4) + i, trunk + wide * 2, 1);
  }
  art.fillRect(x - 3 - row * 3, height - 4, trunk + 6 + row * 6, 4);
  for (let i = 0; i < 3 + row; i++) {
    const y = random.between(Math.round(height * 0.15), Math.round(height * 0.65));
    const reach = random.between(6, 12 + row * 5);
    const side = random.pick([-1, 1]);
    for (let step = 0; step < reach; step++) {
      const thick = Math.max(1, Math.round((2 + row) * (1 - step / reach)));
      art.fillRect(side > 0 ? x + trunk + step : x - step - 1, y - Math.floor(step * 0.6), 1, thick);
    }
  }
}

/** Moonlight between rows of trees. The same on every visit. */
export function makeTrees(scene, width, height) {
  const random = new Phaser.Math.RandomDataGenerator(['forgotten']);
  const art = scene.add.graphics();
  drawSky(art, width, height);
  ROWS.forEach(([name, gap, thin, thick, leaves], row) => {
    art.fillStyle(color(name));
    // Leaves hang from the top in clumps
    for (let x = 0; x < width; x += 6) {
      const hang = Math.round(height * leaves * (0.6 + 0.4 * Math.sin(x * 0.05 + row * 2)) + random.between(0, 8));
      art.fillRect(x, 0, 6, hang);
      art.fillRect(x + 1, hang, 3, 2);
    }
    // Rising ground with grass on it
    const ground = 34 - row * 7;
    for (let x = 0; x < width; x += 2) {
      const top = ground + Math.round(3 * Math.sin(x * 0.03 + row * 1.7)) + random.between(0, 3);
      art.fillRect(x, height - top, 2, top);
    }
    for (let x = random.between(-10, 10); x < width; x += gap + random.between(-8, 8)) {
      // The nearest trees frame the menu and never stand behind it
      if (row === 3 && Math.abs(x + thick / 2 - width / 2) < 150) continue;
      if (row > 0 && Math.abs(x + thick / 2 - moonAt(width, height)[0]) < 26 + thick / 2) continue;
      drawTree(art, random, x, random.between(thin, thick), row, height);
    }
    // Mist between this row and the next
    if (row > 1) return;
    art.fillStyle(color('water_light'), 0.05);
    for (let y = 0.5; y < 0.9; y += 0.06) art.fillRect(0, Math.round(height * y), width, height);
  });
  // Something watches from between the trunks
  art.fillStyle(color('gold'));
  for (const [x, y] of [[0.2, 0.7], [0.83, 0.78]]) {
    for (const eye of [0, 5]) art.fillRect(Math.round(width * x) + eye, Math.round(height * y), 2, 1);
  }
}
