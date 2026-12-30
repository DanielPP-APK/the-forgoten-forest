import { distance, launch, steer, stop, windUp } from './moves.js';

const REST = 0.5;
const HOP = 0.35;

/** Hops closer in short bursts, squashes down, then leaps. */
export const slime = {
  speed: 130,

  chase(enemy, world, seconds) {
    const { player } = world;
    const { memory, def } = enemy;
    memory.hop = ((memory.hop ?? 0) + seconds) % (REST + HOP);
    if (memory.hop < REST) {
      stop(enemy);
      if (distance(enemy, player) < 34) windUp(enemy);
      return;
    }
    steer(enemy, world, player.x - enemy.x, player.y - enemy.y, def.speed, seconds);
  },

  strike: (enemy) => launch(enemy, 0.3),
  blocked: (enemy) => enemy.enter('recover', 0.9),
  after: (enemy) => enemy.enter('recover', 0.9),
  recover: (enemy) => stop(enemy)
};
