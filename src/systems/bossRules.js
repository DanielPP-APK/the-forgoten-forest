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

/** Attack numbers written as [first half, second half] of the fight. */
export const byPhase = (value, phase) => (Array.isArray(value) ? value[phase - 1] : value);
