// Pure rules for bosses. state.bosses holds { kills, returnsAt } per boss that was ever beaten.

export const isBeaten = (state, id) => (state.bosses[id]?.kills ?? 0) > 0;

/** Is it in its lair now? A beaten boss stays away for some days. */
export const isHome = (state, id) => state.world.minutes >= (state.bosses[id]?.returnsAt ?? 0);

export function recordBossKill(state, id, { returnDays }) {
  const kills = (state.bosses[id]?.kills ?? 0) + 1;
  state.bosses[id] = { kills, returnsAt: Math.round(state.world.minutes + returnDays * 1440) };
}

/** Pick an attack that suits the distance to the player, and not the same one twice in a row. */
export function chooseAttack(attacks, gap, last, random = Math.random) {
  const near = Object.keys(attacks).filter((name) => gap >= attacks[name].from && gap <= attacks[name].to);
  const fresh = near.filter((name) => name !== last);
  const options = fresh.length > 0 ? fresh : near.length > 0 ? near : Object.keys(attacks);
  return options[Math.floor(random() * options.length)];
}

/** Numbers written as a list have one value per phase. The last value counts for all later phases. */
export const byPhase = (value, phase) => (Array.isArray(value) ? value[Math.min(phase, value.length) - 1] : value);

/** In which phase should the fight be at this health? `phaseAt` holds one or more parts of the full health. */
export const phaseFor = ({ health, phaseAt }, hp) => 1 + [phaseAt].flat().filter((part) => hp <= health * part).length;

/** What kind of weapon is this, for a boss that copies it? */
export const weaponKind = (weapon) => (weapon?.type === 'ranged' ? 'bow' : weapon?.arc <= 70 ? 'spear' : 'sword');

/** The attacks of a phase. An attack with `kinds` takes on the numbers for the weapon of the player. */
export function attacksFor(attacks, phase, kind) {
  const usable = Object.entries(attacks).filter(([, { phases }]) => !phases || phases.includes(phase));
  return Object.fromEntries(usable.map(([name, { kinds, ...rule }]) => [name, kinds ? { ...rule, ...kinds[kind], kind } : rule]));
}

/** How far something can go before it is `margin` away from the edge of an arena. */
export function roomAhead({ x, y, radius }, margin, from, angle, most) {
  let far = 0;
  while (far + 4 <= most && Math.hypot(from.x + Math.cos(angle) * (far + 4) - x, from.y + Math.sin(angle) * (far + 4) - y) <= radius - margin) far += 4;
  return far;
}
