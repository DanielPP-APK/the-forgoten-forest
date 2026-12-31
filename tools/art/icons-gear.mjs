import { ball, box, chain, dots, line, part, rects } from './shape.mjs';
import { stamp } from './stamp.mjs';

const WOOD = ['bark', 'wood', 'wood_light'];
const BONE = ['sand', 'bone', 'white'];
const GOLD = ['ember', 'flame', 'gold'];
const key = ([d, m, l, s]) => ({ d, m, l, s, k: 'ink' });
const HIDE = key(['bark', 'wood', 'wood_light', 'sand']);
const FUR = key(['bark_dark', 'bark', 'wood', 'sand']);
const COPPER = key(['rust', 'ember', 'flame', 'gold']);
const IRON = key(['stone_dark', 'stone_light', 'fog', 'white']);
const CINDER = key(['ink', 'slate_dark', 'stone_dark', 'ember']);

// One cut for each kind of clothing: d dark, m main, l light, s shine or trim
const CAP = ['....llll....', '..llllmmmm..', '.llmmmmmmmm.', '.lmmmmmmmmd.', 'lmmmmmmmmmdd', 'ssssssssssss', 'ssllssllssll', '.mm......dd.', '.mm......dd.'];
const HELMET = ['....llll....', '..llssllmm..', '.llslllmmmm.', '.lsllllmmmd.', 'llllllllmmdd', 'lkkkklkkkkdd', 'lkkkklkkkkdd', 'llllllmmmmdd', 'lll..ll..mdd', 'lll..lm..mdd', '.ll......dd.'];
const COAT = ['...ss..ss...', '.lllssssmmm.', 'lllllssmmmmd', 'llmllssmmmmd', 'lmdllssmmdmd', 'lmdllssmmdmd', 'lmdllssmmdmd', 'ssdllssmmdss', '..mllssmmd..', '..mmldsmmd..', '..mmmdsmmd..', '..ssssdsss..'];
const PLATE = ['.lll....mmm.', 'lsslllmmmmmd', 'lslllllmmmmd', 'lllsslmmmmdd', '.d.sslmmmd..', '...sllmmmd..', '...lllmmmd..', '...dddddddd.'.slice(0, 12), '...lllmmmd..', '...llmmmmd..', '..ssssssssd.', '..lld..mmd..'];
const LEGS = ['.ssssssss.', '.llllmmmd.', '.llllmmmd.', '.lllddmmd.', '.lll..mmd.', '.lll..mmd.', '.ssm..ssd.', '.lsm..msd.', '.llm..mmd.', '.llm..mmd.', '.llm..mmd.', '.ddd..ddd.'];
const BOOT = ['ssss..', 'llmd..', 'llmd..', 'llmd..', 'llmd..', 'llmmm.', 'llmmmd', 'dddddd'];

const wear = (cell, x, y, rows, colors) => part(cell, (g) => stamp(g, x, y, rows, colors));
function boots(cell, colors) {
  wear(cell, 8, 3, BOOT, colors);
  wear(cell, 1, 5, BOOT, colors);
}

/** Weapons point to the upper right; the game turns them while swinging. */
export function sword(cell, blade, guard, grip = WOOD) {
  part(cell, (g) => line(g, [6, 10], [13.4, 2.6], 1.5, blade, 0.9));
  line(cell, [6, 9.6], [12.4, 3.2], 0.5, [blade.at(-1)]);
  part(cell, (g) => line(g, [5, 11], [2.6, 13.4], 0.9, grip));
  part(cell, (g) => line(g, [3.6, 8.4], [7.6, 12.4], 1, guard));
  part(cell, (g) => g.rect(1, 13, 2, 2, guard.at(-1)));
}

export function bow(cell, ramp, string, grip) {
  line(cell, [4.5, 3], [4.5, 13], 0.55, [string]);
  part(cell, (g) => {
    chain(g, [[4, 2.4], [8.5, 3], [11.5, 6], [11.5, 10], [8.5, 13], [4, 13.6]], 1.1, ramp);
    rects(g, [[10, 7, 3, 2, grip]]);
  });
}

function charm(cell, cord, draw) {
  part(cell, (g) => chain(g, [[7.5, 1.5], [3.5, 2.5], [2.5, 5.5], [7.5, 8.5], [12.5, 5.5], [11.5, 2.5], [7.5, 1.5]], 0.7, [cord]));
  part(cell, draw);
}

function drawTools(at) {
  part(at(6), (g) => line(g, [7.5, 7], [7.5, 14], 1.2, WOOD));
  part(at(6), (g) => {
    ball(g, 7.5, 5, 3, 3, ['ember']);
    line(g, [7.5, 4], [8.5, 1.5], 1.4, ['ember'], 0.6);
    ball(g, 7.5, 5.5, 1.8, 2.2, ['flame']);
    ball(g, 7.5, 6.2, 1, 1.2, ['gold']);
    g.rect(6, 8, 3, 1, 'sand');
  });
  const fire = at(7);
  part(fire, (g) => {
    ball(g, 7.5, 8.5, 4, 4, ['ember']);
    chain(g, [[7, 6], [6, 3.5], [8, 1.5]], 1.8, ['ember'], 0.5);
    ball(g, 7.5, 9, 2.6, 3, ['flame']);
    ball(g, 7.5, 10, 1.4, 1.8, ['gold']);
  });
  part(fire, (g) => line(g, [2.5, 13.4], [12.5, 10.8], 1.1, WOOD));
  part(fire, (g) => line(g, [2.5, 10.8], [12.5, 13.4], 1.1, WOOD));

  part(at(8), (g) => {
    line(g, [2.6, 13.4], [11.5, 4.5], 1, WOOD, 2.9);
    dots(g, 'bark', [[9, 5], [11, 7], [12, 4], [8, 8]]);
  });
  part(at(9), (g) => line(g, [1.6, 14], [11, 4.6], 0.8, WOOD));
  part(at(9), (g) => line(g, [10.6, 5], [14, 1.6], 1.9, ['stone', 'stone_light', 'white'], 0.6));
  part(at(9), (g) => line(g, [8.4, 5.6], [10.2, 7.4], 0.8, ['moss', 'moss_light']));
  bow(at(10), WOOD, 'bone', 'bark');
  const arrow = at(11);
  part(arrow, (g) => line(g, [3, 12.6], [11, 4.6], 0.7, ['wood_light', 'sand']));
  part(arrow, (g) => line(g, [11, 4.6], [13.6, 2], 1.7, ['stone', 'stone_light', 'white'], 0.6));
  part(arrow, (g) => rects(g, [[1, 11, 2, 2, 'crimson'], [3, 13, 2, 2, 'crimson'], [2, 12, 2, 2, 'bone']]));
  // A roll of cloth with its end hanging loose
  const bandage = at(12);
  part(bandage, (g) => {
    line(g, [5, 8.5], [10.5, 5.5], 4, ['sand', 'bone', 'bone', 'white']);
    line(g, [9, 10], [13, 12.6], 1.4, ['sand', 'bone', 'white']);
  });
  part(bandage, (g) => ball(g, 5, 8.5, 3, 3.2, ['sand', 'bone', 'white']), 'sand');
  rects(bandage, [[4, 8, 2, 1, 'sand'], [5, 9, 1, 1, 'wood_light'], [8, 3, 1, 6, 'sand'], [10, 3, 1, 5, 'sand']]);

  const pick = at(42);
  part(pick, (g) => line(g, [2.6, 13.4], [10.5, 5.5], 1, WOOD));
  part(pick, (g) => chain(g, [[4, 2.5], [9, 3], [12.6, 6.6], [13, 12]], 1.6, ['rust', 'ember', 'flame'], 0.7));
  part(at(40), (g) => {
    ball(g, 5, 5, 3.6, 3.6, GOLD);
    line(g, [7, 7], [13, 13], 1.1, GOLD);
    rects(g, [[4, 4, 2, 2, null], [12, 9, 2, 2, 'flame'], [9, 11, 2, 2, 'ember']]);
  });
  part(at(41), (g) => {
    box(g, 1, 4, 13, 9, ['sand', 'bone', 'white']);
    for (const [from, to] of [[[2, 5], [7.5, 9]], [[13, 5], [7.5, 9]]]) line(g, from, to, 0.5, ['sand']);
    ball(g, 7.5, 9, 2, 2, ['blood', 'crimson', 'crimson']);
  });
}

function drawBuildings(at) {
  const bench = at(18);
  part(bench, (g) => rects(g, [[2, 8, 2, 6, 'wood'], [11, 8, 2, 6, 'bark'], [4, 10, 7, 1, 'wood']]));
  part(bench, (g) => box(g, 1, 6, 13, 3, WOOD));
  part(bench, (g) => rects(g, [[5, 3, 1, 3, 'wood_light'], [3, 2, 4, 2, 'stone_light'], [3, 2, 3, 1, 'white']]));
  part(at(19), (g) => {
    box(g, 1, 3, 13, 4, WOOD, true);
    box(g, 1, 7, 13, 6, ['bark_dark', 'bark', 'wood']);
    rects(g, [[3, 3, 1, 10, 'stone'], [11, 3, 1, 10, 'stone_dark'], [1, 7, 13, 1, 'bark_dark'], [6, 6, 3, 3, 'gold'], [7, 7, 1, 1, 'bark_dark']]);
  });
  part(at(20), (g) => {
    g.rect(2, 9, 11, 5, 'bark_dark');
    rects(g, [[3, 11, 7, 2, 'crimson'], [10, 10, 2, 3, 'bone'], [1, 8, 1, 6, 'wood'], [13, 8, 1, 6, 'wood']]);
    for (let y = 0; y < 7; y++) for (let x = -1 - y; x <= y; x++) g.set(8 + x, 2 + y, (x + y * 2) % 3 === 0 ? 'moss' : x > y * 0.4 ? 'forest' : 'grass_light');
  });
}

function drawArmor(at) {
  wear(at(24), 2, 2, HELMET, COPPER);
  wear(at(25), 2, 3, CAP, HIDE);
  wear(at(26), 2, 2, COAT, HIDE);
  wear(at(27), 3, 2, LEGS, HIDE);
  boots(at(28), HIDE);
  wear(at(39), 2, 2, COAT, FUR);
  wear(at(46), 2, 2, HELMET, IRON);
  wear(at(47), 2, 2, PLATE, IRON);
  wear(at(48), 3, 2, LEGS, IRON);

  const helm = at(61);
  wear(helm, 2, 3, HELMET, CINDER);
  for (const [from, to] of [[[3, 5], [1.5, 1.6]], [[12, 5], [13.5, 1.6]]]) part(helm, (g) => line(g, from, to, 1.2, BONE, 0.5));
  dots(helm, 'flame', [[4, 8], [5, 8], [9, 8], [10, 8]]);
  const plate = at(62);
  wear(plate, 2, 2, PLATE, CINDER);
  part(plate, (g) => ball(g, 7.5, 6.5, 1.9, 1.9, ['ember', 'flame', 'gold']));
  wear(at(63), 3, 2, LEGS, CINDER);
  boots(at(64), CINDER);
}

/** Tools, clothes, weapons and jewelry. */
export function drawGearIcons(at) {
  drawTools(at);
  drawBuildings(at);
  drawArmor(at);
  sword(at(23), ['rust', 'ember', 'flame', 'gold'], ['bark', 'wood', 'wood_light']);
  sword(at(45), ['stone', 'stone_light', 'fog', 'white'], ['slate_dark', 'slate', 'stone']);
  bow(at(55), BONE, 'fog', 'violet');

  charm(at(29), 'sand', (g) => {
    line(g, [7.5, 8], [7.5, 13.6], 1.7, BONE, 0.6);
    line(g, [4.6, 7], [4, 10.6], 1.1, BONE, 0.5);
    line(g, [10.4, 7], [11, 10.6], 1.1, BONE, 0.5);
  });
  charm(at(30), 'sand', (g) => {
    chain(g, [[4.5, 7], [4, 10.5], [7, 13.4]], 1.4, BONE, 0.5);
    chain(g, [[10.5, 7], [11, 10.5], [8, 13.4]], 1.4, BONE, 0.5);
    rects(g, [[7, 7, 2, 2, 'crimson'], [7, 7, 1, 1, 'white']]);
  });
  charm(at(53), 'fog', (g) => {
    ball(g, 7.5, 10, 3.8, 4, ['stone', 'stone_light', 'white']);
    ball(g, 7.5, 10, 2.4, 2.6, ['plum', 'violet', 'orchid']);
    g.rect(6, 9, 1, 1, 'white');
  });
  charm(at(65), 'sand', (g) => {
    chain(g, [[4, 9], [7.5, 6.6], [11, 9], [7.5, 13], [4, 9]], 1.2, WOOD);
    ball(g, 7.5, 9.8, 1.9, 1.9, ['violet', 'orchid', 'white']);
  });
  const ring = at(56);
  part(ring, (g) => {
    ball(g, 7.5, 9.5, 4.8, 4.4, ['stone', 'stone_light', 'white']);
    ball(g, 7.5, 9.5, 2.8, 2.5, [null]);
  });
  part(ring, (g) => {
    ball(g, 7.5, 4, 2.4, 2.4, ['rarity_blue']);
    dots(g, 'white', [[6, 3]]);
    dots(g, 'water', [[8, 5], [8, 4]]);
  });
}
