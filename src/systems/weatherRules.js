// Pure rules for weather and temperature.
import { darknessAt, minuteOfDay } from './clockRules.js';

/** Pick the next weather. `odds` are weights, such as { clear: 6, rain: 2 }. */
export function pickWeather(odds, minutes, rules, random = Math.random) {
  const total = Object.values(odds).reduce((sum, weight) => sum + weight, 0);
  let roll = random() * total;
  const kind = Object.keys(odds).find((name) => (roll -= odds[name]) < 0);
  const { min, max } = rules[kind].hours;
  return { kind, until: Math.round(minutes + (min + random() * (max - min)) * 60) };
}

/** The temperature the player drifts toward, from 0 (freezing) to 100 (burning). */
export function targetTemperature({ base, minutes, weather, warmth, byFire, sheltered }, balance) {
  const rules = balance.temperature;
  const night = darknessAt(minutes, balance.clock) * rules.night;
  const minute = minuteOfDay(minutes);
  const noon = weather === 'clear' && minute >= rules.noonFrom && minute < rules.noonTo ? rules.noon : 0;
  const sky = sheltered ? 0 : balance.weather[weather].temperature;
  const target = base + noon + sky + (sheltered ? night / 2 : night) + warmth;
  // Fire drives out the cold, but never makes it too hot.
  const heated = byFire ? Math.max(target, Math.min(target + rules.fire, rules.fireLimit)) : target;
  return Math.max(0, Math.min(100, heated));
}

/** Move toward the target. Warming up is quicker than cooling down. */
export function driftTemperature(current, target, seconds, { warmPerSecond, coolPerSecond }) {
  if (target > current) return Math.min(target, current + warmPerSecond * seconds);
  return Math.max(target, current - coolPerSecond * seconds);
}
