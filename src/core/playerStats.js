import attributes from '../data/attributes.json';
import balance from '../data/balance.json';
import items from '../data/items.json';
import { countItem } from '../systems/inventoryRules.js';
import { deriveStats } from '../systems/progressionRules.js';
import { session } from './session.js';

/** Current bonuses and maximums of the player. */
export const playerStats = () => deriveStats(session.state.player, balance, attributes);

/** The weapon item in a hand ("main" or "off"), or null if there is none in the bag. */
export function heldItem(hand) {
  const { player, inventory } = session.state;
  const id = player.equipment[hand];
  return id && countItem(inventory, id) > 0 ? { id, ...items[id] } : null;
}
