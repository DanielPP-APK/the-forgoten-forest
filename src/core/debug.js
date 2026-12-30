// Testing shortcuts for the browser console. Only loaded by `npm run dev`.
import { EventBus } from './EventBus.js';
import { giveItem, session } from './session.js';

window.debug = {
  /** debug.stat('thirst', 1) */
  stat: (name, value) => (session.state.player.stats[name] = value),
  /** debug.hour(20) jumps forward to 20:00 */
  hour: (hour) => {
    const { world } = session.state;
    const ahead = (hour * 60 - (world.minutes % 1440) + 1440) % 1440;
    world.minutes += ahead;
  },
  /** debug.give('wood', 10) */
  give: (id, qty = 1) => giveItem(id, qty),
  /** debug.exp(200) */
  exp: (amount) => EventBus.emit('exp:gained', { amount }),
  state: () => session.state
};
