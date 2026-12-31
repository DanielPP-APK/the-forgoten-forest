import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { EDGE_TILES, FROST_EDGES, edgeAt } from '../src/core/edges.js';
import { COLUMNS, ROWS, TILE } from '../tools/art/tile-index.mjs';

const look = (rows) => (x, y) => ({ g: 0, f: 20, p: 4, w: 8, t: 32 })[rows[y]?.[x]] ?? -1;

test('grass grows over the sides of paths and ponds that touch it', () => {
  const none = look([]);
  assert.equal(edgeAt(look(['ggg', 'ppp', 'ppp']), none, 1, 1), EDGE_TILES[1]);
  assert.equal(edgeAt(look(['ggg', 'gpg', 'ggg']), none, 1, 1), EDGE_TILES[15]);
  assert.equal(edgeAt(look(['ppp', 'ppp', 'ppp']), none, 1, 1), null);
  assert.equal(edgeAt(look(['ggg', 'ggg', 'ggg']), none, 1, 1), null, 'grass has no edge');
  assert.equal(edgeAt(look(['ggg', 'ppp', 'ggg']), look(['...', '.t.']), 1, 1), null, 'nothing is drawn over a tree on a path');
  assert.equal(edgeAt(look(['ggg', 'ggg', 'ggg']), look(['...', '.ww', '.ww']), 1, 1), EDGE_TILES[1 + 8], 'a pond lies on grass');
  assert.equal(edgeAt(look(['fff', 'ppp', 'ppp']), none, 1, 1), FROST_EDGES, 'frost has edges of its own');
  assert.equal(FROST_EDGES, COLUMNS * ROWS, 'and they start after the main sheet');
});

test('edge tiles use slots that nothing else uses', () => {
  const taken = new Set(Object.values(TILE));
  for (const tile of EDGE_TILES.slice(1)) assert.ok(!taken.has(tile), String(tile));
  for (const file of fs.readdirSync(new URL('../public/assets/maps/', import.meta.url))) {
    const { layers } = JSON.parse(fs.readFileSync(new URL(`../public/assets/maps/${file}`, import.meta.url)));
    const used = new Set(layers.flatMap(({ data }) => data ?? []));
    for (const tile of EDGE_TILES.slice(1)) assert.ok(!used.has(tile + 1), `${file}: ${tile}`);
  }
});
