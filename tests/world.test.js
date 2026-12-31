import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createState } from '../src/core/state.js';
import { fits } from '../src/systems/inventoryRules.js';
import { deriveStats } from '../src/systems/progressionRules.js';
import { driftTemperature, pickWeather, targetTemperature } from '../src/systems/weatherRules.js';

const json = (file) => JSON.parse(fs.readFileSync(new URL(`../${file}`, import.meta.url)));
const [items, balance, attributes, gates, caches, { zones, start }] =
  ['items', 'balance', 'attributes', 'gates', 'caches', 'zones'].map((name) => json(`src/data/${name}.json`));
const maps = Object.fromEntries(Object.entries(zones).map(([id, zone]) => [id, json(`public/${zone.map.file}`)]));
const objects = (id, type) => maps[id].layers.find(({ name }) => name === 'objects').objects.filter((o) => o.type === type);
const value = (object, name) => object.properties.find((entry) => entry.name === name).value;

/** Tiles that can be walked to from a point. Closed gates block unless they are listed as open. */
function reachable(id, from, open = []) {
  const map = maps[id];
  const [tileset] = map.tilesets;
  const solid = new Set(tileset.tiles.filter((t) => t.properties.some((p) => p.name === 'solid')).map((t) => t.id + 1));
  const data = [...map.layers.find(({ name }) => name === 'solid').data];
  for (const gate of objects(id, 'gate').filter(({ name }) => open.includes(name))) {
    for (let y = gate.y / 16; y < (gate.y + gate.height) / 16; y++) {
      for (let x = gate.x / 16; x < (gate.x + gate.width) / 16; x++) data[y * map.width + x] = 0;
    }
  }
  const seen = new Set();
  const queue = [[Math.floor(from.x / 16), Math.floor(from.y / 16)]];
  while (queue.length > 0) {
    const [x, y] = queue.pop();
    const key = y * map.width + x;
    if (x < 0 || y < 0 || x >= map.width || y >= map.height || seen.has(key) || solid.has(data[key])) continue;
    seen.add(key);
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  return (object) => {
    for (let y = Math.floor(object.y / 16) - 1; y <= (object.y + object.height) / 16; y++) {
      for (let x = Math.floor(object.x / 16) - 1; x <= (object.x + object.width) / 16; x++) {
        if (x >= 0 && x < map.width && seen.has(y * map.width + x)) return true;
      }
    }
    return false;
  };
}
const spawn = (id) => objects(id, 'spawn')[0];

test('every exit leads to an arrival point that is not itself an exit', () => {
  assert.ok(zones[start]);
  for (const id of Object.keys(zones)) {
    for (const exit of objects(id, 'exit')) {
      const to = value(exit, 'to');
      const arrival = objects(to, 'arrival').find(({ name }) => name === value(exit, 'at'));
      assert.ok(arrival, `${id} to ${to}`);
      for (const { x, y, width, height } of objects(to, 'exit')) {
        assert.ok(arrival.x < x || arrival.x > x + width || arrival.y < y || arrival.y > y + height, `${to} would bounce`);
      }
    }
  }
});

test('gates and found chests are defined, and their contents fit in an empty bag', () => {
  for (const id of Object.keys(zones)) {
    for (const { name } of objects(id, 'gate')) for (const need of Object.keys(gates[name].needs)) assert.ok(items[need]);
    for (const { name } of objects(id, 'cache')) {
      for (const { id: item } of caches[name]) assert.ok(items[item], item);
      assert.ok(fits(new Array(balance.inventory.slots).fill(null), caches[name], items));
    }
  }
});

test('the gates really block the way, and the world can be opened in order', () => {
  const [toVillage] = objects('forest', 'exit');
  const camp = objects('forest', 'cache').find(({ name }) => name === 'goblin_camp');
  const closed = reachable('forest', spawn('forest'));
  assert.equal(closed(toVillage), false);
  assert.equal(closed(camp), true, 'the key can be reached before the bridge');
  assert.ok(caches.goblin_camp.some(({ id }) => id === 'gate_key'));
  assert.equal(reachable('forest', spawn('forest'), ['forest_bridge'])(toVillage), true);

  const toHighlands = objects('village', 'exit').find((exit) => value(exit, 'to') === 'wilderness');
  assert.equal(reachable('village', spawn('village'))(toHighlands), false);
  assert.equal(reachable('village', spawn('village'), ['village_gate'])(toHighlands), true);
  const highlands = reachable('wilderness', spawn('wilderness'));
  const [toCaves] = objects('wilderness', 'exit').filter((exit) => value(exit, 'to') === 'caves');
  assert.equal(highlands(toCaves), false);
  assert.ok(highlands(objects('wilderness', 'exit')[0]) && objects('wilderness', 'cache').every(highlands));
  assert.equal(reachable('wilderness', spawn('wilderness'), ['rockfall'])(toCaves), true);

  // All three shards lie on this side of the door they open.
  const deep = reachable('caves', spawn('caves'));
  const toRuins = objects('caves', 'exit').find((exit) => value(exit, 'to') === 'ruins');
  assert.equal(deep(toRuins), false);
  const shards = objects('caves', 'cache').filter(deep).flatMap(({ name }) => caches[name]).filter(({ id }) => id === 'rune_shard');
  assert.equal(shards.length, gates.rune_door.needs.rune_shard);
  assert.equal(reachable('caves', spawn('caves'), ['rune_door'])(toRuins), true);
  const halls = reachable('ruins', spawn('ruins'));
  const down = objects('ruins', 'exit').find((exit) => value(exit, 'to') === 'nameless');
  assert.ok([...objects('ruins', 'cache'), ...objects('ruins', 'exit').filter((exit) => exit !== down)].every(halls));
  assert.equal(halls(down), false);
  assert.equal(reachable('ruins', spawn('ruins'), ['nameless_door'])(down), true);
  // Nothing dangerous waits at an entrance.
  for (const id of ['caves', 'ruins']) {
    for (const arrival of [...objects(id, 'arrival'), spawn(id)]) {
      for (const point of objects(id, 'enemies')) {
        assert.ok(Math.hypot(point.x - arrival.x, point.y - arrival.y) > 110, `${id}: ${point.name} too close to ${arrival.name}`);
      }
    }
  }
});

test('weather follows the odds of the zone', () => {
  const odds = { clear: 6, rain: 2, fog: 2 };
  const kinds = [0, 0.59, 0.61, 0.79, 0.81, 0.99].map((roll) => pickWeather(odds, 0, balance.weather, () => roll).kind);
  assert.deepEqual(kinds, ['clear', 'clear', 'rain', 'rain', 'fog', 'fog']);
  assert.ok(pickWeather(odds, 1000, balance.weather).until > 1000);
});

test('temperature: what is safe, cold and too hot', () => {
  const { cold, freezing, hot } = balance.temperature;
  const at = (zone, hour, extra) =>
    targetTemperature({ base: zones[zone].temperature, minutes: hour * 60, weather: 'clear', warmth: 0, ...extra }, balance);
  const hide = 12;
  const fur = 25;
  assert.ok(at('forest', 9) > cold && at('forest', 23) > cold, 'the forest is mild');
  assert.ok(at('forest', 23, { weather: 'rain' }) < cold, 'rain at night is cold');
  assert.ok(at('forest', 23, { weather: 'rain', sheltered: true }) > cold);
  assert.ok(at('forest', 13, { warmth: hide }) <= hot, 'hide is fine at noon');
  assert.ok(at('forest', 13, { warmth: fur }) > hot, 'fur is too much at noon');
  assert.ok(at('wilderness', 23) < freezing);
  assert.ok(at('wilderness', 23, { warmth: hide }) < cold);
  assert.ok(at('wilderness', 23, { warmth: fur }) > cold);
  assert.ok(at('wilderness', 23, { byFire: true, weather: 'rain' }) > cold, 'a fire always helps');
  assert.ok(at('forest', 13, { byFire: true }) <= hot, 'a fire never overheats');
});

test('temperature drifts, and cold slows the player', () => {
  assert.equal(driftTemperature(50, 20, 10, balance.temperature), 42);
  assert.equal(driftTemperature(50, 49, 10, balance.temperature), 49);
  assert.equal(driftTemperature(20, 60, 2, balance.temperature), 26);
  const { player } = createState(balance, items, start);
  player.stats.temperature = 20;
  assert.equal(deriveStats(player, balance, attributes, items).speed, -0.1);
});
