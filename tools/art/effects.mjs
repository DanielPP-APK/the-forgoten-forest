import { Canvas } from './canvas.mjs';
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
