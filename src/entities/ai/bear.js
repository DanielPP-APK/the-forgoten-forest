import { distance, launch, nearFire, steer, stop, windUp } from './moves.js';

/** Slow to strike but terrible when it does. It rears up first, and stands still afterwards. */
export const bear = {
  speed: 165,

  chase(enemy, world, seconds) {
    const { player } = world;
    if (nearFire(player, world)) {
      if (distance(enemy, player) < 110) steer(enemy, world, enemy.x - player.x, enemy.y - player.y, 40, seconds);
      else stop(enemy);
      return;
    }
    if (distance(enemy, player) > 46) {
      steer(enemy, world, player.x - enemy.x, player.y - enemy.y, enemy.def.speed, seconds);
    } else {
      windUp(enemy);
    }
  },

  strike: (enemy) => launch(enemy, 0.35),
  blocked: (enemy) => enemy.enter('recover', 1.2),
  after: (enemy) => enemy.enter('recover', 1.2),
  recover: (enemy) => stop(enemy)
};
