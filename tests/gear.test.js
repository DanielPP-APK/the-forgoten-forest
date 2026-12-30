import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createState } from '../src/core/state.js';
import { rollDamage } from '../src/systems/combatRules.js';
import { emptyEquipment, equip, unequip, wornAt } from '../src/systems/equipmentRules.js';
import { countItem, moveItem } from '../src/systems/inventoryRules.js';
import { deriveStats } from '../src/systems/progressionRules.js';
import { applySleep, canSleep } from '../src/systems/sleepRules.js';

const data = (name) => JSON.parse(fs.readFileSync(new URL(`../src/data/${name}.json`, import.meta.url)));
const [items, recipes, nodes, loot, balance, attributes, placeables] =
  ['items', 'recipes', 'nodes', 'loot', 'balance', 'attributes', 'placeables'].map(data);

test('items refer to things that exist, and worn items never stack', () => {
  for (const [id, item] of Object.entries(items)) {
    if (item.leaves) assert.ok(items[item.leaves], id);
    if (item.gives) assert.ok(balance.effects[item.gives], id);
    if (item.risk) assert.ok(balance.effects[item.risk.effect], id);
    if (item.place) assert.ok(placeables[id], id);
    if (wornAt(item)) assert.equal(item.stack, 1, id);
    if (item.equip) assert.ok(item.equip === 'acc' || item.equip in emptyEquipment(), id);
  }
  const icons = Object.values(items).map(({ icon }) => icon);
  assert.equal(new Set(icons).size, icons.length);
});

test('every recipe can really be made, starting from nothing', () => {
  const known = new Set(Object.values(nodes).flatMap(({ yields }) => yields.map(({ id }) => id)));
  [...Object.values(loot).flat(), ...balance.elites.loot].forEach(({ id }) => known.add(id));
  const stations = new Set([undefined]);
  for (let round = 0; round < 10; round++) {
    for (const { output, needs, station } of Object.values(recipes)) {
      if (stations.has(station) && Object.keys(needs).every((id) => known.has(id))) known.add(output.id);
    }
    for (const id of ['workbench', 'campfire']) if (known.has(id)) stations.add(id);
    if (known.has(nodes.water.fill.from)) known.add(nodes.water.fill.to);
  }
  for (const { output } of Object.values(recipes)) assert.ok(known.has(output.id), output.id);
});

test('equipping swaps with what was worn and never loses an item', () => {
  const worn = emptyEquipment();
  const bag = [{ id: 'club', qty: 1 }, { id: 'copper_sword', qty: 1 }];
  assert.equal(equip(bag, worn, 0, items), true);
  assert.deepEqual([worn.main, bag[0]], ['club', null]);
  bag[0] = { id: 'wood', qty: 50 };
  assert.equal(equip(bag, worn, 1, items), true);
  assert.deepEqual([worn.main, bag[1].id], ['copper_sword', 'club']);
  assert.equal(unequip(bag, worn, 'main', items), false, 'a full bag refuses');
  assert.equal(worn.main, 'copper_sword');
});

test('two different accessories fit, but not the same one twice', () => {
  const worn = emptyEquipment();
  const bag = [{ id: 'fang_necklace', qty: 1 }, { id: 'tusk_charm', qty: 1 }, { id: 'tusk_charm', qty: 1 }];
  equip(bag, worn, 0, items);
  equip(bag, worn, 1, items);
  assert.deepEqual([worn.acc1, worn.acc2], ['fang_necklace', 'tusk_charm']);
  assert.equal(equip(bag, worn, 2, items), false);
});

test('a full hide set blocks 29% of damage, as designed', () => {
  const { player } = createState(balance, items, 'forest');
  for (const id of ['hide_cap', 'hide_coat', 'hide_trousers', 'hide_boots']) player.equipment[items[id].equip] = id;
  const { armor } = deriveStats(player, balance, attributes, items);
  assert.equal(armor, 20);
  assert.equal(rollDamage({ damage: 100, armor }, balance.combat, () => 0.5).amount, 71);
});

test('moving to a chest keeps the exact amount', () => {
  const bag = [{ id: 'wood', qty: 30 }];
  const chest = [{ id: 'wood', qty: 45 }, null];
  assert.equal(moveItem(bag, 0, chest, items, 1), 1);
  assert.equal(moveItem(bag, 0, chest, items), 29);
  assert.equal(bag[0], null);
  assert.equal(countItem(chest, 'wood'), 75);
  const full = [{ id: 'stone', qty: 50 }];
  assert.equal(moveItem(chest, 0, full, items), 0);
  assert.equal(countItem(chest, 'wood'), 75);
});

test('sleep ends at 06:00, heals, and never starves anyone', () => {
  assert.equal(canSleep(12 * 60, balance.clock), false);
  assert.equal(canSleep(23 * 60, balance.clock), true);
  const { max } = { max: balance.player.maxStats };
  for (const [from, to] of [[1440 + 1300, 2880 + 360], [1440 + 60, 1440 + 360]]) {
    const state = createState(balance, items, 'forest');
    state.world.minutes = from;
    Object.assign(state.player.stats, { health: 9, hunger: 60, thirst: 12 });
    state.player.effects = { bleeding: 3 };
    applySleep(state, max, balance.sleep, balance.effects);
    assert.equal(state.world.minutes, to);
    assert.deepEqual([state.player.stats.health, state.player.stats.hunger, state.player.stats.thirst], [100, 35, 5]);
    assert.deepEqual(Object.keys(state.player.effects), ['rested']);
  }
});
