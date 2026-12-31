import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { SaveManager } from '../src/core/SaveManager.js';
import { moveToForest } from '../src/core/moveToForest.js';
import { SAVE_VERSION, createState, zoneMemory } from '../src/core/state.js';
import { resetPoints } from '../src/systems/progressionRules.js';
import { countItem } from '../src/systems/inventoryRules.js';

const data = (name) => JSON.parse(fs.readFileSync(new URL(`../src/data/${name}.json`, import.meta.url)));
const [items, balance, { zones }] = ['items', 'balance', 'zones'].map(data);
const KEY = 'forgotten-forest:1';

function setup() {
  const map = new Map();
  const storage = {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
    removeItem: (key) => map.delete(key)
  };
  return { map, storage, saves: new SaveManager(storage, { items, zones }), state: createState(balance, items, 'forest') };
}

test('a save comes back exactly as it was', () => {
  const { saves, state } = setup();
  state.player.x = 12.5;
  assert.equal(saves.save('1', state), true);
  const loaded = saves.load('1');
  assert.equal(loaded.status, 'ok');
  assert.deepEqual(loaded.state, state);
  assert.equal(saves.load('2').status, 'empty');
});

test('damaged saves are reported, and the previous one can be restored', () => {
  const { map, saves, state } = setup();
  saves.save('1', state);
  state.player.gold = 9;
  saves.save('1', state);
  for (const broken of ['{oops', 'null', '{}', map.get(KEY).replace('"gold":9', '"gold":999')]) {
    map.set(KEY, broken);
    const result = saves.load('1');
    assert.equal(result.status, 'damaged', broken.slice(0, 20));
    assert.equal(result.hasBackup, true);
  }
  assert.equal(saves.restoreBackup('1'), true);
  assert.equal(saves.load('1').state.player.gold, 0);
});

test('a damaged save never replaces a good backup', () => {
  const { map, saves, state } = setup();
  saves.save('1', state);
  saves.save('1', state);
  map.set(KEY, 'broken');
  saves.save('1', state);
  map.set(KEY, 'broken');
  assert.equal(saves.load('1').hasBackup, true);
});

test('valid files with impossible contents are refused', () => {
  const { saves, state } = setup();
  for (const spoil of [
    (s) => (s.player.zone = 'nowhere'),
    (s) => (s.inventory[0] = { id: 'unknown', qty: 1 }),
    (s) => delete s.world.graves,
    (s) => (s.player.stats.health = null)
  ]) {
    const bad = structuredClone(state);
    spoil(bad);
    saves.save('1', bad);
    assert.equal(saves.load('1').status, 'damaged');
  }
});

test('saves from a newer game are left alone', () => {
  const { map, saves, state } = setup();
  saves.save('1', state);
  map.set(KEY, map.get(KEY).replace('"version":10', '"version":99'));
  assert.equal(saves.load('1').status, 'newer');
});

test('blocked or full storage does not crash', () => {
  const fail = () => {
    throw new Error('blocked');
  };
  const saves = new SaveManager({ getItem: fail, setItem: fail, removeItem: fail }, { items, zones });
  const warn = console.warn;
  console.warn = () => {};
  assert.equal(saves.save('1', {}), false);
  assert.equal(saves.load('1').status, 'empty');
  saves.remove('1');
  console.warn = warn;
});

test('a stage 2 save is upgraded and keeps its contents', () => {
  const { map, saves } = setup();
  map.set(KEY, fs.readFileSync(new URL('./fixtures/save-v1.json', import.meta.url), 'utf8').trim());
  const { status, state } = saves.load('1');
  assert.equal(status, 'ok');
  assert.equal(state.player.level, 1);
  assert.deepEqual(state.inventory[1], { id: 'wood', qty: 12 });
  assert.ok(state.player.discovered.includes('wood'));
  assert.deepEqual(Object.keys(state.world.zones), ['forest']);
  assert.equal(state.world.zones.forest.placed[0].items[0].id, 'campfire');
});

test('a stage 3 save keeps worn weapons, but no longer in the bag', () => {
  const { map, saves } = setup();
  map.set(KEY, fs.readFileSync(new URL('./fixtures/save-v2.json', import.meta.url), 'utf8').trim());
  const { status, state } = saves.load('1');
  assert.equal(status, 'ok');
  assert.deepEqual([state.player.equipment.main, state.player.equipment.off], ['club', 'bow']);
  assert.equal(state.player.equipment.head, null);
  const ids = state.inventory.filter(Boolean).map(({ id }) => id);
  assert.ok(!ids.includes('club') && !ids.includes('bow') && ids.includes('arrow'));
  assert.deepEqual([state.player.level, state.player.attributes.strength], [4, 4]);
  assert.equal(state.player.zone, 'forest');
});

test('a stage 4 save moves to the forest with everything that was built or stored', () => {
  const { map, saves } = setup();
  map.set(KEY, fs.readFileSync(new URL('./fixtures/save-v3.json', import.meta.url), 'utf8').trim());
  const { status, state } = saves.load('1');
  assert.equal(status, 'ok');
  const { player, world, inventory } = state;
  assert.deepEqual([player.zone, player.x, player.level, player.equipment.main], ['forest', null, 7, 'copper_sword']);
  assert.equal(countItem(inventory, 'wood'), 20);
  assert.deepEqual([world.respawn, world.graves.length, world.weather.kind], [null, 0, 'clear']);
  const { placed } = world.zones.forest;
  assert.deepEqual(placed.map(({ type }) => type), ['chest']);
  const stored = (id) => countItem(placed[0].items, id);
  assert.deepEqual(
    ['copper_bar', 'hide', 'workbench', 'shelter', 'campfire', 'fang', 'chest'].map(stored),
    [9, 61, 1, 1, 1, 4, 0]
  );
});

test('a stage 5 save keeps the opened world and gets an empty quest list', () => {
  const { map, saves } = setup();
  map.set(KEY, fs.readFileSync(new URL('./fixtures/save-v4.json', import.meta.url), 'utf8').trim());
  const { status, state } = saves.load('1');
  assert.equal(status, 'ok');
  assert.deepEqual([state.quests, state.shops, state.trackedQuest], [{}, {}, null]);
  assert.deepEqual([state.player.zone, state.player.level, state.world.weather.kind], ['village', 9, 'rain']);
  assert.ok(state.world.zones.forest.opened.includes('forest_bridge'));
  assert.equal(state.world.zones.village.placed.length, 1);
});

test('a stage 6 save keeps its quests, and nothing is buried under the new rockfall', () => {
  const { map, saves } = setup();
  map.set(KEY, fs.readFileSync(new URL('./fixtures/save-v5.json', import.meta.url), 'utf8').trim());
  const { status, state } = saves.load('1');
  assert.equal(status, 'ok');
  assert.deepEqual(state.player.skills, []);
  assert.deepEqual([state.quests.thin_pack.counts, state.shops.pell.gold, state.trackedQuest], [[3], 60, 'thin_pack']);

  const { layers, width } = JSON.parse(fs.readFileSync(new URL('../public/assets/maps/map_wilderness.json', import.meta.url)));
  const isFree = (x, y) => layers.find(({ name }) => name === 'solid').data[y * width + x] === 0;
  const { placed, campfires } = state.world.zones.wilderness;
  assert.deepEqual(placed.map(({ type }) => type), ['shelter', 'chest', 'workbench']);
  assert.equal(placed[1].items[0].qty, 7);
  assert.deepEqual([placed[2].x, placed[2].y], [40, 60], 'what was not in the way stays');
  const tile = ({ x, y }) => ({ x: Math.floor(x / 16), y: Math.floor(y / 16) });
  const spots = [placed[0], { x: placed[0].x + 1, y: placed[0].y }, placed[1], ...campfires.map(tile)];
  const people = [state.player, state.world.respawn, state.world.graves[0]].map(tile);
  for (const { x, y } of [...spots, ...people]) assert.ok(isFree(x, y) && x < 90, `${x},${y}`);
  assert.equal(new Set([...spots, ...people].map(({ x, y }) => `${x},${y}`)).size, 7, 'no two in one place');
});

test('a stage 7 save gets Intellect and one free reset, and keeps the rest', () => {
  const { map, saves } = setup();
  map.set(KEY, fs.readFileSync(new URL('./fixtures/save-v6.json', import.meta.url), 'utf8').trim());
  const { status, state } = saves.load('1');
  assert.equal(status, 'ok');
  const { player } = state;
  assert.deepEqual([player.attributes.intellect, player.attributes.strength, player.points, player.freeReset], [0, 10, 3, true]);
  assert.deepEqual([state.bosses, player.spell, player.skills.length, state.quests.hall_of_names.status], [{}, null, 5, 'done']);
  assert.equal(resetPoints(player), true);
  assert.deepEqual([player.points, Object.values(player.attributes)], [26, [0, 0, 0, 0, 0]]);
  assert.equal(resetPoints(player), false, 'only once');
  assert.equal(createState(balance, items, 'forest').player.freeReset, false);
  state.bosses.matron = { kills: 1 };
  saves.save('1', state);
  assert.equal(saves.load('1').status, 'damaged');
});

test('a stage 8A save gets no name yet, and keeps bosses, spells and epic gear', () => {
  const { map, saves } = setup();
  map.set(KEY, fs.readFileSync(new URL('./fixtures/save-v7.json', import.meta.url), 'utf8').trim());
  const { status, state } = saves.load('1');
  assert.equal(status, 'ok');
  assert.deepEqual([state.player.name, state.player.spell, state.player.equipment.main, state.bosses.smith.kills], [null, 'veilstep', 'briarblade', 1]);
  state.player.name = 'Ana';
  saves.save('1', state);
  assert.equal(saves.load('1').state.player.name, 'Ana');
  state.player.name = ' '.repeat(3);
  saves.save('1', state);
  assert.equal(saves.load('1').status, 'damaged');
});

test('a finished game from the release check loads unchanged', () => {
  const { map, saves } = setup();
  const text = fs.readFileSync(new URL('./fixtures/save-v10.json', import.meta.url), 'utf8').trim();
  map.set(KEY, text);
  const { status, state } = saves.load('1');
  assert.equal(status, 'ok');
  assert.deepEqual(state, JSON.parse(text).state);
  assert.deepEqual([state.player.name, state.quests.last_name.status], ['Robin', 'done']);
});

test('a save of every version can be loaded', () => {
  for (let version = 1; version <= SAVE_VERSION; version++) {
    const { map, saves } = setup();
    const text = fs.readFileSync(new URL(`./fixtures/save-v${version}.json`, import.meta.url), 'utf8').trim();
    assert.equal(JSON.parse(text).version, version);
    map.set(KEY, text);
    assert.equal(saves.load('1').status, 'ok', `version ${version}`);
  }
});

test('damaged quests and shops are noticed', () => {
  const { saves, state } = setup();
  for (const spoil of [
    (s) => delete s.quests,
    (s) => (s.quests.letter = { status: 'active' }),
    (s) => (s.shops.pell = { day: 1, gold: 5, stock: { unknown: 1 } }),
    (s) => (s.shops.pell = { day: 1, gold: 5 })
  ]) {
    const bad = structuredClone(state);
    spoil(bad);
    saves.save('1', bad);
    assert.equal(saves.load('1').status, 'damaged');
  }
});

test('many chests are moved without losing anything', () => {
  const old = JSON.parse(fs.readFileSync(new URL('./fixtures/save-v3.json', import.meta.url), 'utf8')).state;
  const chest = () => ({ type: 'chest', x: 1, y: 1, items: Array.from({ length: 24 }, () => ({ id: 'wood', qty: 50 })) });
  old.world.zones.test.placed = [chest(), chest(), chest(), { type: 'chest', x: 1, y: 1, items: new Array(24).fill(null) }];
  const { placed } = moveToForest(old, items).world.zones.forest;
  const total = (id) => placed.reduce((sum, { items: stored }) => sum + countItem(stored, id), 0);
  assert.equal(total('wood'), 3 * 24 * 50);
  assert.equal(new Set(placed.map(({ x, y }) => `${x},${y}`)).size, placed.length);
  assert.ok(placed.length + total('chest') >= 4);
});

test('chests are saved, and a damaged chest is noticed', () => {
  const { saves, state } = setup();
  const zone = zoneMemory(state, 'forest');
  zone.placed.push({ type: 'chest', x: 5, y: 6, items: [{ id: 'wood', qty: 3 }, null] });
  saves.save('1', state);
  assert.deepEqual(saves.load('1').state, state);
  zone.placed[0].items[0].id = 'unknown';
  saves.save('1', state);
  assert.equal(saves.load('1').status, 'damaged');
});
