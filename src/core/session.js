import items from '../data/items.json';
import { addItem, removeItem } from '../systems/inventoryRules.js';
import { EventBus } from './EventBus.js';

/** The game being played. `state` is null on the main menu. */
export const session = { state: null, dead: false };

/** Show a short message on the HUD. Tones: info, good, warn, bad. */
export function notice(text, tone = 'info') {
  EventBus.emit('notice', { text, tone });
}

/** Put items in the bag and announce it. Returns how many did not fit. */
export function giveItem(id, qty) {
  const { inventory, quickSlots } = session.state;
  const left = addItem(inventory, id, qty, items);
  if (left < qty) {
    notice(`+${qty - left} ${items[id].name}`, 'good');
    // The first time something usable turns up, give it a free quick slot.
    const usable = items[id].use || items[id].restore;
    const free = quickSlots.indexOf(null);
    if (usable && free >= 0 && !quickSlots.includes(id)) quickSlots[free] = id;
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
