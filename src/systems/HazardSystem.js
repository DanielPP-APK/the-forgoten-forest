import { DEPTH } from '../config.js';
import { EventBus, listen } from '../core/EventBus.js';
import { session } from '../core/session.js';
import { color } from '../ui/theme.js';
import { advanceHazard, insideHazard, stageOf } from './hazardRules.js';

const LOOKS = {
  thorn: { warn: 'moss_light', active: 'poison', edge: 'white' },
  fire: { warn: 'ember', active: 'flame', edge: 'gold' },
  name: { warn: 'violet', active: 'orchid', edge: 'white' },
  spore: { warn: 'moss', active: 'moss', edge: 'moss_light' },
  chain: { warn: 'fog', active: 'white', edge: 'white' }
};
const FEET = 3; // the player is measured just above the soles
const SPIKES = 40; // on the inside of a closing ring

/**
 * Dangerous places on the ground, see hazardRules.js. Everything is drawn above the darkness,
 * so a warning can always be seen.
 */
export class HazardSystem {
  constructor({ scene, player }) {
    this.player = player;
    this.hazards = [];
    this.floor = scene.add.graphics().setDepth(DEPTH.glow);
    listen(scene, 'hazard:add', (hazard) => this.hazards.push({ ...hazard, age: 0 }));
    listen(scene, 'hazard:clear', () => (this.hazards = []));
  }

  update(seconds) {
    for (const hazard of this.hazards) {
      advanceHazard(hazard, seconds);
      if (stageOf(hazard) === 'active' && hazard.damage && !session.dead) this.touch(hazard);
    }
    this.hazards = this.hazards.filter((hazard) => stageOf(hazard) !== 'over');
  }

  touch(hazard) {
    const { x, y } = this.player;
    if (hazard.hit || !insideHazard(hazard, x, y - FEET)) return;
    // Embers and thorns keep hurting; everything else hits once.
    if (hazard.kind === 'shot') hazard.active = 0;
    else if (!hazard.repeats) hazard.hit = true;
    const away = hazard.kind === 'line' || hazard.kind === 'shot' ? hazard.angle : Math.atan2(y - hazard.y, x - hazard.x);
    const inward = hazard.pull || hazard.kind === 'outside';
    EventBus.emit('player:struck', {
      damage: hazard.damage, angle: inward ? away + Math.PI : away, bleedChance: 0,
      poisonChance: hazard.poisonChance ?? 0, force: hazard.pull, effect: hazard.effect
    });
  }

  afterPhysics() {
    this.floor.clear();
    for (const hazard of this.hazards) this.draw(hazard);
  }

  draw(hazard) {
    const { floor } = this;
    const stage = stageOf(hazard);
    const look = LOOKS[hazard.look];
    const active = stage === 'active';
    if (hazard.kind === 'outside') {
      this.ring(hazard, color(look.warn), color(look.active), active ? 0.3 : 0.12);
      return;
    }
    if (hazard.kind === 'shot') {
      floor.fillStyle(color(look.active), 1).fillCircle(hazard.x, hazard.y, hazard.radius - 2);
      floor.fillStyle(color(look.edge), 1).fillCircle(hazard.x, hazard.y, 2);
      return;
    }
    if (active) {
      const fade = hazard.repeats ? 0.55 : 0.8;
      this.shape(hazard, 1, () => floor.fillStyle(color(look.active), fade), true);
      if (hazard.repeats) this.shape(hazard, 0.55 + 0.1 * Math.sin(hazard.age * 9), () => floor.fillStyle(color(look.edge), 0.6), true);
      return;
    }
    // The bright part grows. When it fills the shape, the blow lands.
    this.shape(hazard, 1, () => floor.fillStyle(color(look.warn), 0.2), true);
    this.shape(hazard, Math.min(1, hazard.age / hazard.warn), () => floor.fillStyle(color(look.warn), 0.32), true);
    this.shape(hazard, 1, () => floor.lineStyle(1, color(look.warn), 0.9), false);
  }

  /** Everything outside a circle: plates that touch but don't overlap, with a spike on each. */
  ring({ x, y, radius, far }, fill, edge, strength) {
    const { floor } = this;
    const at = (part, reach) => {
      const angle = (part / SPIKES) * Math.PI * 2;
      return { x: x + Math.cos(angle) * reach, y: y + Math.sin(angle) * reach };
    };
    floor.fillStyle(fill, strength);
    for (let i = 0; i < SPIKES; i++) floor.fillPoints([at(i, radius), at(i, far), at(i + 1, far), at(i + 1, radius)], true);
    floor.fillStyle(edge, 0.9);
    for (let i = 0; i < SPIKES; i++) {
      const [a, tip, b] = [at(i + 0.2, radius + 9), at(i + 0.5, radius), at(i + 0.8, radius + 9)];
      floor.fillTriangle(a.x, a.y, tip.x, tip.y, b.x, b.y);
    }
  }

  shape({ kind, x, y, radius, angle, arc, length, width }, part, style, filled) {
    const { floor } = this;
    style();
    if (kind === 'circle') {
      if (filled) floor.fillCircle(x, y, radius * part);
      else floor.strokeCircle(x, y, radius);
    } else if (kind === 'cone') {
      floor.slice(x, y, radius * part, angle - arc / 2, angle + arc / 2);
      if (filled) floor.fillPath();
      else floor.strokePath();
    } else {
      const [cos, sin, half, far] = [Math.cos(angle), Math.sin(angle), width / 2, length * part];
      const points = [[0, -half], [far, -half], [far, half], [0, half]].map(([u, v]) => ({ x: x + cos * u - sin * v, y: y + sin * u + cos * v }));
      if (filled) floor.fillPoints(points, true);
      else floor.strokePoints(points, true, true);
    }
  }
}
