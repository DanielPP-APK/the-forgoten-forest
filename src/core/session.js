import items from '../data/items.json';
import { addItem, countItem, craft, isUsable, removeItem } from '../systems/inventoryRules.js';
import { EventBus } from './EventBus.js';

/** The game being played. `state` is null on the main menu. */
export const session = {
  state: null,
  dead: false,
  /** Names of the crafting stations within reach. Replaced by the zone. */
  nearStations: () => new Set()
};

/** Show a short message on the HUD. Tones: info, good, warn, bad. */
export function notice(text, tone = 'info') {
  EventBus.emit('notice', { text, tone });
}

const lastNotice = {};

/** For things that happen every frame while a button is held: repeats at most every 1.5 s. */
export function noticeOnce(text, tone = 'warn') {
  const now = performance.now();
  if (now - (lastNotice[text] ?? -Infinity) < 1500) return;
  lastNotice[text] = now;
  notice(text, tone);
}

/** Give something usable a free quick slot, unless it already has one. */
export function assignQuickSlot(id) {
  const { quickSlots, inventory } = session.state;
  // Furniture that was built and is gone from the bag no longer needs its slot.
  const free = quickSlots.findIndex((slot) => !slot || (items[slot].place && countItem(inventory, slot) === 0));
  if (isUsable(items[id]) && free >= 0 && !quickSlots.includes(id)) quickSlots[free] = id;
}

/** Put items in the bag and announce it. Returns how many did not fit. */
export function giveItem(id, qty) {
  const left = addItem(session.state.inventory, id, qty, items);
  if (left < qty) {
    notice(`+${qty - left} ${items[id].name}`, 'good');
    assignQuickSlot(id);
    EventBus.emit('item:gained', { id });
    EventBus.emit('inventory:changed');
  }
  if (left > 0) notice('Your bag is full', 'warn');
  return left;
}

/** Trade one item for another, such as a full waterskin for an empty one. False if it can't fit. */
export function swapItem(from, to) {
  const recipe = { needs: { [from]: 1 }, output: { id: to, qty: 1 } };
  const result = craft(session.state.inventory, recipe, items);
  if (result === 'full') notice('Your bag is full', 'warn');
  if (result !== 'ok') return false;
  assignQuickSlot(to);
  EventBus.emit('item:gained', { id: to });
  EventBus.emit('inventory:changed');
  return true;
}

export function giveGold(amount) {
  session.state.player.gold += amount;
  notice(`+${amount} gold`, 'warn');
}

export function takeItem(id, qty) {
  const taken = removeItem(session.state.inventory, id, qty);
  if (taken) EventBus.emit('inventory:changed');
  return taken;
}
