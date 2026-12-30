import items from '../data/items.json';
import npcs from '../data/npcs.json';
import quests from '../data/quests.json';
import { session } from '../core/session.js';
import { endOf, isActive, progressOf } from '../systems/questRules.js';

/** For example "15 gold, 40 EXP, 2 Hunter's Stew". */
export function rewardText({ gold, exp, items: things = [] }) {
  return [
    ...(gold ? [`${gold} gold`] : []), `${exp} EXP`, ...things.map(({ id, qty }) => `${qty} ${items[id].name}`)
  ].join(', ');
}

export const goalText = ({ text, have, count }) => (count > 1 ? `${text} ${have}/${count}` : text);

/** The next thing to do for the tracked quest: { name, text }, or null. */
export function currentGoal() {
  const { state } = session;
  const id = state.trackedQuest;
  if (!quests[id] || !isActive(state, id)) return null;
  const next = progressOf(quests[id], id, state).find(({ have, count }) => have < count);
  return { name: quests[id].name, text: next ? goalText(next) : `Talk to ${npcs[endOf(quests[id])].name}` };
}
