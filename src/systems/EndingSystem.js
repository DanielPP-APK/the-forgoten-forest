import balance from '../data/balance.json';
import { EventBus } from '../core/EventBus.js';
import { saveTo } from '../core/flow.js';
import { AUTO } from '../core/saves.js';
import { session } from '../core/session.js';
import { isBeaten } from './bossRules.js';

/**
 * Opens the ending once the last boss is beaten. It looks at the saved state and not at the fight,
 * so whoever closes the browser too early sees the ending when they continue.
 */
export class EndingSystem {
  constructor({ state }) {
    this.state = state;
    this.wait = balance.bosses.endingSeconds;
  }

  update(seconds) {
    if (this.state.player.name || session.dead || !isBeaten(this.state, 'unremembered')) return;
    this.wait -= seconds;
    if (this.wait > 0) return;
    this.wait = balance.bosses.endingSeconds;
    // Nobody should have to win this fight twice, or lose what it dropped by closing the browser now.
    EventBus.emit('loot:collect');
    saveTo(AUTO);
    EventBus.emit('menu:open', { panel: 'ending' });
  }
}
