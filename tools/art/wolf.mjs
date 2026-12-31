import { Canvas } from './canvas.mjs';
import { POSES } from './enemies.mjs';
import { stamp } from './stamp.mjs';

const KEY = { k: 'ink', D: 'slate_dark', d: 'slate', m: 'stone_dark', l: 'stone', L: 'stone_light', F: 'fog', y: 'gold', w: 'white' };
const SHUT = { ...KEY, y: 'slate_dark' };

const SIDE_BODY = [
  '......kkkkkkkk......', '..kkkkLLLLLLLLkkkk..', '.kLLLLllllllllLLLLk.', 'kLllllmmmllllmlllLLk', 'kllmmmmmmmmmmmmllllk',
  'kmmmmmmmmmmmmmmmlllk', 'kmmddmmmmmmmmmmmmllk', '.kddddddmmmmmmdmmmk.', '.kDddkkkddddddddmk..', '..kkk...kkkkkkkk....'
];
const SIDE_HEAD = [
  '.kk..kk.....', '.kLkkLk.....', '.klLLLLkk...', 'kLLLlllLLkk.', 'kLllllyLLLLk', 'kllllllFFFkk', 'kmllllFFFFk.', '.kmmllkkkk..', '..kkkk......'
];
const SIDE_BITE = [
  '.kk..kk.....', '.kLkkLkkkk..', '.klLLLLLLLkk', 'kLLLlyLLLLLk', 'kLllllFwkwk.', 'kllllFkkkk..', 'kmlllFwkwkk.', '.kmmlFFFFk..', '..kkkkkkk...'
];
const TAIL = ['....kkkk', '..kkLLlk', '.kLlllmk', 'kFLlmmkk', 'kFFkkk..', '.kk.....'];
const FRONT_BODY = [
  '....kkkkkk....', '..kkLLLLLLkk..', '.kLLllllllLLk.', '.kLllllllllLk.', 'kLllllllllllLk', 'kllmllllllmllk', 'kmmmllllllmmmk', 'kdmmmllllmmmdk',
  'kddmmmFFmmmddk', '.kddmmFFmmddk.', '..kkddddddkk..', '....kkkkkk....'
];
const FRONT_HEAD = [
  '.kk......kk.', 'kLLk....kLLk', 'kLmLkkkkLmLk', '.kLLLLLLLLk.', '.kLFLLLLFLk.', '.kLyLLLLyLk.', '.klLLFFLLlk.', '..klFFFFlk..', '...kFkkFk...', '....kkkk....'
];
const FRONT_BITE = [...FRONT_HEAD.slice(0, 7), '..kFkkkkFk..', '...kwkkwk...', '...kFwwFk...', '....kkkk....'];
const BACK_HEAD = ['.kk......kk.', 'kllk....kllk', 'klLLkkkkLLlk', '.kLLLLLLLLk.', '.kLllllllLk.'];
const BACK_TAIL = ['.kkkk.', 'kLLlmk', 'kLllmk', 'kLllmk', 'kllmmk', 'klFmmk', '.kFFk.', '..kk..'];

function leg(cell, x, height, name) {
  cell.rect(x, 23 - height, 4, height, 'ink');
  cell.rect(x + 1, 23 - height, 2, height - 1, name);
  cell.rect(x + 1, 21, 2, 1, 'stone_light');
}

function drawWolfPose(cell, side, { bob = 0, step = 0, stretch = 0, crouch = false, bite = false, hurt = false }) {
  const key = hurt ? SHUT : KEY;
  const top = 9 + bob;
  const high = crouch ? 5 : 6;
  if (side === 'right') {
    const reach = stretch ? 2 : 0;
    leg(cell, 6 + step * 2 - reach, high, 'slate_dark');
    leg(cell, 18 - step * 2 + reach, high, 'slate_dark');
    stamp(cell, 0, top + (hurt ? 5 : crouch ? 0 : 1), TAIL, key);
    leg(cell, 9 - step * 2 - reach, high, 'stone_dark');
    leg(cell, 20 + step * 2, high, 'stone_dark');
    stamp(cell, 4, top, SIDE_BODY, key);
    stamp(cell, 20, top - 4 + (crouch ? 3 : 0) + (stretch ? 2 : 0) + (hurt ? 2 : 0), bite ? SIDE_BITE : SIDE_HEAD, key);
    return;
  }
  leg(cell, 10, high - Math.max(0, step) * 1, 'stone_dark');
  leg(cell, 18, high - Math.max(0, -step) * 1, 'stone_dark');
  if (side === 'up') {
    stamp(cell, 10, top - 4 + (crouch ? 1 : 0), BACK_HEAD, key);
    stamp(cell, 9, top - 1, FRONT_BODY.map((row) => row.replaceAll('F', 'm')), key);
    stamp(cell, 13 + step, top + 3, BACK_TAIL, key);
    return;
  }
  stamp(cell, 9, top - 1, FRONT_BODY, key);
  stamp(cell, 10, top - 4 + (crouch ? 3 : 0) + (stretch ? 3 : 0), bite ? FRONT_BITE : FRONT_HEAD, key);
}

export function drawWolf() {
  const sheet = new Canvas(10 * 32, 4 * 24);
  ['down', 'up', 'right'].forEach((side, row) => {
    POSES.forEach((pose, i) => drawWolfPose(sheet.cell(i * 32, row * 24, 32, 24), side, pose));
  });
  [2, 4].forEach((bob, i) => drawWolfPose(sheet.cell(i * 32, 72, 32, 23), 'right', { bob, hurt: true }));
  const fallen = sheet.cell(64, 72, 32, 24);
  stamp(fallen, 0, 17, TAIL, SHUT);
  stamp(fallen, 4, 13, SIDE_BODY, SHUT);
  stamp(fallen, 20, 14, SIDE_HEAD, SHUT);
  return sheet;
}
