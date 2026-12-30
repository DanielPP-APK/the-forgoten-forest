import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createState } from '../src/core/state.js';
import { darknessAt, dayOf, phaseAt, timeText } from '../src/systems/clockRules.js';
import { applyDeath } from '../src/systems/deathRules.js';
import { addItem, countItem, craft, removeItem, rollYields, sortSlots } from '../src/systems/inventoryRules.js';
import { restore, spendStamina, tickVitals } from '../src/systems/vitals.js';

const data = (name) => JSON.parse(fs.readFileSync(new URL(`../src/data/${name}.json`, import.meta.url)));
const [items, recipes, nodes, balance] = ['items', 'recipes', 'nodes', 'balance'].map(data);
const max = balance.player.maxStats;

test('data files only mention items that exist', () => {
  const ids = [
    ...Object.values(recipes).flatMap(({ output, needs }) => [output.id, ...Object.keys(needs)]),
    ...Object.values(nodes).flatMap(({ yields }) => yields.map(({ id }) => id)),
    ...balance.player.startItems.map(({ id }) => id)
  ];
  for (const id of ids) assert.ok(items[id], id);
});

test('adding fills stacks first and reports what does not fit', () => {
  const slots = [{ id: 'wood', qty: 48 }, null];
  assert.equal(addItem(slots, 'wood', 10, items), 0);
  assert.deepEqual(slots, [{ id: 'wood', qty: 50 }, { id: 'wood', qty: 8 }]);
  assert.equal(addItem(slots, 'stone', 5, items), 5);
  assert.equal(addItem(slots, 'wood', 100, items), 58);
});

test('removing is all or nothing', () => {
  const slots = [{ id: 'wood', qty: 3 }, { id: 'wood', qty: 2 }];
  assert.equal(removeItem(slots, 'wood', 6), false);
  assert.equal(countItem(slots, 'wood'), 5);
  assert.equal(removeItem(slots, 'wood', 4), true);
  assert.deepEqual(slots, [{ id: 'wood', qty: 1 }, null]);
});

test('sorting merges stacks and keeps every item', () => {
  const slots = [{ id: 'torch', qty: 1 }, null, { id: 'wood', qty: 30 }, { id: 'wood', qty: 30 }];
  sortSlots(slots, items);
  assert.deepEqual(slots, [{ id: 'wood', qty: 50 }, { id: 'wood', qty: 10 }, { id: 'torch', qty: 1 }, null]);
});

test('crafting uses materials, and changes nothing when it fails', () => {
  const slots = [{ id: 'wood', qty: 6 }, { id: 'stone', qty: 4 }];
  const before = structuredClone(slots);
  assert.equal(craft(slots, recipes.campfire, items), 'full');
  assert.equal(craft(slots, recipes.torch, items), 'missing');
  assert.deepEqual(slots, before);
  slots.push(null);
  assert.equal(craft(slots, recipes.campfire, items), 'ok');
  assert.deepEqual(slots, [{ id: 'wood', qty: 1 }, { id: 'stone', qty: 1 }, { id: 'campfire', qty: 1 }]);
});

test('yields stay inside their range', () => {
  assert.deepEqual(rollYields(nodes.rock.yields, () => 0.999), [{ id: 'stone', qty: 4 }]);
  assert.deepEqual(rollYields(nodes.rock.yields, () => 0), [{ id: 'stone', qty: 2 }, { id: 'flint', qty: 1 }]);
});

test('hunger lasts 40 minutes, thirst 25, and empty bars kill slowly', () => {
  const stats = { health: 100, stamina: 100, hunger: 100, thirst: 100, staminaDelay: 0 };
  const run = (minutes) => {
    for (let i = 0; i < minutes * 60; i++) tickVitals(stats, 1, false, max, balance.survival);
  };
  run(24);
  assert.ok(stats.thirst > 0 && stats.health === 100);
  run(2);
  assert.ok(stats.thirst === 0 && stats.health < 100 && stats.health > 80);
  run(13);
  assert.equal(stats.health, 0);
});

test('stamina drains, exhausts and recovers within seconds', () => {
  const stats = { ...balance.player.startStats, staminaDelay: 0, exhausted: false };
  for (let i = 0; i < 101; i++) tickVitals(stats, 0.1, true, max, balance.survival);
  assert.equal(stats.exhausted, true);
  assert.equal(spendStamina(stats, 6, balance.survival), false);
  for (let i = 0; i < 60; i++) tickVitals(stats, 0.1, false, max, balance.survival);
  assert.ok(stats.stamina === 100 && !stats.exhausted);
});

test('food is refused when it would be wasted', () => {
  const stats = { health: 100, hunger: 100, thirst: 100 };
  assert.equal(restore(stats, items.berries.restore, max), false);
  stats.hunger = 50;
  assert.equal(restore(stats, items.berries.restore, max), true);
  assert.equal(stats.hunger, 56);
});

test('the clock runs day, dusk, night and dawn without jumps in light', () => {
  assert.equal(phaseAt(480, balance.clock), 'day');
  assert.equal(phaseAt(1210, balance.clock), 'dusk');
  assert.equal(phaseAt(1440 + 60, balance.clock), 'night');
  assert.equal(phaseAt(1440 + 320, balance.clock), 'dawn');
  assert.equal(timeText(1440 + 485), '08:00');
  assert.equal(dayOf(1440), 2);
  for (let m = 0; m < 1440; m++) {
    const step = Math.abs(darknessAt(m, balance.clock) - darknessAt(m + 1, balance.clock));
    assert.ok(step < 0.02, `light jumps at minute ${m}`);
  }
});

test('death drops resources only, takes gold, and keeps three graves', () => {
  const state = createState(balance, items, 'forest');
  Object.assign(state.player, { gold: 55, x: 100.4, y: 50 });
  state.player.stats.thirst = 0;
  for (let i = 0; i < 4; i++) {
    addItem(state.inventory, 'wood', 7, items);
    Object.assign(state.player, { x: 100 + i, y: 50 });
    applyDeath(state, items, max, balance.death);
  }
  assert.equal(countItem(state.inventory, 'wood'), 0);
  assert.equal(countItem(state.inventory, 'berries'), 3);
  assert.deepEqual(state.world.graves.map(({ x }) => x), [101, 102, 103]);
  assert.equal(state.player.x, null);
  assert.equal(state.player.stats.health, 100);
  assert.equal(state.player.stats.thirst, 50);
  assert.ok(state.player.gold < 55);
});
