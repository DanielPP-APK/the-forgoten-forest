import { minuteOfDay, phaseAt } from './clockRules.js';

export const canSleep = (minutes, clock) => phaseAt(minutes, clock) !== 'day';

/** Skip to the morning: healed and rested, but hungry and thirsty. */
export function applySleep(state, max, rules, effects) {
  const { player, world } = state;
  const { stats } = player;
  world.minutes += (rules.wakeMinute - minuteOfDay(world.minutes) + 1440) % 1440;
  stats.health = max.health;
  stats.stamina = max.stamina;
  stats.exhausted = false;
  stats.temperature = rules.temperature;
  // Never wake up starving. Someone already below the minimum stays where they are.
  for (const name of ['hunger', 'thirst']) {
    stats[name] = Math.max(Math.min(stats[name], rules.minimum), stats[name] - rules[name]);
  }
  player.effects = { rested: effects.rested.seconds };
}
