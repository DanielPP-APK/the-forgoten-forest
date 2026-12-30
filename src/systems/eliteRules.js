/** The stronger version of an enemy. The result has the same shape as an entry of enemies.json. */
export function eliteOf(def, rules) {
  const { gold } = def;
  return {
    ...def,
    name: `Elite ${def.name}`,
    health: Math.round(def.health * rules.health),
    damage: Math.round(def.damage * rules.damage),
    armor: def.armor + rules.armor,
    exp: def.exp * rules.exp,
    scale: (def.scale ?? 1) * rules.scale,
    shadow: (def.shadow ?? def.scale ?? 1) * rules.scale,
    lootRolls: rules.lootRolls,
    extraLoot: rules.loot,
    gold: gold ? { min: gold.min * rules.exp, max: gold.max * rules.exp } : rules.gold
  };
}

/** Faster, and quicker to strike. */
export const enragedOf = (def, { speed, windup }) => ({
  ...def, speed: def.speed * speed, windupMs: def.windupMs * windup, aimLockMs: def.aimLockMs * windup
});
