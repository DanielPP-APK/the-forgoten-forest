import balance from '../data/balance.json';
import { EventBus } from '../core/EventBus.js';
import { session } from '../core/session.js';

/** Counts down status effects and applies what they do. */
export class EffectsSystem {
  constructor({ state, player }) {
    Object.assign(this, { state, player });
    this.pending = 0;
  }

  update(seconds) {
    if (session.dead) return;
    const { effects, stats } = this.state.player;
    for (const name of Object.keys(effects)) {
      const time = Math.min(seconds, effects[name]);
      const damage = (balance.effects[name]?.damagePerSecond ?? 0) * time;
      stats.health = Math.max(0, stats.health - damage);
      this.pending += damage;
      effects[name] -= seconds;
      if (effects[name] <= 0) delete effects[name];
    }
    if (this.pending < 2) return;
    this.pending -= 2;
    EventBus.emit('fx:number', { x: this.player.x, y: this.player.y - 24, text: '-2', tone: 'bad' });
  }
}
