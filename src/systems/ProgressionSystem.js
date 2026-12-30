import balance from '../data/balance.json';
import enemies from '../data/enemies.json';
import items from '../data/items.json';
import { keyLabel } from '../core/bindings.js';
import { EventBus, listen } from '../core/EventBus.js';
import { playerStats } from '../core/playerStats.js';
import { playSound } from '../core/sfx.js';
import { notice, session } from '../core/session.js';
import { gainExp } from './progressionRules.js';

/** Turns kills and discoveries into experience and levels. */
export class ProgressionSystem {
  constructor({ scene, state, player }) {
    Object.assign(this, { state, player });
    listen(scene, 'enemy:died', ({ type }) => this.gain(enemies[type].exp));
    listen(scene, 'exp:gained', ({ amount }) => this.gain(amount));
    listen(scene, 'item:gained', ({ id }) => this.discover(id));
  }

  discover(id) {
    const { discovered } = this.state.player;
    if (discovered.includes(id)) return;
    discovered.push(id);
    notice(`Discovered: ${items[id].name}`, 'warn');
    this.gain(balance.progression.discoveryExp);
  }

  gain(amount) {
    if (session.dead) return;
    const { player } = this.state;
    const bonus = player.effects.rested ? balance.effects.rested.expBonus : 0;
    if (gainExp(player, Math.round(amount * (1 + bonus)), balance.progression) === 0) return;
    const { max } = playerStats();
    player.stats.health = max.health;
    player.stats.stamina = max.stamina;
    playSound('levelup');
    notice(`Level ${player.level}! Press ${keyLabel('character')} to grow stronger.`, 'warn');
    EventBus.emit('fx:number', { x: this.player.x, y: this.player.y - 28, text: 'LEVEL UP', tone: 'warn' });
  }
}
