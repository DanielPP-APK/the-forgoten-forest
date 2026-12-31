import Phaser from 'phaser';
import data from '../data/sounds.json';
import balance from '../data/balance.json';
import zones from '../data/zones.json';
import { listen } from '../core/EventBus.js';
import { playMusic } from '../core/music.js';
import { playSound, setLoop, stopLoops } from '../core/sfx.js';
import { phaseAt } from './clockRules.js';

const CHECK_SECONDS = 0.4;

/** The music of a zone, and what can be heard around the player: weather, fires, and animals now and then. */
export class AmbienceSystem {
  constructor({ scene, state, zoneId, player, stations }) {
    Object.assign(this, { world: state.world, player, stations });
    const { music, ambience } = zones.zones[zoneId];
    this.ambience = ambience;
    this.nextCheck = 0;
    this.nextCall = this.pause();
    playMusic(music);
    listen(scene, 'boss:start', () => playMusic('boss'));
    listen(scene, 'boss:end', () => playMusic(music));
    listen(scene, 'player:died', () => playMusic(null)); // silence, until the player wakes up
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, stopLoops);
  }

  pause() {
    const [least, most] = this.ambience.every ?? [Infinity, Infinity];
    return least + Math.random() * (most - least);
  }

  update(seconds) {
    this.nextCheck -= seconds;
    if (this.nextCheck <= 0) {
      this.nextCheck = CHECK_SECONDS;
      this.listenAround();
    }
    this.nextCall -= seconds;
    if (this.nextCall > 0) return;
    this.nextCall = this.pause();
    const { kind } = this.world.weather;
    const night = phaseAt(this.world.minutes, balance.clock) === 'night';
    const calls = this.ambience[night ? 'night' : 'day'] ?? [];
    if (calls.length > 0 && kind !== 'rain') playSound(calls[Math.floor(Math.random() * calls.length)], 0.5 + Math.random() * 0.5);
  }

  listenAround() {
    const { kind } = this.world.weather;
    const { x, y } = this.player;
    for (const name of ['wind', 'deep']) setLoop(name, this.ambience.loops[name] ?? 0);
    setLoop('rain', kind === 'rain' ? 1 : 0);
    const fires = this.stations.flatMap((provider) => provider()).filter(({ station }) => station === 'campfire');
    const nearest = Math.min(Infinity, ...fires.map((fire) => Math.hypot(fire.x - x, fire.y - y)));
    const heat = Math.max(0, 1 - nearest / data.fireDistance);
    setLoop('fire', heat);
    if (heat > 0 && Math.random() < 0.45) playSound('crackle', heat);
  }
}
