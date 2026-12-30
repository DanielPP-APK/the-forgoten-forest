/**
 * The damage formula from the design document:
 *   raw = damage x multiplier x (1 + bonus) x random(0.9 to 1.1), x 1.5 on a critical hit (more with critDamage)
 *   final = raw x 50 / (50 + armor), at least 1
 */
export function rollDamage({ damage, multiplier = 1, bonus = 0, critChance = 0, critDamage = 0, armor = 0 }, rules, random = Math.random) {
  const spread = 1 - rules.spread + random() * rules.spread * 2;
  const crit = random() < Math.min(critChance, rules.critCap);
  const raw = damage * multiplier * (1 + bonus) * spread * (crit ? rules.critMultiplier + critDamage : 1);
  return { amount: Math.max(1, Math.round((raw * rules.armorConstant) / (rules.armorConstant + armor))), crit };
}

/** Does a swing from `from`, aimed at `angle`, touch a round target? */
export function inSwing(from, angle, { reach, arc }, target, radius) {
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= radius) return true;
  if (distance - radius > reach) return false;
  const difference = Math.atan2(dy, dx) - angle;
  const turn = Math.abs(Math.atan2(Math.sin(difference), Math.cos(difference)));
  // Clipping the edge of a wide target counts.
  return turn <= (arc / 2) * (Math.PI / 180) + Math.asin(Math.min(1, radius / distance));
}
