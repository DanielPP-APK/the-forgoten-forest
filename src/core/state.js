import { addItem } from '../systems/inventoryRules.js';

export const SAVE_VERSION = 1;

/** A new game. The result is plain data, because it is exactly what gets saved. */
export function createState(balance, items, startZone) {
  const inventory = new Array(balance.inventory.slots).fill(null);
  for (const { id, qty } of balance.player.startItems) addItem(inventory, id, qty, items);
  return {
    playSeconds: 0,
    player: {
      zone: startZone,
      x: null, // null means the zone's start point
      y: null,
      facing: 'down',
      gold: 0,
      stats: { ...balance.player.startStats, staminaDelay: 0, exhausted: false }
    },
    inventory,
    quickSlots: ['berries', ...new Array(balance.inventory.quickSlots - 1).fill(null)],
    world: { minutes: balance.clock.startMinute, torchUntil: 0, respawn: null, graves: [], zones: {} }
  };
}

/** Per-zone memory, created the first time it is needed. */
export function zoneMemory(state, zoneId) {
  return (state.world.zones[zoneId] ??= { nodes: {}, campfires: [] });
}
