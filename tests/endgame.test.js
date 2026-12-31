import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createState } from '../src/core/state.js';
import { matron } from '../src/entities/bosses/matron.js';
import { smith } from '../src/entities/bosses/smith.js';
import { byPhase, chooseAttack, isBeaten, isHome, recordBossKill } from '../src/systems/bossRules.js';
import { applyDeath } from '../src/systems/deathRules.js';
import { advanceHazard, insideHazard, stageOf } from '../src/systems/hazardRules.js';
import { deriveStats } from '../src/systems/progressionRules.js';
import { chosenSpell, knownSpells, nextSpell, soak, spellPower, spellWait } from '../src/systems/spellRules.js';

const json = (file) => JSON.parse(fs.readFileSync(new URL(`../${file}`, import.meta.url)));
const [bosses, spells, items, balance, attributes, skills, enemies, loot, sounds, assets, gates, { zones }] =
  ['bosses', 'spells', 'items', 'balance', 'attributes', 'skills', 'enemies', 'loot', 'sounds', 'assets', 'gates', 'zones'].map((name) => json(`src/data/${name}.json`));
const BEHAVIORS = { matron, smith };
const fresh = () => createState(balance, items, 'forest');
const objects = (zone, type) => json(`public/${zones[zone].map.file}`).layers.at(-1).objects.filter((object) => object.type === type);

const REACTION = 0.3; // seconds before the player starts to move
const STEP = 1 / 60;

/** Run one attack against a player who walks in a straight line. Returns whether anything hit. */
function isHit(id, attack, phase, start, direction, speed, seed) {
  const def = bosses[id];
  const player = { ...start };
  const boss = { x: 0, y: 0 };
  const hazards = [];
  let queue = [];
  let roll = seed;
  const fight = {
    boss, phase, arena: { x: 0, y: 0, radius: 160 },
    aim: () => Math.atan2(player.y - boss.y, player.x - boss.x),
    gap: () => Math.hypot(player.x - boss.x, player.y - boss.y),
    add: (hazard) => hazards.push({ ...hazard, age: 0 }),
    later: (left, action) => queue.push({ left, action }),
    say() {}, lights() {}, glow() {},
    random: () => (roll = (roll * 7.13 + 0.37) % 1)
  };
  const lasts = BEHAVIORS[id].attacks[attack](fight, def.attacks[attack], def.attacks);
  assert.ok(lasts > 0.5 && lasts < 5, `${id} ${attack}`);
  for (let time = 0; time < lasts + 1.5; time += STEP) {
    for (const entry of [...queue]) {
      entry.left -= STEP;
      if (entry.left > 0) continue;
      queue = queue.filter((other) => other !== entry);
      entry.action();
    }
    if (time > REACTION) {
      player.x += Math.cos(direction) * speed * STEP;
      player.y += Math.sin(direction) * speed * STEP;
    }
    for (const hazard of hazards) {
      advanceHazard(hazard, STEP);
      if (stageOf(hazard) === 'active' && hazard.damage && insideHazard(hazard, player.x, player.y)) return true;
    }
  }
  return false;
}

test('every boss attack can be escaped by walking in one direction, from anywhere it is used', () => {
  for (const [id, { attacks }] of Object.entries(bosses)) {
    for (const [name, { from, to }] of Object.entries(attacks)) {
      for (const phase of [1, 2]) {
        for (let gap = Math.max(from, 8); gap <= Math.min(to, 150); gap += 14) {
          for (const side of [0.4, 2.9]) {
            const start = { x: Math.cos(side) * gap, y: Math.sin(side) * gap };
            const directions = Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2);
            const safe = directions.filter((direction) => !isHit(id, name, phase, start, direction, balance.player.walkSpeed, 0.3));
            assert.ok(safe.length > 0, `${id} ${name}, phase ${phase}, ${gap} px away`);
          }
        }
      }
    }
  }
});

test('boss attacks do hit whoever stands still', () => {
  for (const [id, { attacks }] of Object.entries(bosses)) {
    for (const [name, { from, to }] of Object.entries(attacks)) {
      for (let gap = Math.max(from, 20); gap <= Math.min(to, 200); gap += 10) {
        assert.ok(isHit(id, name, 1, { x: gap, y: 0 }, 0, 0, 0.3), `${id} ${name}, ${gap} px away`);
      }
    }
  }
});

test('boss data only mentions things that exist, and each lair can be left and returned to', () => {
  for (const [id, def] of Object.entries(bosses)) {
    assert.ok(assets.sheets[def.sheet] && assets.directional[def.sheet] && assets.animations[`${def.sheet}_die`], id);
    assert.ok(loot[def.loot].length > 0 && sounds.sounds[def.sound] && BEHAVIORS[id], id);
    assert.deepEqual(Object.keys(def.attacks), Object.keys(BEHAVIORS[id].attacks));
    if (def.adds) assert.ok(enemies[def.adds.type]);
    for (let gap = 0; gap < 200; gap += 5) assert.ok(Object.values(def.attacks).some(({ from, to }) => gap >= from && gap <= to), `${id} ${gap}`);
  }
  const lairs = Object.entries(zones).filter(([, { outside }]) => outside);
  assert.deepEqual(lairs.flatMap(([id]) => objects(id, 'boss').map(({ name }) => name)).sort(), Object.keys(bosses).sort());
  for (const [id, { outside }] of lairs) {
    const arrival = objects(outside.zone, 'arrival').find(({ name }) => name === `from_${id}`);
    assert.deepEqual([outside.x, outside.y], [arrival.x, arrival.y], `${id}: graves stand in front of the lair`);
    const [boss] = objects(id, 'boss');
    for (const point of objects(id, 'arrival')) assert.ok(Math.hypot(point.x - boss.x, point.y - boss.y) > 230, id);
  }
  for (const { boss } of Object.values(gates)) if (boss) assert.ok(bosses[boss]);
});

test('beaten bosses return after five days', () => {
  const state = fresh();
  assert.ok(isHome(state, 'matron') && !isBeaten(state, 'matron'));
  recordBossKill(state, 'matron', bosses.matron);
  assert.ok(!isHome(state, 'matron') && isBeaten(state, 'matron'));
  state.world.minutes += 5 * 1440;
  assert.ok(isHome(state, 'matron'));
  recordBossKill(state, 'matron', bosses.matron);
  assert.equal(state.bosses.matron.kills, 2);
});

test('bosses vary their attacks', () => {
  const { attacks } = bosses.smith;
  for (let i = 0; i < 20; i++) assert.notEqual(chooseAttack(attacks, 60, 'slam', () => i / 20), 'slam');
  assert.equal(chooseAttack(attacks, 300, 'chain'), 'chain', 'the only one that reaches');
  assert.deepEqual([byPhase([3, 5], 1), byPhase([3, 5], 2), byPhase(4, 2)], [3, 5, 4]);
});

test('dying in a lair leaves the grave in front of it', () => {
  const { outside } = zones.grove;
  const state = fresh();
  Object.assign(state.player, { zone: 'grove', x: 300, y: 300 });
  state.inventory[1] = { id: 'wood', qty: 5 };
  applyDeath(state, items, { health: 100, stamina: 100 }, balance.death, outside);
  assert.deepEqual([state.world.graves[0].zone, state.world.graves[0].x, state.world.graves[0].y], ['wilderness', outside.x, outside.y]);
  assert.deepEqual([state.player.zone, state.player.x], ['wilderness', outside.x]);
  state.world.respawn = { zone: 'forest', x: 5, y: 6 };
  Object.assign(state.player, { zone: 'grove', x: 300, y: 300 });
  applyDeath(state, items, { health: 100, stamina: 100 }, balance.death, outside);
  assert.deepEqual([state.player.zone, state.player.x], ['forest', 5]);
});

test('spells come from Intellect and from bosses', () => {
  const state = fresh();
  assert.deepEqual([knownSpells(state, spells), chosenSpell(state, spells), nextSpell(state, spells)], [[], null, null]);
  state.player.attributes.intellect = 1;
  assert.equal(chosenSpell(state, spells), 'ember_bolt');
  assert.equal(nextSpell(state, spells), 'ember_bolt');
  state.player.attributes.intellect = 5;
  for (const id of ['matron', 'smith']) recordBossKill(state, id, bosses[id]);
  assert.equal(knownSpells(state, spells).length, 4);
  state.player.spell = 'veilstep';
  assert.equal(nextSpell(state, spells), 'ember_bolt');
  for (const { needs, text } of Object.values(spells)) assert.ok((!needs.boss || bosses[needs.boss]) && text.length <= 110);
});

test('Intellect and draughts make magic stronger, and a ward takes damage', () => {
  const { player } = fresh();
  player.attributes.intellect = 10;
  const stats = () => deriveStats(player, balance, attributes, items, skills);
  assert.equal(spellPower(20, stats()), 26);
  assert.ok(Math.abs(spellWait(10, stats(), balance.magic) - 9) < 1e-9);
  assert.equal(spellWait(10, { haste: 3 }, balance.magic), 6, 'never faster than the cap');
  player.effects = { insight: 5, stoneskin: 5, bleeding: 5 };
  assert.equal(spellPower(20, stats()), 32);
  assert.equal(stats().armor, balance.effects.stoneskin.stats.armor);
  const ward = { left: 30 };
  assert.deepEqual([soak(ward, 20), soak(ward, 20), soak(ward, 20)], [0, 10, 20]);
});

test('epic gear is better than iron, and every tier is worth its materials', () => {
  assert.equal(items.briarblade.weapon.damage, 32);
  assert.ok(items.thornbow.weapon.damage > items.long_bow.weapon.damage);
  for (const [epic, iron] of [['cinder_helm', 'iron_helmet'], ['cinder_plate', 'iron_plate'], ['cinder_greaves', 'iron_greaves']]) {
    assert.ok(items[epic].stats.armor > items[iron].stats.armor, epic);
  }
});
