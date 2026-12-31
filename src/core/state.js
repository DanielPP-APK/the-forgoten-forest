import { emptyEquipment } from '../systems/equipmentRules.js';
import { addItem } from '../systems/inventoryRules.js';

export const SAVE_VERSION = 10;

/** A new game. The result is plain data, because it is exactly what gets saved. */
export function createState(balance, items, startZone) {
  const inventory = new Array(balance.inventory.slots).fill(null);
  for (const { id, qty } of balance.player.startItems) addItem(inventory, id, qty, items);
  return {
    playSeconds: 0,
    player: {
      name: null, // given back at the end of the story
      zone: startZone,
      x: null, // null means the zone's start point
      y: null,
      facing: 'down',
      gold: 0,
      level: 1,
      exp: 0,
      points: 0,
      attributes: { strength: 0, agility: 0, vitality: 0, endurance: 0, intellect: 0 },
      freeReset: false, // may every attribute point be taken back once?
      spell: null, // the spell that F casts
      equipment: emptyEquipment(), // item ids; worn items are not in the bag
      skills: [], // ids from skills.json
      effects: {}, // name: seconds left
      discovered: [], // item ids found so far
      stats: { ...balance.player.startStats, staminaDelay: 0, exhausted: false }
    },
    inventory,
    quests: {}, // id: { status, counts }, see questRules.js
    trackedQuest: null, // the quest shown on the HUD
    bosses: {}, // id: { kills, returnsAt }, see bossRules.js
    shops: {}, // id: { day, gold, stock }, see shopRules.js
    quickSlots: ['berries', ...new Array(balance.inventory.quickSlots - 1).fill(null)],
    world: { minutes: balance.clock.startMinute, torchUntil: 0, respawn: null, graves: [], zones: {}, weather: { kind: 'clear', until: balance.clock.startMinute + balance.weather.firstClearMinutes } }
  };
}

/** Per-zone memory, created the first time it is needed. */
export function zoneMemory(state, zoneId) {
  return (state.world.zones[zoneId] ??= { nodes: {}, campfires: [], spawns: {}, placed: [], opened: [] });
}
