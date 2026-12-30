import { angleTo, distance, launch, packBusy, steer, windUp } from './moves.js';

const turnToward = (from, to, most) => {
  const difference = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + Math.max(-most, Math.min(most, difference));
};

/**
 * Walks behind its shield and turns slowly, so it can be walked around. The shield is down
 * from the moment it raises the sword until it has recovered.
 */
export const skeleton = {
  speed: 150,

  chase(enemy, world, seconds) {
    const { player } = world;
    const { memory, def } = enemy;
    const toPlayer = angleTo(enemy, player);
    const turn = ((def.guard?.turn ?? 360) * Math.PI) / 180;
    enemy.shield = turnToward(enemy.shield ?? toPlayer, toPlayer, turn * seconds);
    const gap = distance(enemy, player);
    const dx = Math.cos(toPlayer);
    const dy = Math.sin(toPlayer);
    if (gap > 30) {
      steer(enemy, world, dx, dy, def.speed, seconds, enemy.shield);
    } else if (packBusy(enemy, world)) {
      memory.side ??= Math.random() < 0.5 ? -1 : 1;
      steer(enemy, world, -dy * memory.side - dx * 0.4, dx * memory.side - dy * 0.4, def.speed * 0.6, seconds, enemy.shield);
    } else if (Math.cos(toPlayer - enemy.shield) > 0.7) {
      memory.side = undefined;
      windUp(enemy);
    } else {
      enemy.setVelocity(0, 0); // turning on the spot
      enemy.faceAngle(enemy.shield);
      enemy.animate('idle');
    }
  },

  strike: (enemy) => launch(enemy, 0.24),
  blocked: (enemy) => enemy.enter('recover', 0.8),
  after(enemy) {
    enemy.shield = enemy.aim;
    enemy.enter('recover', 0.9);
  },
  recover(enemy) {
    enemy.setVelocity(0, 0);
    enemy.animate('idle');
  }
};
