import balance from '../data/balance.json';
import { listen } from '../core/EventBus.js';
import { saveTo } from '../core/flow.js';
import { playerStats } from '../core/playerStats.js';
import { AUTO } from '../core/saves.js';
import { playSound } from '../core/sfx.js';
import { notice, session } from '../core/session.js';
import { applySleep, canSleep } from './sleepRules.js';

const rules = balance.sleep;

/** Sleeping in a shelter until the morning. */
export class SleepSystem {
  constructor(context) {
    Object.assign(this, context);
    this.context = context; // for what later systems fill in, such as the enemies
    listen(this.scene, 'player:sleep', () => this.sleep());
  }

  sleep() {
    if (!canSleep(this.state.world.minutes, balance.clock)) {
      notice('You are not tired yet. Come back at dusk.');
      return;
    }
    const danger = [...this.context.enemies].some(
      (enemy) => enemy.alive && Math.hypot(enemy.x - this.player.x, enemy.y - this.player.y) < rules.enemyDistance
    );
    if (danger || this.context.inCombat()) {
      notice('Something is too close to sleep', 'warn');
      return;
    }
    playSound('sleep');
    const { x, y } = this.player;
    this.scene.cameras.main.fadeOut(rules.fadeMs);
    this.player.act('idle', rules.fadeMs, () => {
      if (session.dead) return;
      const { max, sleepSaving } = playerStats();
      const cost = { hunger: rules.hunger * (1 - sleepSaving), thirst: rules.thirst * (1 - sleepSaving) };
      applySleep(this.state, max, { ...rules, ...cost }, balance.effects);
      this.state.world.respawn = { zone: this.zoneId, x: Math.round(x), y: Math.round(y) };
      this.scene.cameras.main.fadeIn(rules.fadeMs);
      notice('You wake up rested, and hungry', 'good');
      saveTo(AUTO);
    });
  }
}
