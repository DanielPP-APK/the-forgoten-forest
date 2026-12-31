import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { SaveManager } from '../src/core/SaveManager.js';
import { createState, zoneMemory } from '../src/core/state.js';
import { applyDeath } from '../src/systems/deathRules.js';
import { countItem, fits, rollYields } from '../src/systems/inventoryRules.js';
import { acceptQuest, finishQuest, isAvailable } from '../src/systems/questRules.js';
import {
  digResult, isCleared, isDug, mapStep, owns, spotsOf, wantedSpot, withoutRepeats
} from '../src/systems/treasureRules.js';

const json = (file) => JSON.parse(fs.readFileSync(new URL(`../${file}`, import.meta.url)));
const [items, balance, quests, gates, caches, loot, treasures, { zones, start }] =
  ['items', 'balance', 'quests', 'gates', 'caches', 'loot', 'treasures', 'zones'].map((name) => json(`src/data/${name}.json`));
const { hunts } = treasures;
const maps = Object.fromEntries(Object.entries(zones).map(([id, { map }]) => [id, json(`public/${map.file}`)]));
const objects = (id, type) => maps[id].layers.at(-1).objects.filter((o) => o.type === type);
const value = (object, name) => object.properties.find((entry) => entry.name === name)?.value;
const tileOf = ({ x, y }) => [Math.floor(x / 16), Math.floor(y / 16)];
const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const fresh = () => createState(balance, items, start);
const dungeons = ['cellar', 'mine', 'house'];

/** Tiles that can be walked to from a point, with some gates open. */
function walk(id, from, open = []) {
  const { width, tilesets: [{ tiles }], layers } = maps[id];
  const solid = new Set(tiles.filter((t) => t.properties.some((p) => p.name === 'solid')).map((t) => t.id + 1));
  const data = [...layers.find(({ name }) => name === 'solid').data];
  for (const gate of objects(id, 'gate').filter(({ name }) => open.includes(name))) {
    for (let y = gate.y / 16; y < (gate.y + gate.height) / 16; y++) for (let x = gate.x / 16; x < (gate.x + gate.width) / 16; x++) data[y * width + x] = 0;
  }
  const seen = new Set();
  const queue = [tileOf(from)];
  while (queue.length > 0) {
    const [x, y] = queue.pop();
    const key = y * width + x;
    if (x < 0 || x >= width || key < 0 || key >= data.length || seen.has(key) || solid.has(data[key])) continue;
    seen.add(key);
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  return {
    on: (object) => seen.has(tileOf(object)[1] * width + tileOf(object)[0]),
    beside: (object) => {
      const [left, top] = tileOf(object);
      for (let y = top; y < top + Math.max(1, object.height / 16); y++) {
        for (let x = left; x < left + Math.max(1, object.width / 16); x++) {
          if ([1, -1, width, -width].some((step) => seen.has(y * width + x + step))) return true;
        }
      }
      return false;
    }
  };
}

test('every hunt is given after its boss, and every place on it can be reached', () => {
  const everyGate = Object.keys(gates);
  assert.deepEqual(Object.values(hunts).map(({ quest }) => quests[quest].after[0]), ['first_name', 'second_name', 'last_name']);
  for (const [id, { quest, item, prize, spots }] of Object.entries(hunts)) {
    assert.deepEqual(quests[quest].gives, [{ id: item, qty: 1 }]);
    assert.equal(items[item].use, 'map');
    assert.deepEqual(quests[quest].goals.map(({ names }) => names[0]), [...spots.map((spot) => spot.id), prize], id);
    for (const { id: name, zone, clue, loot: found = [], leadsTo } of spots) {
      const marks = objects(zone, 'dig').filter((o) => o.name === name);
      assert.equal(marks.length, 1, name);
      assert.ok(walk(zone, objects(zone, 'spawn')[0], everyGate).on(marks[0]), `${name} can be reached`);
      assert.ok(clue.length <= 90 && found.every((thing) => items[thing.id]), name);
      if (!leadsTo) continue;
      const { outside } = zones[leadsTo];
      const up = objects(zone, 'arrival').find((o) => o.name === `from_${leadsTo}`);
      assert.deepEqual(outside, { zone, x: up.x, y: up.y }, `${leadsTo}: graves stand at the entrance`);
      assert.ok(apart(up, marks[0]) > 20 && apart(up, marks[0]) < 60);
      assert.ok(objects(leadsTo, 'arrival').some((o) => o.name === 'entrance'));
      assert.ok(objects(leadsTo, 'cache').some((o) => o.name === prize));
    }
  }
  assert.deepEqual(spotsOf(hunts).map(({ leadsTo }) => leadsTo).filter(Boolean), dungeons);
});

test('a hunt from the first word to the reward, saved in the lists that already existed', () => {
  const state = fresh();
  const { quest, item, spots, prize } = hunts.garden;
  assert.equal(isAvailable(quests, state, quest), false);
  state.quests.first_name = { status: 'done', counts: [] };
  assert.ok(isAvailable(quests, state, quest));
  assert.equal(wantedSpot(hunts, state, 'garden'), null);
  acceptQuest(quests[quest], quest, state, items);
  assert.equal(countItem(state.inventory, item), 1);
  for (const [i, spot] of spots.entries()) {
    assert.deepEqual([wantedSpot(hunts, state, 'garden').id, mapStep(hunts, state, 'garden')], [spot.id, i]);
    zoneMemory(state, spot.zone).opened.push(spot.id);
    assert.ok(isDug(state, spot));
  }
  assert.deepEqual([wantedSpot(hunts, state, 'garden'), mapStep(hunts, state, 'garden')], [null, 1]);
  assert.equal(finishQuest(quests[quest], quest, state, items), 'missing');
  zoneMemory(state, 'cellar').opened.push(prize);
  assert.equal(finishQuest(quests[quest], quest, state, items), 'ok');
});

test('digging says how close you are', () => {
  assert.deepEqual([0, 26, 27, 60, 61, 160, 161].map((gap) => digResult(gap, treasures)), ['found', 'found', 'close', 'close', 'near', 'near', 'nothing']);
});

test('the dungeons can be finished in order, and never without what they ask for', () => {
  const order = {
    cellar: [['cellar_store', 'cellar_roots_1'], ['cellar_roots_2'], ['cellar_store_2', 'cellar_roots_3'], ['cellar_roots_4'], ['cellar_roots_5'], ['cellar_store_3', 'cellar_roots_6'], ['cellar_prize']],
    mine: [['mine_lamp_1', 'mine_lamp_2', 'mine_store', 'mine_door_1'], ['mine_lamp_3', 'mine_lamp_4', 'mine_lamp_5', 'mine_store_2', 'mine_door_2'], ['mine_lamp_6', 'mine_lamp_7', 'mine_lamp_8', 'mine_door_3'], ['mine_lamp_9', 'mine_lamp_10', 'mine_store_3', 'mine_lamp_11', 'mine_door_4'], ['mine_prize']],
    house: [['a', 'house_store', 'house_door_1'], ['b', 'house_door_2'], ['c', 'house_door_3'], ['d', 'house_store_2', 'house_door_4'], ['e', 'house_door_5'], ['f', 'house_door_6'], ['g', 'house_door_7'], ['house_prize']]
  };
  for (const [id, steps] of Object.entries(order)) {
    const entrance = objects(id, 'arrival').find(({ name }) => name === 'entrance');
    const places = (name) => ['cache', 'beacon', 'gate', 'enemies'].flatMap((type) => objects(id, type)).filter((o) => o.name === name || value(o, 'room') === name);
    const open = [];
    steps.forEach((step, i) => {
      const area = walk(id, entrance, open);
      for (const [j, names] of steps.entries()) {
        for (const object of names.flatMap(places)) assert.equal(area.beside(object), j <= i, `${id}: ${object.name} at step ${i}`);
      }
      open.push(...step.filter((name) => gates[name]));
    });
    for (const point of [...objects(id, 'enemies'), ...objects(id, 'vent')]) assert.ok(apart(point, entrance) > 110, `${id}: ${point.name} is too close to the entrance`);
    for (const { name } of objects(id, 'gate')) {
      const { lamps, room, needs } = gates[name];
      assert.ok(lamps || room || Object.keys(needs).length > 0, name);
      for (const lamp of lamps ?? []) assert.ok(objects(id, 'beacon').some((o) => o.name === lamp));
      if (room) assert.ok(objects(id, 'enemies').some((o) => value(o, 'room') === room));
    }
  }
  // The chests before each wall of roots hold enough torches, with one to spare for light.
  let torches = 0;
  for (const name of order.cellar.flat()) {
    torches += caches[name]?.find(({ id }) => id === 'torch')?.qty ?? 0;
    torches -= gates[name]?.needs.torch ?? 0;
    assert.ok(torches >= 1, name);
  }
  assert.ok(isCleared(['4:0', '4:1'], { '4:0': 10, '4:1': 12 }));
  assert.equal(isCleared(['4:0', '4:1'], { '4:0': 10 }), false);
  assert.equal(isCleared([], {}), false);
});

test('there is one of each mythical item: whoever has it finds a legendary instead', () => {
  const state = fresh();
  const [mythical, legendary] = Object.entries(treasures.instead)[0];
  const swap = (things) => withoutRepeats(things, state, treasures.instead).map(({ id }) => id);
  const things = [{ id: mythical, qty: 1 }, { id: 'wood', qty: 2 }];
  assert.deepEqual(swap(things), [mythical, 'wood']);
  const places = [
    () => (state.inventory[3] = { id: mythical, qty: 1 }),
    () => (state.player.equipment.main = mythical),
    () => (zoneMemory(state, 'village').placed = [{ id: 'chest', items: [null, { id: mythical, qty: 1 }] }]),
    () => (state.world.graves = [{ items: [{ id: mythical, qty: 1 }] }])
  ];
  for (const put of places) {
    put();
    assert.ok(owns(state, mythical));
    assert.deepEqual(swap(things), [legendary, 'wood']);
    state.inventory[3] = null;
    state.player.equipment.main = null;
    zoneMemory(state, 'village').placed = [];
    state.world.graves = [];
  }
  assert.equal(owns(state, mythical), false);
  for (const [better, other] of Object.entries(treasures.instead)) {
    assert.deepEqual([items[better].rarity, items[other].rarity], ['mythical', 'legendary']);
    assert.ok(Object.values(hunts).some(({ prize }) => caches[prize].some(({ id }) => id === better)));
    const drops = Object.values(loot).filter((table) => table.some(({ id }) => id === better));
    assert.equal(drops.length, 1);
    assert.equal(drops[0].find(({ id }) => id === better).chance, 0.01);
    assert.ok(rollYields(drops[0], () => 0.005).some(({ id }) => id === better));
    assert.ok(!rollYields(drops[0], () => 0.02).some(({ id }) => id === better));
  }
  assert.ok(items.nightroot.weapon.damage > items.remembrance.weapon.damage);
  const helmets = Object.values(items).filter(({ equip, rarity }) => equip === 'head' && rarity !== 'mythical');
  assert.ok(helmets.every(({ stats }) => stats.armor < items.crown_of_no_one.stats.armor));
});

test('what lies in a dungeon fits in an empty bag, and dying there leaves the grave outside', () => {
  for (const { prize } of Object.values(hunts)) assert.ok(fits(new Array(balance.inventory.slots).fill(null), caches[prize], items));
  for (const id of dungeons) {
    const state = fresh();
    state.player.zone = id;
    state.inventory[0] = { id: 'wood', qty: 5 };
    state.inventory[1] = { id: 'map_mine', qty: 1 };
    applyDeath(state, items, balance.player, balance.death, zones[id].outside);
    assert.equal(state.world.graves[0]?.zone, zones[id].outside.zone, id);
    assert.equal(countItem(state.inventory, 'map_mine'), 1);
  }
});

test('a save from stage 8B keeps everything and can start all three hunts', () => {
  const map = new Map([['forgotten-forest:1', fs.readFileSync(new URL('./fixtures/save-v8.json', import.meta.url), 'utf8').trim()]]);
  const storage = { getItem: (key) => map.get(key) ?? null, setItem: (key, text) => map.set(key, text), removeItem: (key) => map.delete(key) };
  const saves = new SaveManager(storage, { items, zones });
  const before = JSON.parse(map.get('forgotten-forest:1'));
  const { status, state } = saves.load('1');
  assert.equal(status, 'ok');
  assert.deepEqual(state, before.state);
  for (const { quest } of Object.values(hunts)) assert.ok(isAvailable(quests, state, quest));
});

test('a save from inside an old dungeon wakes up in front of it, with everything found', () => {
  const map = new Map([['forgotten-forest:1', fs.readFileSync(new URL('./fixtures/save-v9.json', import.meta.url), 'utf8').trim()]]);
  const storage = { getItem: (key) => map.get(key) ?? null, setItem: (key, text) => map.set(key, text), removeItem: (key) => map.delete(key) };
  const { status, state } = new SaveManager(storage, { items, zones }).load('1');
  assert.equal(status, 'ok');
  const { player, world } = state;
  assert.deepEqual({ zone: player.zone, x: player.x, y: player.y }, zones.mine.outside);
  assert.deepEqual([world.zones.mine.opened, world.zones.mine.spawns], [['mine_store'], {}]);
  assert.ok(world.zones.cellar.opened.includes('cellar_prize') && world.zones.cellar.opened.includes('cellar_roots_1'));
  assert.deepEqual([player.equipment.main, countItem(state.inventory, 'map_mine')], ['nightroot', 1]);
  assert.equal(wantedSpot(hunts, state, 'mine'), null, 'the way down stays open');
});
