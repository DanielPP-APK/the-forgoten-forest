import balance from '../data/balance.json';
import zones from '../data/zones.json';
import { DEPTH } from '../config.js';
import { listen } from '../core/EventBus.js';
import { notice } from '../core/session.js';
import { color } from '../ui/theme.js';
import { pickWeather } from './weatherRules.js';

const FADE_SECONDS = 4;

/** Changes the weather and draws it. Each kind is one repeating picture, so it costs almost nothing. */
export class WeatherSystem {
  constructor(context) {
    this.context = context;
    const { scene, state, zoneId } = context;
    this.world = state.world;
    this.odds = zones.zones[zoneId].weather;
    if (!this.odds[this.world.weather.kind]) this.world.weather = pickWeather(this.odds, this.world.minutes, balance.weather);

    const layer = (object) => object.setOrigin(0).setScrollFactor(0).setDepth(DEPTH.weather).setAlpha(0);
    this.shade = layer(scene.add.rectangle(0, 0, 1, 1, color('slate_dark')));
    this.rain = layer(scene.add.tileSprite(0, 0, 1, 1, 'fx_rain'));
    this.fog = layer(scene.add.tileSprite(0, 0, 1, 1, 'fx_fog'));
    this.strength = { rain: 0, fog: 0 };
    this.age = 0;
    this.fade(Infinity); // on arrival it is already raining
    listen(scene, 'weather:set', ({ kind }) => this.set({ kind, until: this.world.minutes + 240 }));
  }

  set(weather) {
    const changed = weather.kind !== this.world.weather.kind;
    this.world.weather = weather;
    if (changed) notice(balance.weather[weather.kind].message);
  }

  fade(seconds) {
    const { kind } = this.world.weather;
    for (const name of Object.keys(this.strength)) {
      const goal = kind === name ? 1 : 0;
      const step = seconds / FADE_SECONDS;
      const now = this.strength[name];
      this.strength[name] = goal > now ? Math.min(goal, now + step) : Math.max(goal, now - step);
    }
    this.context.sight = balance.weather[kind].sight;
  }

  update(seconds) {
    this.age += seconds;
    const { weather, minutes } = this.world;
    if (minutes >= weather.until) this.set(pickWeather(this.odds, minutes, balance.weather));
    this.fade(seconds);
  }

  /** Runs after the camera has moved, so rain and fog stay put over the ground. */
  afterCamera() {
    const { width, height, scrollX, scrollY } = this.context.scene.cameras.main;
    const { rain, fog } = this.strength;
    this.shade.setSize(width, height).setAlpha(rain * 0.28);
    this.rain.setSize(width, height).setAlpha(rain * 0.5).setVisible(rain > 0);
    this.fog.setSize(width, height).setAlpha(fog * 0.6).setVisible(fog > 0);
    this.rain.setTilePosition(Math.round(scrollX + this.age * 90), Math.round(scrollY - this.age * 420));
    this.fog.setTilePosition(Math.round(scrollX + this.age * 9), Math.round(scrollY + this.age * 3));
  }
}
