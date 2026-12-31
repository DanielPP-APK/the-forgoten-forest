const NO_SKILLS = {
  forage: 0, mine: 0, sleepSaving: 0, noSick: 0, burn: 0, dodge: 0, critDamage: 0, guard: 0, steady: 0,
  lastStand: 0, food: 0, potency: 0, thrifty: 0, armorFactor: 0,
  magic: 0, haste: 0
};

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

/** Take back every spent point. Allowed once, for saves from before Intellect existed. */
export function resetPoints(player) {
  if (!player.freeReset) return false;
  for (const name of Object.keys(player.attributes)) {
    player.points += player.attributes[name];
    player.attributes[name] = 0;
  }
  player.freeReset = false;
  return true;
}

/** Everything the attributes, worn items, learned skills and potions add up to. */
export function deriveStats(player, balance, attributes, items, skills = {}) {
  const total = { melee: 0, ranged: 0, knockback: 0, crit: 0, speed: 0, health: 0, stamina: 0, resist: 0, thrift: 0, armor: 0, warmth: 0, ...NO_SKILLS };
  for (const [name, { perPoint }] of Object.entries(attributes)) {
    for (const [stat, amount] of Object.entries(perPoint)) total[stat] += amount * player.attributes[name];
  }
  for (const id of Object.values(player.equipment)) {
    for (const [stat, amount] of Object.entries(items[id]?.stats ?? {})) total[stat] += amount;
  }
  // Before the skills, because Masterwork improves what is worn and not the skin under it.
  const worn = total.armor;
  for (const id of player.skills) {
    for (const [stat, amount] of Object.entries(skills[id]?.stats ?? {})) total[stat] += amount;
  }
  total.armor += Math.round(worn * total.armorFactor);
  for (const name of Object.keys(player.effects)) {
    for (const [stat, amount] of Object.entries(balance.effects[name]?.stats ?? {})) total[stat] += amount;
  }
  if (player.stats.health < balance.skills.lastStandBelow * (balance.player.maxStats.health + total.health)) {
    total.melee += total.lastStand;
    total.ranged += total.lastStand;
  }
  if (player.stats.temperature < balance.temperature.cold) total.speed -= balance.temperature.coldSlow;
  const base = balance.player.maxStats;
  return {
    ...total,
    crit: Math.min(balance.combat.critCap, balance.combat.critChance + total.crit),
    max: { ...base, health: base.health + total.health, stamina: base.stamina + total.stamina }
  };
}
