import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createState } from '../src/core/state.js';
import { rollDamage } from '../src/systems/combatRules.js';
import { eliteOf, enragedOf } from '../src/systems/eliteRules.js';
import { deriveStats } from '../src/systems/progressionRules.js';
import { learn, missingFor, skillPoints, skillStatus } from '../src/systems/skillRules.js';

const data = (name) => JSON.parse(fs.readFileSync(new URL(`../src/data/${name}.json`, import.meta.url)));
const [items, balance, attributes, skills, enemies, palette, nodes, recipes] =
  ['items', 'balance', 'attributes', 'skills', 'enemies', 'palette', 'nodes', 'recipes'].map(data);
const rules = balance.skills;
const fresh = () => createState(balance, items, 'forest').player;
const stats = (player) => deriveStats(player, balance, attributes, items, skills);

test('there are 18 skills in three trees, and 15 points at the highest level', () => {
  const trees = Object.groupBy(Object.values(skills), ({ tree }) => tree);
  assert.deepEqual(Object.values(trees).map(({ length }) => length), [6, 6, 6]);
  const player = { ...fresh(), level: balance.progression.levelCap };
  assert.equal(skillPoints(player, rules), 15);
  const known = stats(fresh());
  for (const [id, { stats: gives, text }] of Object.entries(skills)) {
    for (const stat of Object.keys(gives)) assert.ok(stat in known, `${id}: ${stat}`);
    assert.ok(text.length <= 130, id);
  }
});

test('skills need points and earlier skills, and every tree can be finished', () => {
  const player = fresh();
  assert.equal(skillStatus(player, 'forager', skills, rules), 'points');
  player.level = 2;
  assert.equal(skillStatus(player, 'light_sleeper', skills, rules), 'locked');
  assert.equal(learn(player, 'forager', skills, rules), true);
  assert.equal(learn(player, 'forager', skills, rules), false);
  assert.equal(skillPoints(player, rules), 0);
  assert.equal(missingFor(player, 'trailwise', skills, rules), 2);
  player.level = 30;
  for (const tree of ['survival', 'combat']) {
    const ids = Object.keys(skills).filter((id) => skills[id].tree === tree && !player.skills.includes(id));
    for (const id of ids) assert.ok(learn(player, id, skills, rules), id);
  }
});

test('skills change the numbers they promise', () => {
  const player = fresh();
  Object.assign(player.equipment, { body: 'iron_plate' });
  const before = stats(player);
  player.skills = ['thick_skin', 'masterwork', 'heavy_hand', 'last_stand', 'bloodletter'];
  const after = stats(player);
  assert.equal(before.armor, 18);
  assert.equal(after.armor, 18 + 6 + 3, 'Masterwork improves what is worn, not the skin');
  assert.ok(Math.abs(after.melee - 0.12) < 1e-9);
  player.stats.health = 24;
  assert.ok(Math.abs(stats(player).melee - 0.42) < 1e-9);
  const roll = (extra) => rollDamage({ damage: 100, critChance: 1, ...extra }, balance.combat, () => 0.39).amount;
  assert.ok(roll({ critDamage: 0.5 }) > roll({}) * 1.3);
});

test('elites are stronger in every way, and still give time to react', () => {
  for (const [id, def] of Object.entries(enemies)) {
    if (!def.elite) continue;
    const { ability, into, count } = def.elite;
    const rule = balance.elites.abilities[ability];
    assert.ok(rule && palette[rule.color], id);
    if (into) assert.ok(enemies[into] && count > 0 && !enemies[into].elite?.into === (into !== id), id);
    const elite = eliteOf(def, balance.elites);
    assert.equal(elite.health, Math.round(def.health * 2.5));
    assert.ok(elite.damage > def.damage && elite.exp === def.exp * 4 && elite.gold.max > elite.gold.min, id);
    if (ability !== 'rage') continue;
    const angry = enragedOf(elite, rule);
    assert.ok(angry.windupMs >= 350 && angry.aimLockMs < angry.windupMs && angry.speed > elite.speed, id);
  }
});

test('iron is better than copper, and tools that nodes need exist', () => {
  assert.ok(items.iron_sword.weapon.damage > items.copper_sword.weapon.damage);
  assert.ok(items.iron_helmet.stats.armor > items.copper_helmet.stats.armor);
  for (const { tool } of Object.values(nodes)) if (tool) assert.ok(items[tool] && recipes[tool]);
  assert.ok(items.antidote.cures.includes('poisoned'));
  assert.ok(enemies.slime_venom.poisonChance > 0 && !Object.hasOwn(items.iron_plate.stats, 'warmth'));
});
