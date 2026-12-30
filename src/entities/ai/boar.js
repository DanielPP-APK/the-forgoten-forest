import { playSound } from '../../core/sfx.js';
import { distance, launch, nearFire, steer, stop, windUp } from './moves.js';

/** Charges in a straight line, then stands stunned: that is the moment to hit it. */
export const boar = {
  speed: 190,

  chase(enemy, world, seconds) {
    const { player } = world;
    if (nearFire(player, world)) {
      // It keeps its distance and waits.
      if (distance(enemy, player) < 110) steer(enemy, world, enemy.x - player.x, enemy.y - player.y, 40, seconds);
      else stop(enemy);
      return;
    }
    if (distance(enemy, player) > 105) {
      steer(enemy, world, player.x - enemy.x, player.y - enemy.y, enemy.def.speed, seconds);
    } else {
      windUp(enemy);
    }
  },

  strike: (enemy) => launch(enemy, 1),
  blocked(enemy) {
    playSound('thud');
    enemy.enter('stunned', 1.8);
  },
  after: (enemy) => enemy.enter('stunned', 1.1),
  recover: (enemy) => stop(enemy)
};
