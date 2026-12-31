import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const json = (file) => JSON.parse(fs.readFileSync(new URL(`../${file}`, import.meta.url)));
const assets = json('src/data/assets.json');
const zones = json('src/data/zones.json');

function pngSize(file) {
  const data = fs.readFileSync(new URL(`../public/${file}`, import.meta.url));
  assert.equal(data.toString('latin1', 1, 4), 'PNG', file);
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
}

test('the palette has at most 48 unique colors', () => {
  const colors = Object.values(json('src/data/palette.json'));
  assert.ok(colors.length <= 48);
  assert.equal(new Set(colors).size, colors.length);
});

test('sprite sheets exist and hold every animation frame', () => {
  for (const [key, sheet] of Object.entries(assets.sheets)) {
    const { width, height } = pngSize(sheet.file);
    assert.equal(width % sheet.frameWidth, 0, key);
    const frames = (width / sheet.frameWidth) * (height / sheet.frameHeight);
    const set = assets.directional[key];
    if (set) assert.equal(width, set.columns * sheet.frameWidth, key);
    for (const animation of Object.values(assets.animations)) {
      if (animation.sheet === key) assert.ok(animation.from + animation.count <= frames, key);
    }
    if (key === 'items') {
      for (const item of Object.values(json('src/data/items.json'))) assert.ok(item.icon < frames);
    }
  }
  for (const file of Object.values(assets.images)) pngSize(file);
});

for (const [id, zone] of Object.entries(zones.zones)) {
  const map = json(`public/${zone.map.file}`);
  const layer = (name) => map.layers.find((entry) => entry.name === name);

  test(`${id}: map has the layers and tileset the game expects`, () => {
    for (const name of ['ground', 'detail', 'solid', 'above']) {
      assert.equal(layer(name)?.data.length, map.width * map.height, name);
    }
    const [tileset] = map.tilesets;
    assert.equal(tileset.name, zone.tileset.key);
    assert.deepEqual(pngSize(zone.tileset.file), {
      width: tileset.imagewidth,
      height: tileset.imageheight
    });
  });

  test(`${id}: nearly all open ground can be reached from the start point`, () => {
    const spawn = layer('objects').objects.find((object) => object.name === 'spawn');
    const solid = new Set(
      map.tilesets[0].tiles
        .filter((tile) => tile.properties?.some((p) => p.name === 'solid' && p.value))
        .map((tile) => tile.id + map.tilesets[0].firstgid)
    );
    // Gates count as open: this checks that the way behind them is not blocked by something else.
    const gates = layer('objects').objects.filter((object) => object.type === 'gate');
    const inGate = (x, y) => gates.some((g) => x >= g.x && y >= g.y && x < g.x + g.width && y < g.y + g.height);
    const blocked = layer('solid').data.map(
      (tile, i) => solid.has(tile) && !inGate((i % map.width) * 16, Math.floor(i / map.width) * 16)
    );
    const start = Math.floor(spawn.y / 16) * map.width + Math.floor(spawn.x / 16);
    assert.ok(!blocked[start], 'start point is inside something solid');

    const seen = new Set([start]);
    const queue = [start];
    while (queue.length > 0) {
      const tile = queue.pop();
      const x = tile % map.width;
      const next = [tile - map.width, tile + map.width];
      if (x > 0) next.push(tile - 1);
      if (x < map.width - 1) next.push(tile + 1);
      for (const other of next) {
        if (blocked[other] !== false || seen.has(other)) continue;
        seen.add(other);
        queue.push(other);
      }
    }
    const open = blocked.filter((value) => !value).length;
    assert.ok(seen.size / open > 0.97, `only ${seen.size} of ${open} open tiles are reachable`);
  });
}

test('the hands are known in every picture of the player', () => {
  const read = (name) => JSON.parse(fs.readFileSync(new URL(`../src/data/${name}.json`, import.meta.url)));
  const { directional, sheets } = read('assets');
  for (const [sheet, sides] of Object.entries(read('hands'))) {
    assert.deepEqual(Object.keys(sides), directional[sheet].rows);
    for (const spots of Object.values(sides)) {
      assert.equal(spots.length, directional[sheet].columns);
      for (const [mainX, mainY, offX, offY] of spots) {
        assert.ok(Math.max(mainX, offX) < sheets[sheet].frameWidth && Math.max(mainY, offY) < sheets[sheet].frameHeight);
      }
    }
  }
});
