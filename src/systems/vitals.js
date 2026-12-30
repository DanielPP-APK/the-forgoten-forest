// Pure rules for health, stamina, hunger and thirst.
const clamp = (value, max) => Math.max(0, Math.min(max, value));

/** Advance the player's stats by a number of real seconds. */
export function tickVitals(stats, seconds, running, max, rules, thrift = 0, recovery = 1, thirst = 1) {
  const need = (1 - thrift) * (seconds / 60);
  stats.hunger = clamp(stats.hunger - rules.hungerPerMinute * need, max.hunger);
  stats.thirst = clamp(stats.thirst - rules.thirstPerMinute * thirst * need, max.thirst);

  const emptyBars = Number(stats.hunger === 0) + Number(stats.thirst === 0);
  stats.health = clamp(stats.health - emptyBars * rules.emptyDamagePerSecond * seconds, max.health);

  if (running) {
    useStamina(stats, rules.runStaminaPerSecond * seconds, rules);
  } else if (stats.staminaDelay > 0) {
    stats.staminaDelay = Math.max(0, stats.staminaDelay - seconds);
  } else {
    const factor = recovery * (emptyBars > 0 ? rules.weakRecoveryFactor : 1);
    stats.stamina = clamp(stats.stamina + rules.staminaRecoverPerSecond * factor * seconds, max.stamina);
  }
  if (stats.stamina >= rules.exhaustedUntil) stats.exhausted = false;
}

function useStamina(stats, amount, rules) {
  stats.stamina = Math.max(0, stats.stamina - amount);
  stats.staminaDelay = rules.staminaRecoverDelay;
  if (stats.stamina === 0) stats.exhausted = true;
}

/** Pay for an action. Refuses, and changes nothing, when there is too little. */
export function spendStamina(stats, amount, rules) {
  if (stats.stamina < amount) return false;
  if (amount > 0) useStamina(stats, amount, rules);
  return true;
}

/** Apply food or drink. Returns false if it would do nothing useful. */
export function restore(stats, amounts, max) {
  const useful = Object.keys(amounts).some((name) => stats[name] < max[name] - 1);
  if (!useful) return false;
  for (const [name, amount] of Object.entries(amounts)) {
    stats[name] = clamp(stats[name] + amount, max[name]);
  }
  return true;
}
