// Testing shortcuts for the browser console. Only loaded by `npm run dev`.
import { nowPlaying } from './music.js';
import { EventBus } from './EventBus.js';
import { travel } from './flow.js';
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
  gold: (amount) => (session.state.player.gold += amount),
  /** debug.exp(200) */
  exp: (amount) => EventBus.emit('exp:gained', { amount }),
  /** debug.weather('rain'), also 'fog' and 'clear' */
  weather: (kind) => EventBus.emit('weather:set', { kind }),
  /** debug.level(12) */
  level: (level) => (session.state.player.level = level),
  /** debug.beat('matron') counts a boss as beaten */
  beat: (boss) => (session.state.bosses[boss] = { kills: 1, returnsAt: 0 }),
  /** debug.go('wilderness') travels there */
  go: (zone) => travel(window.game.scene.getScene('Zone'), zone, 'spawn'),
  /** Mark a quest as finished. */
  quest: (id) => (session.state.quests[id] = { status: 'done', counts: [] }),
  /** Move to a tile. */
  move: (x, y) => window.game.scene.getScene('Zone').player.body.reset(x * 16 + 8, y * 16 + 8),
  /** The track that is playing */
  music: nowPlaying,
  state: () => session.state
};
