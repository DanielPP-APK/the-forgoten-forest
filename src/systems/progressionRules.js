export const expToNext = (level, rules) => Math.round(rules.expBase * level ** rules.expPower);

/** Add experience and apply any level ups. Returns how many levels were gained. */
export function gainExp(player, amount, rules) {
  if (player.level >= rules.levelCap) return 0;
  const before = player.level;
  player.exp += amount;
  while (player.level < rules.levelCap && player.exp >= expToNext(player.level, rules)) {
    player.exp -= expToNext(player.level, rules);
    player.level += 1;
    player.points += rules.pointsPerLevel;
  }
  if (player.level === rules.levelCap) player.exp = 0;
  return player.level - before;
}

export function spendPoint(player, attribute, rules) {
  if (player.points < 1 || player.attributes[attribute] >= rules.attributeCap) return false;
  player.points -= 1;
  player.attributes[attribute] += 1;
  return true;
}

/** Everything the attributes and worn items add up to. */
export function deriveStats(player, balance, attributes, items) {
  const total = { melee: 0, ranged: 0, knockback: 0, crit: 0, speed: 0, health: 0, stamina: 0, resist: 0, thrift: 0, armor: 0, warmth: 0 };
  for (const [name, { perPoint }] of Object.entries(attributes)) {
    for (const [stat, amount] of Object.entries(perPoint)) total[stat] += amount * player.attributes[name];
  }
  for (const id of Object.values(player.equipment)) {
    for (const [stat, amount] of Object.entries(items[id]?.stats ?? {})) total[stat] += amount;
  }
  if (player.stats.temperature < balance.temperature.cold) total.speed -= balance.temperature.coldSlow;
  const base = balance.player.maxStats;
  return {
    ...total,
    crit: Math.min(balance.combat.critCap, balance.combat.critChance + total.crit),
    max: { ...base, health: base.health + total.health, stamina: base.stamina + total.stamina }
  };
}
