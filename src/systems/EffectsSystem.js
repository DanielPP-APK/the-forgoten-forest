import balance from '../data/balance.json';
import { EventBus, listen } from '../core/EventBus.js';
import { playerStats } from '../core/playerStats.js';
import { notice, session } from '../core/session.js';

/** Adds status effects, counts them down and applies what they do. */
export class EffectsSystem {
  constructor({ scene, state, player }) {
    Object.assign(this, { state, player });
    this.pending = 0;
    listen(scene, 'effect:add', (effect) => this.add(effect));
  }

  /** `chance` is for things that only sometimes go wrong, such as raw meat. `longer` is for stronger potions. */
  add({ effect, chance = 1, longer = 0 }) {
    if (Math.random() >= chance) return;
    const { noSick, resist } = playerStats();
    if (effect === 'sick' && noSick) return;
    const { effects } = this.state.player;
    const { seconds, message, good } = balance.effects[effect];
    if (!effects[effect] && message) notice(message, good ? 'good' : 'bad');
    effects[effect] = good ? seconds * (1 + longer) : seconds * (1 - resist);
  }

  update(seconds) {
    if (session.dead) return;
    const { effects, stats } = this.state.player;
    for (const name of Object.keys(effects)) {
      const { damagePerSecond = 0, healPerSecond = 0 } = balance.effects[name] ?? {};
      const time = Math.min(seconds, effects[name]);
      stats.health = Math.max(0, stats.health - damagePerSecond * time);
      if (healPerSecond && stats.health > 0) {
        stats.health = Math.min(playerStats().max.health, stats.health + healPerSecond * time);
      }
      this.pending += damagePerSecond * time;
      effects[name] -= seconds;
      if (effects[name] <= 0) delete effects[name];
    }
    if (this.pending < 2) return;
    this.pending -= 2;
    EventBus.emit('fx:number', { x: this.player.x, y: this.player.y - 24, text: '-2', tone: 'bad' });
  }
}
