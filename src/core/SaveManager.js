import { emptyEquipment } from '../systems/equipmentRules.js';
import { removeItem } from '../systems/inventoryRules.js';
import { isName } from '../systems/nameRules.js';
import { addMagic } from './addMagic.js';
import { addName } from './addName.js';
import { clearCaveRoad } from './clearCaveRoad.js';
import { leaveDungeons } from './leaveDungeons.js';
import { moveToForest } from './moveToForest.js';
import { SAVE_VERSION } from './state.js';

const PREFIX = 'forgotten-forest:';

/** migrations[n] turns a version n state into version n + 1. */
const migrations = {
  // Stage 3 added levels, attributes, weapons, status effects and enemies.
  1: (state) => {
    Object.assign(state.player, {
      level: 1,
      exp: 0,
      points: 0,
      attributes: { strength: 0, agility: 0, vitality: 0, endurance: 0 },
      equipment: { main: null, off: null },
      effects: {},
      discovered: [...new Set(state.inventory.filter(Boolean).map(({ id }) => id))]
    });
    for (const zone of Object.values(state.world.zones)) zone.spawns = {};
    return state;
  },
  // Stage 4 added armor and things to build. Worn items moved out of the bag.
  2: (state) => {
    const { main, off } = state.player.equipment;
    const equipment = emptyEquipment();
    if (main && removeItem(state.inventory, main, 1)) equipment.main = main;
    if (off && removeItem(state.inventory, off, 1)) equipment.off = off;
    state.player.equipment = equipment;
    for (const zone of Object.values(state.world.zones)) zone.placed = [];
    return state;
  },
  // Stage 5 replaced the test map with real zones, and added weather and temperature.
  3: moveToForest,
  // Stage 6 added quests and shops.
  4: (state) => Object.assign(state, { quests: {}, trackedQuest: null, shops: {} }),
  // Stage 7 added skills, and a road to the caves.
  5: clearCaveRoad,
  // Stage 8 added Intellect, spells and bosses.
  6: addMagic,
  // The last boss gives the player a name.
  7: addName,
  // Treasure hunts keep to the lists that were already there. The new number is for older copies of
  // the game: they don't know the new items, and now say so instead of calling the save damaged.
  8: (state) => state,
  // The hidden dungeons were rebuilt, larger than before.
  9: leaveDungeons
};

function checksum(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(16);
}

/** Checks the parts the game relies on, so a damaged save is caught here and not mid-game. */
function isValid(state, { items, zones }) {
  const number = Number.isFinite;
  const { player, world, inventory, quickSlots } = state ?? {};
  const place = (value) => value === null || number(value);
  const slot = (value) => value === null || (items[value?.id] && number(value.qty) && value.qty > 0);
  const gear = (value) => value === null || Boolean(items[value]);
  const built = (value) =>
    items[value?.type]?.place && number(value.x) && number(value.y) && (!value.items || value.items.every(slot));
  const quest = (value) => ['active', 'done'].includes(value?.status) && Array.isArray(value.counts) && value.counts.every(number);
  const goods = (stock) => stock && Object.entries(stock).every(([id, qty]) => items[id] && number(qty));
  const shop = (value) => number(value?.day) && number(value.gold) && goods(value.stock);
  const boss = (value) => number(value?.kills) && number(value.returnsAt);
  return Boolean(
    state?.bosses && Object.values(state.bosses).every(boss) &&
    state?.quests && Object.values(state.quests).every(quest) && state.shops && Object.values(state.shops).every(shop) &&
    player && (player.name === null || isName(player.name)) && world && zones[player.zone] && place(player.x) && place(player.y) && number(player.gold) &&
      ['level', 'exp', 'points'].every((name) => number(player[name])) &&
      ['strength', 'agility', 'vitality', 'endurance', 'intellect'].every((name) => number(player.attributes?.[name])) &&
      Object.keys(emptyEquipment()).every((name) => gear(player.equipment?.[name])) && player.effects && Array.isArray(player.discovered) &&
      Array.isArray(player.skills) && player.skills.every((id) => typeof id === 'string') &&
      ['health', 'stamina', 'hunger', 'thirst', 'temperature'].every((name) => number(player.stats?.[name])) &&
      Array.isArray(inventory) && inventory.every(slot) && Array.isArray(quickSlots) &&
      number(state.playSeconds) && number(world.minutes) &&
      ['clear', 'rain', 'fog'].includes(world.weather?.kind) && number(world.weather.until) && Array.isArray(world.graves) &&
      world.graves.every((grave) => Array.isArray(grave.items) && grave.items.every(slot)) &&
      world.zones && typeof world.zones === 'object' &&
      Object.values(world.zones).every((zone) => Array.isArray(zone.opened) && Array.isArray(zone.placed) && zone.placed.every(built))
  );
}

/** Stores saves in localStorage, or anything with the same three methods. */
export class SaveManager {
  constructor(storage, content) {
    this.storage = storage;
    this.content = content;
  }

  /** Returns true if the save was written. The previous good save becomes the backup. */
  save(slot, state) {
    try {
      const key = PREFIX + slot;
      const previous = this.storage.getItem(key);
      if (previous && this.parse(previous).status === 'ok') this.storage.setItem(`${key}:backup`, previous);
      const body = JSON.stringify(state);
      this.storage.setItem(
        key,
        JSON.stringify({ version: SAVE_VERSION, savedAt: Date.now(), checksum: checksum(body), state })
      );
      return true;
    } catch (error) {
      console.warn('Saving failed:', error);
      return false;
    }
  }

  /** status is "ok", "empty", "damaged" or "newer" (made by a later version of the game). */
  load(slot) {
    const main = this.read(PREFIX + slot);
    const backup = main.status === 'damaged' && this.read(`${PREFIX}${slot}:backup`).status === 'ok';
    return { slot, ...main, hasBackup: backup };
  }

  restoreBackup(slot) {
    try {
      const backup = this.storage.getItem(`${PREFIX}${slot}:backup`);
      if (!backup || this.parse(backup).status !== 'ok') return false;
      this.storage.setItem(PREFIX + slot, backup);
      return true;
    } catch {
      return false;
    }
  }

  remove(slot) {
    try {
      this.storage.removeItem(PREFIX + slot);
      this.storage.removeItem(`${PREFIX}${slot}:backup`);
    } catch (error) {
      console.warn('Deleting failed:', error);
    }
  }

  read(key) {
    try {
      const text = this.storage.getItem(key);
      return text ? this.parse(text) : { status: 'empty' };
    } catch {
      return { status: 'empty' }; // storage is blocked, so there is nothing to load
    }
  }

  parse(text) {
    try {
      const { version, savedAt, checksum: expected, state } = JSON.parse(text);
      if (version > SAVE_VERSION) return { status: 'newer' };
      if (checksum(JSON.stringify(state)) !== expected) return { status: 'damaged' };
      let current = state;
      for (let v = version; v < SAVE_VERSION; v++) current = migrations[v](current, this.content.items);
      if (!isValid(current, this.content)) return { status: 'damaged' };
      return { status: 'ok', savedAt, state: current };
    } catch {
      return { status: 'damaged' };
    }
  }
}
