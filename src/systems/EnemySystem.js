import balance from '../data/balance.json';
import enemies from '../data/enemies.json';
import zones from '../data/zones.json';
import { EventBus, listen } from '../core/EventBus.js';
import { objectsOf, property } from '../core/mapObjects.js';
import { Pool } from '../core/Pool.js';
import { zoneMemory } from '../core/state.js';
import { Enemy } from '../entities/Enemy.js';
import { rally, think } from '../entities/ai/brain.js';
import { distance, nearFire } from '../entities/ai/moves.js';
import { phaseAt } from './clockRules.js';

const NOTHING_IN_THE_WAY = () => true;
const SLEEP_MARGIN = 100; // enemies further than this outside the view stand still
const CALM = new Set(['idle', 'patrol', 'return']);

/**
 * Keeps the zone populated. In Tiled, a point of type "enemies" on the objects layer is a
 * spawn point, with properties: enemy (name in enemies.json), count, night (only at night)
 * and elite (always the stronger kind; others become elite by chance).
 */
export class EnemySystem {
  constructor(context) {
    Object.assign(this, context);
    this.context = context; // for how far they can see, which the weather changes
    this.memory = zoneMemory(this.state, this.zoneId).spawns;
    this.pool = new Pool(() => {
      const enemy = new Enemy(this.scene);
      this.scene.physics.add.collider(enemy, this.layers.solid);
      return enemy;
    });
    this.enemies = this.pool.active;
    context.enemies = this.enemies; // shared with every other system
    /** Is anything hunting the player right now? */
    context.inCombat = () => [...this.enemies].some((enemy) => enemy.alive && !CALM.has(enemy.state));

    this.points = objectsOf(this.map, 'enemies')
      .filter((object) => enemies[property(object, 'enemy')])
      .flatMap((object) =>
        Array.from({ length: property(object, 'count') ?? 1 }, (_, i) => ({
          key: `${object.id}:${i}`, x: object.x, y: object.y,
          type: property(object, 'enemy'), night: Boolean(property(object, 'night')),
          elite: Boolean(property(object, 'elite'))
        }))
      );
    this.populated = new Set();
    this.nextCheck = 0;
    // Only underground, where walls are everywhere. Outside a tree would hide the player too well.
    const canSee = zones.zones[this.zoneId].dark ? (from, to) => this.clearLine(from, to) : NOTHING_IN_THE_WAY;
    this.world = { player: this.player, enemies: this.enemies, fires: [], sight: 1, night: false, canSee };

    listen(this.scene, 'enemy:hit', ({ enemy }) => this.react(enemy));
    listen(this.scene, 'enemy:summon', (call) => this.summon(call));
    listen(this.scene, 'enemy:died', ({ enemy }) => this.onDeath(enemy));
  }

  react(enemy) {
    if (enemy.def.boss) return;
    if (enemy.def.fearsFire && nearFire(this.player, this.world)) enemy.enter('flee', 2.5);
    else if (CALM.has(enemy.state)) enemy.enter('chase', 0);
    rally(enemy, this.world);
  }

  onDeath(enemy) {
    if (enemy.def.boss) return;
    const { def, spawnKey, x, y } = enemy;
    if (spawnKey) this.memory[spawnKey] = Math.round(this.state.world.minutes + def.respawnHours * 60);
    for (let i = 0; i < (def.split?.count ?? 0); i++) {
      const side = i % 2 ? 1 : -1;
      const place = this.freeSpot(x + side * 9, y) ?? { x, y };
      const child = this.pool.take().spawn(def.split.into, place.x, place.y);
      child.enter('recover', 0.7);
      child.knock = { x: side * 110, y: 0, left: 0.15 };
    }
  }

  /** Helpers called by an elite. They belong to no spawn point, so they never come back. */
  summon({ from, type, count }) {
    for (let i = 0; i < count && this.enemies.size < balance.enemies.maxActive; i++) {
      const angle = Math.random() * Math.PI * 2;
      const place = { x: from.x + Math.cos(angle) * 26, y: from.y + Math.sin(angle) * 26 };
      const free = this.freeSpot(place.x, place.y) && this.world.canSee(from, place);
      const helper = this.pool.take().spawn(type, free ? place.x : from.x, free ? place.y : from.y);
      helper.enter('alert', 0.8);
      EventBus.emit('fx:hit', { x: helper.x, y: helper.middleY });
    }
  }

  clearLine(from, to) {
    const steps = Math.ceil(distance(from, to) / 8);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const tile = this.layers.solid.getTileAtWorldXY(from.x + (to.x - from.x) * t, from.y - 3 + (to.y - from.y) * t);
      if (tile?.properties.opaque) return false;
    }
    return true;
  }

  isElite({ elite, type }) {
    const { chance, fromLevel } = balance.elites;
    return elite || (Boolean(enemies[type].elite) && this.state.player.level >= fromLevel && Math.random() < chance);
  }

  freeSpot(x, y, half = 7) {
    const blocked = [[-half, -8], [half, -8], [-half, 0], [half, 0]].some(([dx, dy]) =>
      this.layers.solid.getTileAtWorldXY(x + dx, y + dy)
    );
    return blocked || !this.layers.ground.getTileAtWorldXY(x, y) ? null : { x, y };
  }

  populate() {
    const { minutes } = this.state.world;
    const isNight = phaseAt(minutes, balance.clock) === 'night';
    for (const point of this.points) {
      if (this.populated.has(point.key) || (point.night && !isNight)) continue;
      if (minutes < (this.memory[point.key] ?? 0) || this.enemies.size >= balance.enemies.maxActive) continue;
      const gap = distance(point, this.player);
      // Never pop up beside the player, and leave the far side of the map empty.
      if (gap < balance.enemies.spawnDistance || gap > balance.enemies.activeDistance) continue;
      const half = Math.ceil(enemies[point.type].body.width / 2);
      const place = this.freeSpot(point.x + (Math.random() - 0.5) * 50, point.y + (Math.random() - 0.5) * 50, half);
      if (!place) continue; // tries again at the next check
      delete this.memory[point.key];
      this.populated.add(point.key);
      const enemy = this.pool.take().spawn(point.type, place.x, place.y, point.key, this.isElite(point));
      enemy.nightOnly = point.night;
    }
    const { activeDistance } = balance.enemies;
    for (const enemy of [...this.enemies]) {
      if (enemy.def.boss || !CALM.has(enemy.state) || this.inView(enemy, 0)) continue;
      const far = distance(enemy, this.player) > activeDistance + 100;
      if (far || (enemy.nightOnly && !isNight)) this.remove(enemy);
    }
  }

  remove(enemy) {
    this.populated.delete(enemy.spawnKey);
    enemy.nightOnly = false;
    enemy.retire();
    this.pool.release(enemy);
  }

  inView({ x, y }, margin) {
    const view = this.scene.cameras.main;
    return (
      x > view.scrollX - margin && x < view.scrollX + view.displayWidth + margin &&
      y > view.scrollY - margin && y < view.scrollY + view.displayHeight + margin
    );
  }

  update(seconds) {
    this.nextCheck -= seconds;
    if (this.nextCheck <= 0) {
      this.nextCheck = 1;
      this.populate();
    }

    this.world.sight = this.context.sight;
    this.world.night = phaseAt(this.state.world.minutes, balance.clock) === 'night';
    this.world.fires = [...this.lights]
      .filter((light) => light.glow && light.radius > 0)
      .map((light) => ({ x: light.x, y: light.y, safe: light.radius * balance.enemies.fireSafety }));

    for (const enemy of [...this.enemies]) {
      if (enemy.def.boss) continue; // BossSystem directs those
      enemy.tick(seconds);
      if (enemy.state === 'dying') {
        enemy.timer -= seconds;
        enemy.setAlpha(Math.max(0, Math.min(1, enemy.timer / 0.2)));
        if (enemy.timer <= 0) this.remove(enemy);
        continue;
      }
      if (!this.inView(enemy, SLEEP_MARGIN)) {
        this.sleep(enemy);
        continue;
      }
      if (enemy.anims.isPaused) enemy.anims.resume();
      if (enemy.knock.left > 0) {
        enemy.knock.left -= seconds;
        enemy.setVelocity(enemy.knock.x, enemy.knock.y);
        continue;
      }
      think(enemy, this.world, seconds);
    }
  }

  /** Far away nothing is simulated; whatever was going home has simply arrived. */
  sleep(enemy) {
    enemy.setVelocity(0, 0);
    enemy.anims.pause();
    if (enemy.state === 'idle') return;
    enemy.setPosition(enemy.home.x, enemy.home.y);
    enemy.body.reset(enemy.home.x, enemy.home.y);
    enemy.hp = enemy.def.health;
    enemy.enter('idle', 1);
  }

  afterPhysics() {
    for (const enemy of this.enemies) enemy.syncShadow();
  }
}
