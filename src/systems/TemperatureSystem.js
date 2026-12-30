import balance from '../data/balance.json';
import zones from '../data/zones.json';
import { playerStats } from '../core/playerStats.js';
import { notice, session } from '../core/session.js';
import { driftTemperature, targetTemperature } from './weatherRules.js';

const rules = balance.temperature;
const MORNING = 8 * 60;
const STATES = {
  freezing: ['You are freezing! Find a fire.', 'bad'],
  cold: ['You are getting cold. Find a fire, shelter or warmer clothes.', 'warn'],
  hot: ['You are too hot. Take off something warm.', 'warn']
};

const stateOf = (value) => (value < rules.freezing ? 'freezing' : value < rules.cold ? 'cold' : value > rules.hot ? 'hot' : 'fine');

/** Warms and cools the player. Being slowed and getting thirsty faster happen in playerStats and SurvivalSystem. */
export class TemperatureSystem {
  constructor({ state, zoneId }) {
    Object.assign(this, { state });
    this.stats = state.player.stats;
    const { temperature, dark } = zones.zones[zoneId];
    this.base = temperature;
    this.underground = dark;
    this.feeling = stateOf(this.stats.temperature);
    this.nextCheck = 0;
    this.target = this.stats.temperature;
  }

  update(seconds) {
    if (session.dead) return;
    this.nextCheck -= seconds;
    if (this.nextCheck <= 0) {
      this.nextCheck = 0.5;
      const { minutes, weather } = this.state.world;
      const near = session.nearStations();
      this.target = targetTemperature({
        // Below the ground there is no noon and no night.
        base: this.base, minutes: this.underground ? MORNING : minutes, weather: weather.kind, warmth: playerStats().warmth,
        byFire: near.has('campfire'), sheltered: near.has('shelter')
      }, balance);
    }
    this.stats.temperature = driftTemperature(this.stats.temperature, this.target, seconds, rules);

    const feeling = stateOf(this.stats.temperature);
    const worse = feeling !== this.feeling && !(this.feeling === 'freezing' && feeling === 'cold');
    if (worse && STATES[feeling]) notice(...STATES[feeling]);
    this.feeling = feeling;
    if (feeling === 'freezing') {
      this.stats.health = Math.max(0, this.stats.health - rules.freezingDamagePerSecond * seconds);
    }
  }
}
