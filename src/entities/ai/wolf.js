import { distance, launch, nearFire, steer, windUp } from './moves.js';

const CIRCLE = 58; // how far away it circles

/** Hunts in packs: closes in, circles the player, and lunges one at a time. */
export const wolf = {
  speed: 230,

  chase(enemy, world, seconds) {
    const { player } = world;
    const { memory, def } = enemy;
    const gap = distance(enemy, player);
    const dx = (player.x - enemy.x) / (gap || 1);
    const dy = (player.y - enemy.y) / (gap || 1);
    if (gap > CIRCLE + 22) {
      steer(enemy, world, dx, dy, def.speed, seconds);
      return;
    }

    memory.side ??= Math.random() < 0.5 ? -1 : 1;
    memory.wait = (memory.wait ?? 0.7 + Math.random() * 0.8) - seconds;
    const pull = Math.max(-1, Math.min(1, (gap - CIRCLE) / 16));
    steer(enemy, world, -dy * memory.side + dx * pull, dx * memory.side + dy * pull, def.speed * 0.75, seconds);

    const packBusy = [...world.enemies].some(
      (other) => other !== enemy && other.type === enemy.type && (other.state === 'windup' || other.state === 'strike')
    );
    if (memory.wait > 0 || packBusy || nearFire(player, world)) return;
    memory.wait = undefined;
    memory.side = undefined;
    windUp(enemy);
  },

  strike: (enemy) => launch(enemy, 0.3),
  blocked: (enemy) => enemy.enter('recover', 0.6),
  after: (enemy) => enemy.enter('recover', 0.8),

  recover(enemy, world, seconds) {
    const { player } = world;
    steer(enemy, world, enemy.x - player.x, enemy.y - player.y, 45, seconds);
  }
};
