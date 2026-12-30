// Pure rules for skills. player.skills is a list of learned ids from skills.json.

/** Points come from levels alone, so they never need saving. */
export const skillPoints = (player, rules) =>
  Math.max(0, Math.floor(player.level / rules.levelsPerPoint) - player.skills.length);

const learnedIn = (player, tree, skills) => player.skills.filter((id) => skills[id]?.tree === tree).length;

/** How many more skills of the same tree are needed first. */
export const missingFor = (player, id, skills, rules) =>
  Math.max(0, rules.tierNeeds[skills[id].tier] - learnedIn(player, skills[id].tree, skills));

/** "known", "locked", "points" (none left) or "ok". */
export function skillStatus(player, id, skills, rules) {
  if (player.skills.includes(id)) return 'known';
  if (missingFor(player, id, skills, rules) > 0) return 'locked';
  return skillPoints(player, rules) > 0 ? 'ok' : 'points';
}

export function learn(player, id, skills, rules) {
  if (skillStatus(player, id, skills, rules) !== 'ok') return false;
  player.skills.push(id);
  return true;
}
