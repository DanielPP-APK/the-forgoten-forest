import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { FROST_EDGES } from '../src/core/edges.js';
import { waveOrder } from '../src/core/waves.js';
import { lookOf, makeBit } from '../src/systems/particleRules.js';

const json = (file) => JSON.parse(fs.readFileSync(new URL(`../src/data/${file}.json`, import.meta.url)));
const effects = json('effects');
const palette = json('palette');
const kinds = [...Object.values(effects.drift), effects.sparks, ...effects.dust.grounds.map(({ colors }) => ({ ...effects.dust, colors }))];

test('small effects use pictures and colors that exist', () => {
  for (const kind of kinds) {
    for (const frame of kind.frames) assert.ok(frame >= 0 && frame < 9);
    for (const name of kind.colors) assert.ok(palette[name], name);
  }
  for (const { drift } of Object.values(json('zones').zones)) assert.ok(!drift || effects.drift[drift], drift);
});

test('a small effect fades in and out and always has a picture', () => {
  for (const kind of kinds) {
    const bit = makeBit(kind, 10, 20);
    assert.equal(lookOf(bit).alpha, 0);
    for (let part = 0; part <= 1; part += 0.05) assert.ok(kind.frames.includes(lookOf({ ...bit, age: bit.life * part }).frame));
    assert.ok(lookOf({ ...bit, age: bit.life / 2 }).alpha > 0.9);
    assert.equal(lookOf({ ...bit, age: bit.life }).alpha, 0);
  }
});

test('water keeps its kind in every frame', () => {
  assert.deepEqual(waveOrder(0), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(waveOrder(1), [1, 2, 3, 0, 5, 6, 7, 4]);
  assert.equal(FROST_EDGES + 15, 143, 'waves start after the frost edges');
});
