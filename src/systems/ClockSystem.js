import balance from '../data/balance.json';
import { EventBus } from '../core/EventBus.js';
import { notice } from '../core/session.js';
import { playSound } from '../core/sfx.js';
import { dayOf, phaseAt } from './clockRules.js';

const MESSAGES = {
  dusk: ['The light is fading. Make a fire.', 'warn'],
  night: ['Night falls.', 'info'],
  dawn: ['The sky grows pale.', 'info']
};

/** Moves time forward and announces dawn, day, dusk and night. */
export class ClockSystem {
  constructor({ state }) {
    this.state = state;
    this.phase = phaseAt(state.world.minutes, balance.clock);
  }

  update(seconds) {
    const { state } = this;
    state.playSeconds += seconds;
    state.world.minutes += seconds * balance.clock.gameMinutesPerSecond;

    const phase = phaseAt(state.world.minutes, balance.clock);
    if (phase === this.phase) return;
    this.phase = phase;
    if (phase === 'day') notice(`Day ${dayOf(state.world.minutes)}`, 'good');
    else notice(...MESSAGES[phase]);
    if (phase === 'dusk') playSound('dusk');
    EventBus.emit('time:phase', { phase });
  }
}
