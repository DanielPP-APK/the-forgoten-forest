import balance from '../data/balance.json';
import { DEPTH } from '../config.js';
import { EventBus, listen } from '../core/EventBus.js';
import { Pool } from '../core/Pool.js';
import { color } from '../ui/theme.js';
import { enragedOf } from './eliteRules.js';

const rules = balance.elites.abilities;
const FIGHTING = new Set(['chase', 'windup', 'strike', 'recover']);
const POISON_TICK = 0.5;

/** The glow and the one special ability of elite enemies. */
export class EliteSystem {
  constructor(context) {
    this.context = context;
    const { scene, lights } = context;
    this.auras = new Map(); // enemy: { image, light }
    this.images = new Pool(() => scene.add.image(0, 0, 'fx_light').setDepth(DEPTH.shadow).setBlendMode('ADD'));
    this.puddles = new Pool(() =>
      scene.add.image(0, 0, 'fx_light').setDepth(DEPTH.shadow).setTint(color('poison')).setScale(rules.trail.radius / 40)
    );
    this.lights = lights;
    this.nextPoison = 0;
    listen(scene, 'enemy:died', ({ enemy }) => this.dim(enemy));
  }

  update(seconds) {
    const { enemies } = this.context;
    for (const enemy of enemies) {
      if (!enemy.elite || !enemy.alive) continue;
      if (!this.auras.has(enemy)) this.glow(enemy);
      if (FIGHTING.has(enemy.state)) this.act(enemy, seconds);
      else if (enemy.enraged && enemy.hp >= enemy.def.health) enemy.calm();
    }
    for (const enemy of [...this.auras.keys()]) if (!enemies.has(enemy) || !enemy.elite) this.dim(enemy);
    this.poison(seconds);
  }

  glow(enemy) {
    const image = this.images.take().setVisible(true).setTint(color(rules[enemy.elite.ability].color));
    const light = { x: enemy.x, y: enemy.middleY, radius: 34, dim: 0.6 };
    this.lights.add(light);
    this.auras.set(enemy, { image, light });
  }

  dim(enemy) {
    const aura = this.auras.get(enemy);
    if (!aura) return;
    aura.image.setVisible(false);
    this.images.release(aura.image);
    this.lights.delete(aura.light);
    this.auras.delete(enemy);
  }

  act(enemy, seconds) {
    const { ability, into, count } = enemy.elite;
    const rule = rules[ability];
    const { memory } = enemy;
    if (ability === 'trail') {
      memory.trail = (memory.trail ?? 0) + seconds;
      if (memory.trail < rule.every) return;
      memory.trail = 0;
      const puddle = this.puddles.take().setPosition(enemy.x, enemy.y).setVisible(true);
      puddle.left = rule.lasts;
      return;
    }
    if (memory.used || enemy.hp > enemy.def.health * rule.below) return;
    memory.used = true;
    EventBus.emit('fx:number', { x: enemy.x, y: enemy.y - enemy.def.height - 8, text: rule.text, tone: 'bad' });
    if (ability === 'rage') enemy.enrage(enragedOf(enemy.def, rule));
    else EventBus.emit('enemy:summon', { from: enemy, type: into, count });
  }

  poison(seconds) {
    const { player } = this.context;
    this.nextPoison -= seconds;
    let touching = false;
    for (const puddle of [...this.puddles.active]) {
      puddle.left -= seconds;
      puddle.setAlpha(Math.min(0.8, puddle.left));
      if (puddle.left <= 0) {
        puddle.setVisible(false);
        this.puddles.release(puddle);
      } else if (Math.hypot(player.x - puddle.x, player.y - puddle.y) < rules.trail.radius) touching = true;
    }
    if (!touching || this.nextPoison > 0) return;
    this.nextPoison = POISON_TICK;
    EventBus.emit('effect:add', { effect: 'poisoned' });
  }

  afterPhysics() {
    for (const [enemy, { image, light }] of this.auras) {
      image.setPosition(enemy.x, enemy.middleY).setScale(0.36 + Math.sin(this.context.scene.time.now / 300) * 0.03);
      Object.assign(light, { x: enemy.x, y: enemy.middleY });
    }
  }
}
