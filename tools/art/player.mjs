import { Canvas } from './canvas.mjs';
import { stamp } from './stamp.mjs';

// Sheet layout, one row per direction (down, up, right), 16x24 frames:
// idle 0-1, walk 2-5, run 6-9, gather 10-13, hurt 14. Row 4 holds die 0-3.
// Attack poses are a sheet of their own: player_attack, 4 frames per direction.
const COLUMNS = 15;
const ROWS = 4;
export const KEY = {
  o: 'ink', d: 'forest_dark', f: 'forest', g: 'grass_dark', G: 'grass_light', s: 'skin', S: 'skin_dark', i: 'ink',
  w: 'wood', W: 'wood_light', y: 'gold', B: 'bark_dark', b: 'bark'
};

export const HEAD = {
  down: [
    '....oooo....', '..ooGGggoo..', '.oGGggggffo.', '.oGggggggfo.', 'oGggddddgffo', 'oGgdSSSSdffo',
    'oGgsissisfdo', 'oGgsissisfdo', 'oggSssssSfdo', '.ogfSSSSfdo.', '..offfffdo..'
  ],
  up: [
    '....oooo....', '..ooGGggoo..', '.oGGggggffo.', '.oGggggggfo.', 'oGGgggggfffo', 'oGggggggffdo',
    'oGgggggfffdo', 'oggggggfffdo', 'ogggggffffdo', '.oggffffddo.', '..offfdddo..'
  ],
  right: [
    '...ooooo....', '..oGGggfoo..', '.oGGgggggfo.', 'oGGgggggggfo', 'oGggggddddfo', 'oGggggdSSSdo',
    'oggggfdsisso', 'ogggffdsisso', 'ogggffdSssso', '.ogfffdSSSo.', '..offffddo..'
  ]
};
const BODY = {
  down: [
    '..oGgyygfo..', '.oGggffggfo.', '.oGgfwwfgdo.', 'oGggfwwfgfdo', 'oGgfwWWwfgdo', 'oGgfByyBfgdo', 'oggfwwwwfgdo', 'ogffwwwwffdo', '.oodfbbfdoo.'
  ],
  up: [
    '..oggggffo..', '.oGggggfffo.', '.oGgggfffdo.', 'oGggggfffddo', 'oGggfggffddo', 'oGgfggfffddo', 'oggfgffdffdo', 'ogffgffdffdo', '.ooffffddoo.'
  ],
  right: [
    '..oggffyfo..', '.oGggffffo..', '.oGgggfwwo..', 'oGgggffwWwo.', 'oGgggffwWwo.', 'oGggfffByBo.', 'ogggfffwwwo.', 'oggffffwwdo.', '.oodffddoo..'
  ]
};

// How high each foot is, how far the feet are apart from the side, and the bob of the body, per step of a stride.
const WALK = [
  { left: 0, right: 2, apart: 3, bob: 0 }, { left: 0, right: 0, apart: 0, bob: 1 },
  { left: 2, right: 0, apart: -3, bob: 0 }, { left: 0, right: 0, apart: 0, bob: 1 }
];
const RUN = [
  { left: 0, right: 3, apart: 5, bob: 0, lean: 1 }, { left: 1, right: 1, apart: 1, bob: 1, lean: 1 },
  { left: 3, right: 0, apart: -5, bob: 0, lean: 1 }, { left: 1, right: 1, apart: -1, bob: 1, lean: 1 }
];

function boot(cell, x, lift, name) {
  const y = 18 - lift;
  cell.rect(x, y, 4, 5, 'ink');
  cell.rect(x + 1, y, 2, 4, name);
  cell.rect(x + 1, y + 3, 2, 1, 'bark_dark');
}

function hand(cell, x, y) {
  cell.rect(x - 1, y - 1, 4, 4, 'ink');
  cell.rect(x, y, 2, 2, 'skin');
}

function drawBody(cell, side, { left = 0, right = 0, apart = 0, bob = 0, lean = 0, arms = true, hurt = false }) {
  const x = 2 + (side === 'right' ? lean : 0);
  if (side === 'right') {
    boot(cell, 5 - Math.round(apart / 2), left, 'bark');
    boot(cell, 7 + Math.round(apart / 2), right, 'wood');
  } else {
    boot(cell, 4, left, 'wood');
    boot(cell, 8, right, 'bark');
  }
  stamp(cell, x, 11 + bob, BODY[side], KEY);
  stamp(cell, x, 1 + bob, HEAD[side], hurt ? { ...KEY, i: 'skin_dark' } : KEY);
  if (!arms) return;
  // The hands swing against the feet.
  const swing = Math.sign(right - left);
  if (side === 'right') cell.rect(x + 4 - swing * 2, 17 + bob, 2, 2, 'skin');
  else {
    cell.rect(x + 1, 17 + bob - Math.max(0, swing), 1, 2, 'skin');
    cell.rect(x + 10, 17 + bob - Math.max(0, -swing), 1, 2, 'skin_dark');
  }
}

export function drawPlayer() {
  const sheet = new Canvas(COLUMNS * 16, ROWS * 24);
  ['down', 'up', 'right'].forEach((side, row) => {
    const frame = (column) => sheet.cell(column * 16, row * 24, 16, 24);
    for (let i = 0; i < 2; i++) drawBody(frame(i), side, { bob: i });
    WALK.forEach((pose, i) => drawBody(frame(2 + i), side, pose));
    RUN.forEach((pose, i) => drawBody(frame(6 + i), side, pose));
    // Gather: raise both hands, then bring them down.
    [[7, 0], [5, 0], [13, 1], [15, 1]].forEach(([y, bob], i) => {
      const cell = frame(10 + i);
      drawBody(cell, side, { bob, arms: false });
      if (side === 'right') hand(cell, 13, y);
      else {
        hand(cell, 1, y);
        hand(cell, 13, y);
      }
    });
    drawBody(frame(14), side, { left: 1, bob: 2, lean: -1, hurt: true });
  });

  // Die: sink to the ground until only the cloak is left.
  [1, 5, 9].forEach((bob, i) => drawBody(sheet.cell(i * 16, 72, 16, 23), 'down', { left: 1, right: 1, bob, hurt: true }));
  stamp(sheet.cell(48, 72, 16, 24), 0, 14, [
    '.........oooo...', '.......ooGGggo..', '...oooogGggggfo.', '.ooGGgggggddggfo', 'oGGgggggffdSSdfo', 'oGggfgggffdSsdfo', 'ogffggffffddddo.', '.offffffddddoo..', '..ooooooooooo...'
  ], KEY);
  return sheet;
}

/** Wind up, swing, follow through, settle. The weapon itself is drawn by the game. */
export function drawPlayerAttack() {
  const sheet = new Canvas(4 * 16, 3 * 24);
  const poses = [
    { bob: 1, lean: -1, at: [3, 9] },
    { right: 1, apart: 2, lean: 1, at: [13, 11] },
    { right: 2, apart: 3, bob: 1, lean: 1, at: [13, 14] },
    { bob: 1, at: [12, 15] }
  ];
  ['down', 'up', 'right'].forEach((side, row) => {
    poses.forEach(({ at, ...pose }, i) => {
      const cell = sheet.cell(i * 16, row * 24, 16, 24);
      drawBody(cell, side, { ...pose, arms: false });
      hand(cell, ...at);
    });
  });
  return sheet;
}

export function drawShadow() {
  const sheet = new Canvas(14, 6);
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 14; x++) {
      if (Math.hypot((x - 6.5) / 7, (y - 2.5) / 3) <= 1) sheet.set(x, y, 'black', 96);
    }
  }
  return sheet;
}
