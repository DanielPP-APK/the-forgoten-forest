import { DEPTH } from '../config.js';
import { EventBus, listen } from '../core/EventBus.js';
import { Pool } from '../core/Pool.js';
import { color } from '../ui/theme.js';

const GLOW = 34; // how far a bolt of fire lights the ground

/** Flies arrows and bolts of magic, and reports what they hit. */
export class ProjectileSystem {
  constructor(context) {
    this.context = context;
    this.pool = new Pool(() => context.scene.add.image(0, 0, 'fx_arrow').setDepth(DEPTH.entities + 1));
    listen(context.scene, 'projectile:fire', (shot) => this.fire(shot));
  }

  fire({ x, y, angle, weapon }) {
    const arrow = this.pool.take();
    arrow.setPosition(x, y).setRotation(angle).setVisible(true).setTexture(weapon.magic ? 'fx_bolt' : 'fx_arrow');
    if (weapon.magic) {
      arrow.setTint(color('flame'));
      arrow.light = { x, y, radius: GLOW };
      this.context.lights.add(arrow.light);
    } else arrow.clearTint();
    arrow.flight = { angle, weapon, left: weapon.range, dx: Math.cos(angle), dy: Math.sin(angle) };
  }

  update(seconds) {
    for (const arrow of [...this.pool.active]) {
      const { flight } = arrow;
      const step = Math.min(flight.left, flight.weapon.speed * seconds);
      arrow.x += flight.dx * step;
      arrow.y += flight.dy * step;
      flight.left -= step;
      if (arrow.light) Object.assign(arrow.light, { x: arrow.x, y: arrow.y });
      const enemy = this.enemyAt(arrow);
      if (enemy) EventBus.emit('projectile:hit', { enemy, weapon: flight.weapon, angle: flight.angle });
      else if (this.wallAt(arrow)) EventBus.emit('fx:hit', { x: arrow.x, y: arrow.y });
      else if (flight.left > 0) continue;
      arrow.setVisible(false);
      if (arrow.light) this.context.lights.delete(arrow.light);
      arrow.light = null;
      this.pool.release(arrow);
    }
  }

  enemyAt({ x, y }) {
    for (const enemy of this.context.enemies) {
      if (enemy.alive && Math.hypot(enemy.x - x, enemy.middleY - y) < enemy.def.radius + 3) return enemy;
    }
    return null;
  }

  wallAt({ x, y }) {
    // The arrow is drawn at chest height, so test the ground below it. Water doesn't stop it.
    const tile = this.context.layers.solid.getTileAtWorldXY(x, y + 6);
    return tile?.properties.solid && tile.properties.node !== 'water';
  }
}
