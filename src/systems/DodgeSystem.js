import balance from '../data/balance.json';
import { EventBus } from '../core/EventBus.js';
import { playerStats } from '../core/playerStats.js';
import { playSound } from '../core/sfx.js';
import { noticeOnce, session } from '../core/session.js';
import { velocityFor } from './movement.js';
import { spendStamina } from './vitals.js';

const rules = balance.dodge;
const AHEAD = { down: { x: 0, y: 1 }, up: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };

/** The leap from the skill Dodge Step. */
export class DodgeSystem {
  constructor({ state, player, controls }) {
    Object.assign(this, { state, player, controls });
    this.wait = 0;
  }

  update(seconds) {
    this.wait -= seconds;
    // Always read the key, so a press from before the skill was learned is not kept.
    const pressed = this.controls.justPressed('dodge');
    if (!pressed || this.wait > 0 || this.player.busy || session.dead || !playerStats().dodge) return;
    if (!spendStamina(this.state.player.stats, rules.stamina, balance.survival)) {
      noticeOnce('Too tired to dodge');
      return;
    }
    this.wait = rules.cooldown;
    const { x, y } = this.controls.direction();
    const direction = x || y ? { x, y } : AHEAD[this.player.facing];
    this.player.knock = { ...velocityFor(direction, rules.speed), left: rules.seconds };
    playSound('dodge');
    EventBus.emit('player:dodge', { seconds: rules.safeSeconds });
  }
}
