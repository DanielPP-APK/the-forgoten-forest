// What every enemy does: idle, patrol, notice the player, give up, and go home.
// Attacking itself differs per enemy, see the other files here.
import { EventBus } from '../../core/EventBus.js';
import { session } from '../../core/session.js';
import { playSound } from '../../core/sfx.js';
import { bear } from './bear.js';
import { boar } from './boar.js';
import { goblin } from './goblin.js';
import { angleTo, distance, steer, stop } from './moves.js';
import { skeleton } from './skeleton.js';
import { slime } from './slime.js';
import { wolf } from './wolf.js';

const BEHAVIORS = { bear, boar, goblin, skeleton, slime, wolf };
const GIVE_UP = 4; // seconds of hunting without seeing the player
const CHEST = 9; // blows are aimed and measured this far above the player's feet

const STATES = {
  idle(enemy, world) {
    stop(enemy);
    if (notices(enemy, world)) return;
    if (enemy.timer > 0) return;
    const angle = Math.random() * Math.PI * 2;
    const reach = 16 + Math.random() * 40;
    enemy.goal = { x: enemy.home.x + Math.cos(angle) * reach, y: enemy.home.y + Math.sin(angle) * reach };
    enemy.enter('patrol', 3);
  },

  patrol(enemy, world, seconds) {
    if (notices(enemy, world)) return;
    if (enemy.timer <= 0 || distance(enemy, enemy.goal) < 6) {
      enemy.enter('idle', 1 + Math.random() * 3);
      return;
    }
    const { goal, def } = enemy;
    steer(enemy, world, goal.x - enemy.x, goal.y - enemy.y, def.patrolSpeed, seconds);
  },

  /** A short pause with a sound and a "!", so nobody is attacked without warning. */
  alert(enemy, world) {
    enemy.faceAngle(angleTo(enemy, world.player));
    stop(enemy);
    if (enemy.timer <= 0) enemy.enter('chase', 0);
  },

  chase(enemy, world, seconds) {
    const { def } = enemy;
    const lost = distance(enemy, world.player) > def.lose && enemy.provoked <= 0;
    enemy.blind = world.canSee(enemy, world.player) ? 0 : enemy.blind + seconds;
    if (session.dead || lost || enemy.blind > GIVE_UP || distance(enemy, enemy.home) > def.leash) {
      enemy.enter('return', 8);
      return;
    }
    BEHAVIORS[def.behavior].chase(enemy, world, seconds);
  },

  windup(enemy, world) {
    // The last moment of a wind-up no longer follows the player, so stepping aside works.
    if (enemy.timer > enemy.def.aimLockMs / 1000) {
      enemy.aim = Math.atan2(world.player.y - CHEST - enemy.middleY, world.player.x - enemy.x);
      enemy.faceAngle(enemy.aim);
    }
    stop(enemy, 'windup');
    if (enemy.timer <= 0) BEHAVIORS[enemy.def.behavior].strike(enemy, world);
  },

  strike(enemy, world) {
    const { def, aim } = enemy;
    const { speed, blocked, after } = BEHAVIORS[def.behavior];
    const { left, right, up, down } = enemy.body.blocked;
    const hitWall = (left || right || up || down) && enemy.timer < enemy.strikeTime - 0.05;
    enemy.setVelocity(Math.cos(aim) * speed, Math.sin(aim) * speed);
    enemy.animate('attack');
    const touching = Math.hypot(enemy.x - world.player.x, enemy.middleY - (world.player.y - CHEST)) < def.radius + 8;
    if (touching && !enemy.struck) {
      enemy.struck = true;
      EventBus.emit('player:struck', {
        damage: def.damage * (world.night ? 1 + (def.nightDamage ?? 0) : 1), angle: aim,
        bleedChance: def.bleedChance ?? 0, poisonChance: def.poisonChance ?? 0
      });
    }
    if (hitWall) blocked(enemy);
    else if (enemy.timer <= 0) after(enemy);
  },

  recover(enemy, world, seconds) {
    BEHAVIORS[enemy.def.behavior].recover(enemy, world, seconds);
    if (enemy.timer <= 0) enemy.enter('chase', 0);
  },

  stunned(enemy) {
    stop(enemy, 'hurt');
    if (enemy.timer <= 0) enemy.enter('chase', 0);
  },

  flee(enemy, world, seconds) {
    const { player } = world;
    steer(enemy, world, enemy.x - player.x, enemy.y - player.y, enemy.def.speed, seconds);
    if (enemy.timer <= 0) enemy.enter('return', 8);
  },

  return(enemy, world, seconds) {
    const { home, def } = enemy;
    steer(enemy, world, home.x - enemy.x, home.y - enemy.y, def.speed, seconds);
    if (distance(enemy, home) > 12 && enemy.timer > 0) return;
    enemy.hp = def.health;
    enemy.enter('idle', 2);
  }
};

/** Has the player come close enough to be seen? */
function notices(enemy, world) {
  if (session.dead || distance(enemy, world.player) > enemy.def.detect * world.sight) return false;
  if (!world.canSee(enemy, world.player)) return false;
  alarm(enemy);
  rally(enemy, world);
  return true;
}

/** Become aware of the player. */
function alarm(enemy) {
  enemy.blind = 0;
  enemy.enter('alert', 0.35);
  playSound(enemy.def.sound);
  EventBus.emit('enemy:alert', { enemy });
}

/** Goblins warn each other. */
export function rally(enemy, world) {
  if (!enemy.def.calls) return;
  for (const other of world.enemies) {
    const calm = other.state === 'idle' || other.state === 'patrol';
    if (other !== enemy && other.type === enemy.type && calm && distance(enemy, other) < enemy.def.calls) alarm(other);
  }
}

export function think(enemy, world, seconds) {
  enemy.timer -= seconds;
  STATES[enemy.state](enemy, world, seconds);
}
