import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createState, zoneMemory } from '../src/core/state.js';
import { recordBossKill } from '../src/systems/bossRules.js';
import { addItem, countItem } from '../src/systems/inventoryRules.js';
import {
  acceptQuest, endOf, finishQuest, isAvailable, isReady, progressOf, questsAt, recordKill
} from '../src/systems/questRules.js';
import { buyOne, sellOne, sellPrice, shopToday } from '../src/systems/shopRules.js';

const json = (file) => JSON.parse(fs.readFileSync(new URL(`../${file}`, import.meta.url)));
const [items, balance, npcs, quests, shops, enemies, recipes, assets, gates, caches, { zones, start }] =
  ['items', 'balance', 'npcs', 'quests', 'shops', 'enemies', 'recipes', 'assets', 'gates', 'caches', 'zones']
    .map((name) => json(`src/data/${name}.json`));
const skills = json('src/data/skills.json');
const bosses = json('src/data/bosses.json');
const digSpots = Object.values(json('src/data/treasures.json').hunts).flatMap(({ spots }) => spots.map(({ id }) => id));
const fresh = () => createState(balance, items, start);

test('every villager stands somewhere, has pictures, and says things that fit the window', () => {
  const placed = Object.values(zones).flatMap(({ map }) =>
    json(`public/${map.file}`).layers.at(-1).objects.filter(({ type }) => type === 'npc').map(({ name }) => name)
  );
  assert.deepEqual([...placed].sort(), Object.keys(npcs).sort());
  Object.entries(npcs).forEach(([id, { greetings, topics, shop }], i) => {
    assert.equal(assets.animations[`npc_${id}`].from, i * 2, id);
    if (shop) assert.ok(shops[shop], id);
    assert.ok(!greetings[0].after, id);
    for (const { text, after } of greetings) assert.ok(text.replaceAll('{name}', 'x'.repeat(12)).length <= 300 && (!after || quests[after]), id);
    assert.ok(greetings.at(-1).named, `${id} knows the name in the end`);
    for (const { ask, answer } of topics) assert.ok(ask.length <= 60 && answer.length <= 300, ask);
  });
});

test('quests only mention things that exist, and their texts fit', () => {
  for (const [id, quest] of Object.entries(quests)) {
    assert.ok(npcs[quest.giver] && npcs[endOf(quest)], id);
    for (const text of [quest.offer, quest.active, quest.done]) assert.ok(text.replaceAll('{name}', 'x'.repeat(12)).length <= 330, `${id}: ${text.length}`);
    for (const other of [...(quest.after ?? []), ...(quest.hiddenBy ? [quest.hiddenBy] : [])]) assert.ok(quests[other], id);
    for (const { id: item } of [...(quest.gives ?? []), ...(quest.reward.items ?? [])]) assert.ok(items[item], id);
    for (const goal of quest.goals) {
      if (goal.type === 'kill') assert.ok(goal.elite || enemies[goal.enemy], id);
      else if (goal.type === 'boss') assert.ok(bosses[goal.boss], id);
      else if (goal.type === 'bring') assert.ok(items[goal.item], id);
      else {
        const names = goal.names ?? [goal.name];
        assert.ok(goal.type === 'open' && zones[goal.zone] && names.every((name) => gates[name] || caches[name] || digSpots.includes(name)), id);
        assert.equal(names.length, goal.count ?? 1, id);
      }
    }
  }
});

test('the main story can be played from start to end', () => {
  const state = fresh();
  const open = { crossing: [['forest', 'forest_bridge']], stolen_key: [['forest', 'goblin_camp'], ['village', 'village_gate']], three_names: [['wilderness', 'frozen_tower']],
    into_the_deep: [['wilderness', 'rockfall'], ['caves', 'shard_pool'], ['caves', 'shard_vein'], ['caves', 'shard_watch']],
    hall_of_names: [['caves', 'rune_door'], ['ruins', 'ruin_names']] };
  assert.deepEqual(questsAt(quests, state, 'maren').offers, ['stolen_key']);
  for (const [id, places] of Object.entries(open)) {
    assert.ok(isAvailable(quests, state, id), id);
    assert.equal(acceptQuest(quests[id], id, state, items), 'ok');
    assert.equal(finishQuest(quests[id], id, state, items), 'missing');
    for (const [zone, name] of places) zoneMemory(state, zone).opened.push(name);
    assert.deepEqual(questsAt(quests, state, endOf(quests[id])).ready, [id]);
    assert.equal(finishQuest(quests[id], id, state, items), 'ok');
    assert.equal(isAvailable(quests, state, id), false);
  }
  for (const [id, boss] of [['first_name', 'matron'], ['second_name', 'smith'], ['last_name', 'unremembered']]) {
    assert.ok(isAvailable(quests, state, id), id);
    acceptQuest(quests[id], id, state, items);
    assert.equal(isReady(quests[id], id, state), false);
    recordBossKill(state, boss, bosses[boss]);
    assert.equal(finishQuest(quests[id], id, state, items), 'ok');
  }
  assert.equal(countItem(state.inventory, 'stew'), 2);
});

test('what was done before a quest began counts, and the first quest can be skipped', () => {
  const state = fresh();
  zoneMemory(state, 'forest').opened.push('forest_bridge', 'goblin_camp');
  zoneMemory(state, 'village').opened.push('village_gate');
  acceptQuest(quests.stolen_key, 'stolen_key', state, items);
  assert.equal(isReady(quests.stolen_key, 'stolen_key', state), true);
  assert.equal(isAvailable(quests, state, 'crossing'), false);
});

test('kills count only while the quest is active, and never past the goal', () => {
  const state = fresh();
  assert.deepEqual(recordKill(quests, state, 'wolf'), []);
  acceptQuest(quests.thin_pack, 'thin_pack', state, items);
  for (let i = 0; i < 7; i++) recordKill(quests, state, 'wolf');
  recordKill(quests, state, 'boar');
  assert.deepEqual(progressOf(quests.thin_pack, 'thin_pack', state).map(({ have }) => have), [5]);
  assert.equal(finishQuest(quests.thin_pack, 'thin_pack', state, items), 'ok');
  assert.ok(isAvailable(quests, state, 'old_bears'));
  acceptQuest(quests.marked_one, 'marked_one', state, items);
  assert.deepEqual(recordKill(quests, state, 'wolf'), []);
  assert.deepEqual(recordKill(quests, state, 'wolf', true), ['marked_one']);
});

test('things to bring are handed over, but never when the reward does not fit', () => {
  const state = fresh();
  acceptQuest(quests.medicine, 'medicine', state, items);
  state.inventory = new Array(24).fill(null).map(() => ({ id: 'club', qty: 1 }));
  state.inventory[0] = { id: 'gel', qty: 8 };
  state.inventory[1] = { id: 'mushroom', qty: 5 };
  assert.equal(finishQuest(quests.medicine, 'medicine', state, items), 'full');
  assert.deepEqual([countItem(state.inventory, 'gel'), state.quests.medicine.status], [8, 'active']);
  state.inventory[2] = null;
  assert.equal(finishQuest(quests.medicine, 'medicine', state, items), 'ok');
  assert.deepEqual(['gel', 'mushroom', 'salve'].map((id) => countItem(state.inventory, id)), [2, 1, 3]);
  const full = fresh();
  full.inventory.fill({ id: 'club', qty: 1 });
  assert.equal(acceptQuest(quests.letter, 'letter', full, items), 'full');
  assert.equal(full.quests.letter, undefined);
});

test('buying and selling move gold and goods, and shops refill the next day', () => {
  const state = fresh();
  const rules = balance.shops;
  let today = shopToday(state, 'hale', shops.hale, 1);
  assert.equal(buyOne(state, today, 'copper_sword', items), 'gold');
  state.player.gold = 130;
  assert.equal(buyOne(state, today, 'copper_sword', items), 'ok');
  assert.deepEqual([state.player.gold, today.gold, today.stock.copper_sword], [20, 230, undefined]);
  assert.equal(buyOne(state, today, 'copper_sword', items), 'none');
  assert.equal(sellOne(state, today, 'berries', shops.hale, items, rules), 'refused');
  assert.equal(sellOne(state, today, 'copper_sword', shops.hale, items, rules), 'ok');
  assert.deepEqual([state.player.gold, today.stock.copper_sword], [47, 1]);
  today.gold = 0;
  addItem(state.inventory, 'wood', 1, items);
  assert.equal(sellOne(state, today, 'wood', shops.hale, items, rules), 'gold');
  assert.equal(shopToday(state, 'hale', shops.hale, 1).gold, 0);
  today = shopToday(state, 'hale', shops.hale, 2);
  assert.deepEqual([today.gold, today.stock.copper_bar], [120, 3]);
  assert.equal(shops.hale.stock.copper_sword, 1, 'the data itself never changes');
});

test('everything has a price except quest items', () => {
  for (const [id, { price, category }] of Object.entries(items)) assert.equal(price > 0, category !== 'quest', id);
  for (const shop of Object.values(shops)) for (const id of Object.keys(shop.stock)) assert.ok(items[id].price, id);
});

/** The cheapest way to get each item, buying or crafting. `free` is how often crafting costs nothing. */
function cheapest(free) {
  const cost = Object.fromEntries(Object.entries(items).map(([id, { price }]) => [id, price]));
  for (let round = 0; round < 10; round++) {
    for (const { output, needs } of Object.values(recipes)) {
      const made = Object.entries(needs).reduce((sum, [id, qty]) => sum + cost[id] * qty, 0) / output.qty;
      cost[output.id] = Math.min(cost[output.id], made * (1 - free));
    }
  }
  return cost;
}

test('no free money: nothing sells for more than 90% of the cheapest way to get it', () => {
  const cost = cheapest(0);
  const withThrifty = cheapest(skills.thrifty.stats.thrifty);
  for (const [id, item] of Object.entries(items)) {
    if (!item.price) continue;
    const sold = sellPrice(item, balance.shops);
    assert.ok(sold <= cost[id] * 0.9, `${id}: ${cost[id]}`);
    assert.ok(sold < withThrifty[id], `${id}: even with Thrifty there is no profit`);
  }
});
