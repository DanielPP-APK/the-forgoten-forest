import { addItem } from '../systems/inventoryRules.js';

const CHEST_SLOTS = 24;
const PER_ROW = 8;
const FIRST = { x: 8, y: 54 }; // open ground just south of the forest's start point

/**
 * Upgrade a save from the test map, which no longer exists. The player starts at the edge of the
 * forest; everything built, stored or lost to a grave waits there in chests.
 */
export function moveToForest(state, items) {
  const { player, world } = state;
  const things = [];
  let ownChests = 0;
  for (const { placed, campfires } of Object.values(world.zones)) {
    for (const { type, items: stored = [] } of placed) {
      things.push(...stored.filter(Boolean));
      if (type === 'chest') ownChests += 1;
      else things.push({ id: type, qty: 1 });
    }
    things.push(...campfires.map(() => ({ id: 'campfire', qty: 1 })));
  }
  for (const grave of world.graves) things.push(...grave.items.filter(Boolean));

  const chests = [];
  const store = (id, qty) => {
    let left = qty;
    for (const chest of chests) left = addItem(chest, id, left, items);
    while (left > 0) {
      chests.push(new Array(CHEST_SLOTS).fill(null));
      left = addItem(chests.at(-1), id, left, items);
    }
  };
  for (const { id, qty } of things) store(id, qty);
  // Their own chests are standing there already; any that are left over go inside.
  if (ownChests > chests.length) store('chest', ownChests - Math.max(1, chests.length));

  const placed = chests.map((stored, i) => ({
    type: 'chest', x: FIRST.x + (i % PER_ROW) * 2, y: FIRST.y + Math.floor(i / PER_ROW) * 2, items: stored
  }));
  Object.assign(player, { zone: 'forest', x: null, y: null });
  player.stats.temperature = 50;
  Object.assign(world, {
    respawn: null,
    graves: [],
    weather: { kind: 'clear', until: Math.round(world.minutes) + 480 },
    movedAt: state.playSeconds,
    zones: { forest: { nodes: {}, campfires: [], spawns: {}, placed, opened: [] } }
  });
  return state;
}
