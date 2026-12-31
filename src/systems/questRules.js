// Pure rules for quests. state.quests holds { status: 'active' | 'done', counts: [] } per started quest.
import { countItem, exchange } from './inventoryRules.js';

export const isDone = (state, id) => state.quests[id]?.status === 'done';
export const isActive = (state, id) => state.quests[id]?.status === 'active';
export const endOf = (quest) => quest.end ?? quest.giver;

/** Can this quest be offered now? */
export function isAvailable(quests, state, id) {
  const { after = [], hiddenBy } = quests[id];
  return !state.quests[id] && !state.quests[hiddenBy] && after.every((other) => isDone(state, other));
}

/** Goals with how far along they are: [{ text, have, count }]. */
export function progressOf(quest, id, state) {
  return quest.goals.map((goal, i) => {
    const { count = 1, text } = goal;
    let have = 0;
    if (goal.type === 'kill') have = state.quests[id]?.counts[i] ?? 0;
    if (goal.type === 'bring') have = countItem(state.inventory, goal.item);
    if (goal.type === 'boss') have = state.bosses[goal.boss]?.kills ?? 0;
    // Read from the world itself, so what was opened before the quest began also counts.
    if (goal.type === 'open') {
      const opened = state.world.zones[goal.zone]?.opened ?? [];
      have = (goal.names ?? [goal.name]).filter((name) => opened.includes(name)).length;
    }
    return { text, count, have: Math.min(have, count) };
  });
}

export const isReady = (quest, id, state) =>
  isActive(state, id) && progressOf(quest, id, state).every(({ have, count }) => have >= count);

/** Count a kill for every active quest that wants it. A goal names an enemy, or wants any elite. Returns the ids that moved forward. */
export function recordKill(quests, state, enemy, elite = false) {
  const moved = [];
  for (const [id, { status, counts }] of Object.entries(state.quests)) {
    if (status !== 'active' || !quests[id]) continue;
    quests[id].goals.forEach((goal, i) => {
      const wanted = goal.elite ? elite : goal.enemy === enemy;
      if (goal.type !== 'kill' || !wanted || counts[i] >= goal.count) return;
      counts[i] += 1;
      moved.push(id);
    });
  }
  return moved;
}

/** Start a quest. Returns "ok", or "full" if something handed over does not fit in the bag. */
export function acceptQuest(quest, id, state, items) {
  if (exchange(state.inventory, {}, quest.gives ?? [], items) !== 'ok') return 'full';
  state.quests[id] = { status: 'active', counts: quest.goals.map(() => 0) };
  state.trackedQuest = isActive(state, state.trackedQuest) ? state.trackedQuest : id;
  return 'ok';
}

/** Hand in what was asked for and take the items of the reward. Gold and EXP are up to the caller. */
export function finishQuest(quest, id, state, items) {
  if (!isReady(quest, id, state)) return 'missing';
  const needs = {};
  for (const { type, item, count } of quest.goals) if (type === 'bring') needs[item] = count;
  const result = exchange(state.inventory, needs, quest.reward.items ?? [], items);
  if (result !== 'ok') return result;
  state.quests[id].status = 'done';
  if (state.trackedQuest === id) {
    state.trackedQuest = Object.keys(state.quests).find((other) => isActive(state, other)) ?? null;
  }
  return 'ok';
}

/** What a villager has to say about quests, most important first. */
export function questsAt(quests, state, npc) {
  const ids = Object.keys(quests);
  return {
    ready: ids.filter((id) => endOf(quests[id]) === npc && isReady(quests[id], id, state)),
    offers: ids.filter((id) => quests[id].giver === npc && isAvailable(quests, state, id)),
    active: ids.filter(
      (id) => [quests[id].giver, endOf(quests[id])].includes(npc) && isActive(state, id) &&
        !(endOf(quests[id]) === npc && isReady(quests[id], id, state))
    )
  };
}
