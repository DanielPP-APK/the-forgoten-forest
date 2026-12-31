import { Canvas } from './canvas.mjs';
import { HEAD, KEY } from './player.mjs';
import { ball, part } from './shape.mjs';
import { stamp } from './stamp.mjs';

const W = { w: 'white', s: 'stone_light' };
// White, because the game gives them their color: four of a turning leaf, three of dust, a spark and a snowflake
const BITS = [
  ['..w..', '.wws.', 'wws..', '.s...', '.....'], ['.....', 'www..', '.wwss', '.....', '.....'],
  ['.w...', '.ww..', '..ws.', '..ss.', '.....'], ['.....', '..ww.', '.wws.', 'ss...', '.....'],
  ['.www.', 'wwwws', 'wwwss', '.sss.', '.....'], ['.....', '.ww..', '.wss.', '..s..', '.....'],
  ['.....', '.....', '..w..', '.....', '.....'], ['.....', '..w..', '..w..', '.....', '.....'],
  ['.....', '..w..', '.www.', '..w..', '.....']
];

export function drawBits() {
  const sheet = new Canvas(BITS.length * 5, 5);
  BITS.forEach((rows, i) => stamp(sheet.cell(i * 5, 0, 5, 5), 0, 0, rows, W));
  return sheet;
}

/** Four frames of open water, then the same for water under a bank, whose upper part stays empty. */
export function drawWaves() {
  const sheet = new Canvas(4 * 16, 2 * 16);
  // x, y and length of each ripple per frame
  const dark = [[[2, 9, 5], [9, 14, 4]], [[3, 9, 5], [8, 14, 5]], [[4, 10, 4], [8, 14, 4]], [[3, 10, 4], [9, 14, 3]]];
  const light = [[[3, 8, 4]], [[4, 8, 4], [11, 12, 2]], [[5, 9, 3], [10, 12, 4]], [[4, 9, 2], [11, 13, 2]]];
  for (let i = 0; i < 8; i++) {
    const cell = sheet.cell((i % 4) * 16, i < 4 ? 0 : 16, 16, 16);
    const top = i < 4 ? 0 : 7;
    cell.rect(0, top, 16, 16 - top, 'water');
    for (const [x, y, width] of dark[i % 4]) cell.rect(x, y, width, 1, 'water_dark');
    for (const [x, y, width] of light[i % 4]) cell.rect(x, y, width, 1, 'water_light');
    if (i < 4) cell.rect([12, 11, 10, 11][i], 3, [2, 3, 3, 2][i], 1, 'water_light');
  }
  return sheet;
}

/** The hooded face, twice its size, for the browser tab. */
export function drawTabIcon() {
  const small = new Canvas(16, 16);
  ball(small, 8, 8, 8, 8, ['ink', 'water_dark', 'water', 'water_light']);
  part(small, (g) => ball(g, 8, 15.5, 6, 4, ['forest_dark', 'forest', 'grass_dark']));
  stamp(small, 2, 2, HEAD.down, KEY);
  const icon = new Canvas(32, 32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) small.data.copy(icon.data, (y * 32 + x) * 4, ((y >> 1) * 16 + (x >> 1)) * 4, ((y >> 1) * 16 + (x >> 1)) * 4 + 4);
  }
  return icon;
}
