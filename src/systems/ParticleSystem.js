import effects from '../data/effects.json';
import zones from '../data/zones.json';
import { DEPTH } from '../config.js';
import { Pool } from '../core/Pool.js';
import { settings } from '../core/settings.js';
import { createWaves } from '../core/waves.js';
import { color } from '../ui/theme.js';
import { lookOf, makeBit } from './particleRules.js';

const { drift, dust, sparks, water, max } = effects;

/** Small things that move: leaves, snow, dust, sparks and water. "Low effects" turns all of them off. */
export class ParticleSystem {
  constructor({ scene, map, layers, player, zoneId, stations }) {
    Object.assign(this, { layers, player, stations, camera: scene.cameras.main, first: map.tilesets[0].firstgid });
    this.bits = new Pool(() => scene.add.image(0, 0, 'fx_bits', 0));
    this.drift = drift[zones.zones[zoneId].drift];
    this.waves = createWaves(map, map.tilesets[0], layers.solid);
    this.waves?.layer.setDepth(DEPTH.water);
    this.age = 0;
    this.due = { drift: 0, sparks: 0 };
    this.untilDust = 0;
    // A zone starts with leaves already in the air.
    this.early = this.drift ? this.drift.perSecond * this.drift.life[0] : 0;
  }

  add(kind, x, y, depth) {
    if (this.bits.active.size >= max) return null;
    const image = this.bits.take().setVisible(true).setDepth(depth);
    image.bit = makeBit(kind, x, y);
    image.setTint(color(image.bit.color));
    this.show(image);
    return image;
  }

  show(image) {
    const { x, y, alpha, frame } = lookOf(image.bit);
    image.setPosition(Math.round(x), Math.round(y)).setAlpha(alpha).setFrame(frame);
  }

  remove(image) {
    image.setVisible(false);
    this.bits.release(image);
  }

  update(seconds) {
    const on = !settings.lowEffects;
    this.waves?.layer.setVisible(on);
    if (!on) {
      for (const image of [...this.bits.active]) this.remove(image);
      return;
    }
    this.age += seconds;
    this.waves?.show(Math.floor(this.age / water.secondsPerFrame));
    for (const image of [...this.bits.active]) {
      image.bit.age += seconds;
      if (image.bit.age >= image.bit.life) this.remove(image);
      else this.show(image);
    }
    this.seconds = seconds;
  }

  /** New ones wait until the camera has moved: on arrival it is still in the corner of the map. */
  afterCamera() {
    if (settings.lowEffects || !this.seconds) return;
    this.addDrift(this.seconds);
    this.addSparks(this.seconds);
    this.seconds = 0;
  }

  get view() {
    const { scrollX: x, scrollY: y, displayWidth: width, displayHeight: height } = this.camera;
    return { x, y, width, height };
  }

  /** How many are due now, at a steady rate. */
  count(name, perSecond, seconds) {
    this.due[name] += perSecond * seconds;
    const whole = Math.floor(this.due[name]);
    this.due[name] -= whole;
    return whole;
  }

  addDrift(seconds) {
    if (!this.drift) return;
    const early = Math.floor(this.early);
    this.early = 0;
    const { x, y, width, height } = this.view;
    for (let left = early + this.count('drift', this.drift.perSecond, seconds); left > 0; left--) {
      const place = this.drift.thickets ? this.treeInView() : { x: x + Math.random() * (width + 40), y: y - 20 + Math.random() * height };
      const image = place && this.add(this.drift, place.x, place.y, DEPTH.above + 1);
      if (image && early > 0) image.bit.age = Math.random() * image.bit.life * 0.6;
    }
  }

  /** A random place under a treetop or in a thicket. Where trees are rare, few leaves fall. */
  treeInView() {
    const { x, y, width, height } = this.view;
    for (let i = 0; i < 4; i++) {
      const place = { x: x + Math.random() * width, y: y + Math.random() * height };
      const thicket = this.layers.solid.getTileAtWorldXY(place.x, place.y)?.index - this.first;
      if (this.layers.above.getTileAtWorldXY(place.x, place.y) || this.drift.thickets.includes(thicket)) return place;
    }
    return null;
  }

  addSparks(seconds) {
    const { x: side, y: top, width, height } = this.view;
    const seen = (x, y) => x > side && x < side + width && y > top && y < top + height;
    for (let left = this.count('sparks', sparks.perSecond, seconds); left > 0; left--) {
      for (const provider of this.stations) {
        for (const { station, x, y } of provider()) {
          if (station === 'campfire' && seen(x, y)) this.add(sparks, x - 2 + Math.random() * 4, y - 5, DEPTH.above + 1);
        }
      }
    }
  }

  /** Dust under running feet, in the color of the ground. */
  afterPhysics() {
    const { player } = this;
    if (settings.lowEffects || !player.running || player.knock.left > 0) return;
    this.untilDust -= Math.hypot(player.body.deltaX(), player.body.deltaY());
    if (this.untilDust > 0) return;
    this.untilDust = dust.every;
    const index = (this.layers.ground.getTileAtWorldXY(player.x, player.y - 2)?.index ?? 0) - this.first;
    const ground = dust.grounds.find(({ from, to }) => index >= from && index <= to);
    if (!ground) return;
    for (let i = 0; i < dust.amount; i++) {
      this.add({ ...dust, colors: ground.colors }, player.x - 4 + Math.random() * 8, player.y - 1 - Math.random() * 3, DEPTH.objects);
    }
  }
}
