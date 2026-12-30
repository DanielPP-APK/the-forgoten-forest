import items from '../data/items.json';
import { addItem, isUsable, removeItem } from '../systems/inventoryRules.js';
import { EventBus } from './EventBus.js';

/** The game being played. `state` is null on the main menu. */
export const session = { state: null, dead: false };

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
  const { quickSlots } = session.state;
  const free = quickSlots.indexOf(null);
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

export function takeItem(id, qty) {
  const taken = removeItem(session.state.inventory, id, qty);
  if (taken) EventBus.emit('inventory:changed');
  return taken;
}
