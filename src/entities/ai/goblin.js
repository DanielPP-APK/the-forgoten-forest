import { distance, launch, packBusy, steer, windUp } from './moves.js';

/** Fights with a blade: runs in, slashes, steps back. Not afraid of fire, and calls the camp for help. */
export const goblin = {
  speed: 170,

  chase(enemy, world, seconds) {
    const { player } = world;
    const { memory, def } = enemy;
    const gap = distance(enemy, player);
    const dx = (player.x - enemy.x) / (gap || 1);
    const dy = (player.y - enemy.y) / (gap || 1);
    if (gap > 34) {
      steer(enemy, world, dx, dy, def.speed, seconds);
      return;
    }
    // Only one slashes at a time; the others move around the player.
    if (packBusy(enemy, world)) {
      memory.side ??= Math.random() < 0.5 ? -1 : 1;
      steer(enemy, world, -dy * memory.side - dx * 0.4, dx * memory.side - dy * 0.4, def.speed * 0.6, seconds);
      return;
    }
    memory.side = undefined;
    windUp(enemy);
  },

  strike: (enemy) => launch(enemy, 0.22),
  blocked: (enemy) => enemy.enter('recover', 0.7),
  after: (enemy) => enemy.enter('recover', 0.8),

  recover(enemy, world, seconds) {
    const { player } = world;
    steer(enemy, world, enemy.x - player.x, enemy.y - player.y, 50, seconds);
  }
};
