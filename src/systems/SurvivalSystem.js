import balance from '../data/balance.json';
import { EventBus } from '../core/EventBus.js';
import { playerStats } from '../core/playerStats.js';
import { notice, session } from '../core/session.js';
import { tickVitals } from './vitals.js';

const WARNINGS = {
  hunger: { low: 'You are getting hungry', empty: 'You are starving' },
  thirst: { low: 'You are getting thirsty', empty: 'You are dying of thirst' }
};

/** Drains the bars, warns before they hurt, and reports death. */
export class SurvivalSystem {
  constructor({ state, player }) {
    this.stats = state.player.stats;
    this.player = player;
    this.effects = () => state.player.effects;
    this.levels = { hunger: this.levelOf('hunger'), thirst: this.levelOf('thirst') };
  }

  levelOf(name) {
    if (this.stats[name] === 0) return 2;
    return this.stats[name] < balance.survival.warnBelow ? 1 : 0;
  }

  update(seconds) {
    if (session.dead) return;
    const { max, thrift } = playerStats();
    const recovery = Object.keys(this.effects()).reduce((sum, name) => sum + (balance.effects[name]?.staminaBonus ?? 0), 1);
    const { hot, hotThirst } = balance.temperature;
    const thirst = this.stats.temperature > hot ? hotThirst : 1;
    tickVitals(this.stats, seconds, this.player.running, max, balance.survival, thrift, recovery, thirst);

    for (const [name, texts] of Object.entries(WARNINGS)) {
      const level = this.levelOf(name);
      if (level > this.levels[name]) {
        notice(level === 2 ? texts.empty : texts.low, level === 2 ? 'bad' : 'warn');
      }
      this.levels[name] = level;
    }

    if (this.stats.health <= 0) EventBus.emit('player:died');
  }
}
