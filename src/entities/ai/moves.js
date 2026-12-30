// Movements and attack steps shared by every enemy.
import { EventBus } from '../../core/EventBus.js';
import { playSound } from '../../core/sfx.js';

export const angleTo = (from, to) => Math.atan2(to.y - from.y, to.x - from.x);
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Is this place inside the light of a fire that keeps animals out? */
export const nearFire = (place, world) => world.fires.some((fire) => distance(place, fire) < fire.safe);

/** Walk in a direction, stepping around trees, other enemies and, for animals, fire. `face` is where it looks meanwhile. */
export function steer(enemy, world, dx, dy, speed, seconds, face = null) {
  const { body } = enemy;
  if (body.blocked.left || body.blocked.right || body.blocked.up || body.blocked.down) {
    if (enemy.avoid <= 0) {
      enemy.avoid = 0.45;
      enemy.avoidSide = Math.random() < 0.5 ? -1 : 1;
    }
  }
  let angle = Math.atan2(dy, dx);
  if (enemy.avoid > 0) {
    enemy.avoid -= seconds;
    angle += enemy.avoidSide * 1.25;
  }
  let x = Math.cos(angle);
  let y = Math.sin(angle);

  for (const other of world.enemies) {
    if (other === enemy || !other.alive) continue;
    const gap = distance(enemy, other);
    if (gap < 16 && gap > 0) {
      x += ((enemy.x - other.x) / gap) * 0.7;
      y += ((enemy.y - other.y) / gap) * 0.7;
    }
  }

  if (enemy.def.fearsFire) {
    for (const fire of world.fires) {
      const gap = distance(enemy, fire) || 1;
      if (gap > fire.safe + 8) continue;
      const outX = (enemy.x - fire.x) / gap;
      const outY = (enemy.y - fire.y) / gap;
      const inward = Math.min(0, x * outX + y * outY);
      const push = gap < fire.safe ? 1 : 0;
      x += outX * (push - inward);
      y += outY * (push - inward);
    }
  }

  const length = Math.hypot(x, y);
  if (length < 0.05) return stop(enemy);
  enemy.setVelocity((x / length) * speed, (y / length) * speed);
  enemy.faceAngle(face ?? Math.atan2(y, x));
  enemy.animate('walk');
}

export function stop(enemy, action = 'idle') {
  enemy.setVelocity(0, 0);
  enemy.animate(action);
}

/** Is another of its kind already attacking? */
export const packBusy = (enemy, world) =>
  [...world.enemies].some(
    (other) => other !== enemy && other.type === enemy.type && (other.state === 'windup' || other.state === 'strike')
  );

/** Start an attack. The wind-up is what gives the player time to react. */
export function windUp(enemy) {
  enemy.enter('windup', enemy.def.windupMs / 1000);
  enemy.struck = false;
  playSound(enemy.def.sound);
  EventBus.emit('enemy:windup', { enemy });
}

/** Start the moving part of an attack. */
export function launch(enemy, seconds) {
  enemy.enter('strike', seconds);
  enemy.strikeTime = seconds;
}
