import attributes from '../data/attributes.json';
import balance from '../data/balance.json';
import items from '../data/items.json';
import skills from '../data/skills.json';
import { deriveStats } from '../systems/progressionRules.js';
import { session } from './session.js';

/** Current bonuses and maximums of the player. */
export const playerStats = () => deriveStats(session.state.player, balance, attributes, items, skills);

/** The weapon item in a hand ("main" or "off"), or null. */
export function heldItem(hand) {
  const id = session.state.player.equipment[hand];
  return id ? { id, ...items[id] } : null;
}
