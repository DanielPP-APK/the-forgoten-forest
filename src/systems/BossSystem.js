import { DEPTH } from '../config.js';
import balance from '../data/balance.json';
import bosses from '../data/bosses.json';
import { EventBus, listen } from '../core/EventBus.js';
import { objectsOf, property } from '../core/mapObjects.js';
import { heldItem } from '../core/playerStats.js';
import { notice, session } from '../core/session.js';
import { shake } from '../core/settings.js';
import { playSound } from '../core/sfx.js';
import { Boss } from '../entities/Boss.js';
import { matron } from '../entities/bosses/matron.js';
import { smith } from '../entities/bosses/smith.js';
import { unremembered } from '../entities/bosses/unremembered.js';
import { color } from '../ui/theme.js';
import { attacksFor, byPhase, chooseAttack, isHome, phaseFor, recordBossKill, roomAhead, weaponKind } from './bossRules.js';

const BEHAVIORS = { matron, smith, unremembered };
const PHASES = { 2: 'secondPhase', 3: 'thirdPhase' };
const EDGE = 40; // how far a boss stays from the edge of its arena
const rules = balance.bosses;

/**
 * Runs the fight in a lair. On the map a boss is a point of type "boss", named after an entry in
 * bosses.json, with the radius of its arena in pixels.
 */
export class BossSystem {
  constructor(context) {
    this.context = context;
    Object.assign(this, { scene: context.scene, state: context.state, player: context.player });
    const [place] = objectsOf(context.map, 'boss');
    if (!place) return;
    this.id = place.name;
    this.def = bosses[this.id];
    const radius = property(place, 'radius');
    this.arena = { x: place.x, y: place.y, radius, far: radius + rules.leaveMargin }; // beyond `far` the fight ends
    this.behavior = BEHAVIORS[this.id];
    this.light = { x: 0, y: 0, radius: 0, flicker: true };
    context.lights.add(this.light);
    if (!isHome(this.state, this.id)) {
      this.quiet = 1.5;
      return;
    }
    this.boss = new Boss(this.scene);
    const held = [heldItem('main'), heldItem('off')].find((item) => item?.weapon);
    this.copied = { weapon: held?.weapon, icon: held?.icon ?? null }; // what the player used last
    listen(this.scene, 'player:swing', ({ weapon, icon }) => (this.copied = { weapon, icon }));
    this.mirrored = this.scene.add.image(0, 0, 'items', 0).setTint(color('orchid')).setDepth(DEPTH.glow).setVisible(false);
    this.settle();
    listen(this.scene, 'enemy:died', ({ enemy }) => enemy === this.boss && this.onDeath());
  }

  /** Back to the middle, healed, as if nothing had happened. */
  settle() {
    const { boss, context } = this;
    context.enemies.delete(boss);
    boss.settle(this.id, this.def, this.arena);
    this.phase = 1;
    this.mode = 'waiting';
    this.wait = 0;
    this.away = 0;
    this.last = null;
    this.queue = [];
    this.slide = null;
    this.mirroring = false;
    this.nextAdds = 0;
    this.light.radius = 0;
    this.lights(true);
    EventBus.emit('hazard:clear');
    this.clearAdds();
  }

  update(seconds) {
    if (this.quiet > 0) {
      this.quiet -= seconds;
      if (this.quiet <= 0) notice('Nothing moves here. For now.');
    }
    const { boss } = this;
    if (!boss || boss.state === 'retired') return;
    boss.tick(seconds);
    if (boss.state === 'dying') this.fade(seconds);
    else if (this.mode === 'waiting') this.watch();
    else if (session.dead) {
      boss.setVelocity(0, 0);
      boss.animate('idle');
    } else this.fight(seconds);
  }

  watch() {
    this.boss.animate('idle');
    if (session.dead || this.gap() > this.def.wakeAt) return;
    this.context.enemies.add(this.boss);
    this.boss.state = 'fighting';
    this.boss.body.enable = true;
    this.mode = 'walk';
    this.wait = 1.6;
    playSound(this.def.sound);
    notice(this.def.wakes, 'bad');
    EventBus.emit('boss:start', { boss: this.boss });
  }

  fight(seconds) {
    if (this.hasLeft(seconds)) return;
    this.runQueue(seconds);
    if (this.phase < phaseFor(this.def, this.boss.hp)) this.nextPhase();
    if (this.phase > 1) this.callAdds(seconds);
    this.wait -= seconds;
    this[this.mode](seconds);
  }

  attacksNow() {
    return attacksFor(this.def.attacks, this.phase, weaponKind(this.copied.weapon));
  }

  /** Come closer, then attack. */
  walk() {
    const { boss, def } = this;
    if (this.wait <= 0) {
      const attacks = this.attacksNow();
      const name = chooseAttack(attacks, this.gap(), this.last);
      this.last = name;
      this.rest = attacks[name].rest;
      this.mode = 'attack';
      boss.setVelocity(0, 0);
      boss.faceAngle(this.aim());
      playSound(def.sound);
      this.wait = this.behavior.attacks[name](this, attacks[name], attacks);
      return;
    }
    const angle = this.aim();
    const speed = this.gap() > def.near ? byPhase(def.speed, this.phase) : 0;
    boss.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    boss.faceAngle(angle);
    boss.animate(speed ? 'walk' : 'idle');
    this.stayInside();
  }

  attack(seconds) {
    this.rush(seconds);
    this.boss.animate(this.wait < 0.25 ? 'attack' : 'windup');
    if (this.wait <= 0) {
      this.mode = 'recover';
      this.wait = this.rest;
    }
  }

  /** Stand still, or move along a dash. */
  rush(seconds) {
    const { boss, slide } = this;
    if (!slide) {
      boss.setVelocity(0, 0);
      return;
    }
    // Slow enough in the last frame to end exactly where the line ends.
    const step = Math.min(slide.speed, slide.far / seconds);
    boss.setVelocity(Math.cos(slide.angle) * step, Math.sin(slide.angle) * step);
    slide.far -= step * seconds;
    if (slide.far <= 0.5) this.slide = null;
  }

  /** The moment to strike back. */
  recover() {
    this.boss.setVelocity(0, 0);
    this.boss.animate('hurt');
    if (this.wait > 0) return;
    this.mode = 'walk';
    this.wait = byPhase(this.def.pause, this.phase);
  }

  stayInside() {
    const { boss, arena } = this;
    const far = Math.hypot(boss.x - arena.x, boss.y - arena.y);
    const most = arena.radius - EDGE - (this.phase > 1 && this.def.ring ? arena.radius - this.def.ring.to : 0);
    if (far <= most) return;
    boss.body.reset(arena.x + ((boss.x - arena.x) / far) * most, arena.y + ((boss.y - arena.y) / far) * most);
  }

  /** Whoever walks away ends the fight, and the boss heals. */
  hasLeft(seconds) {
    const { arena, player } = this;
    const outside = Math.hypot(player.x - arena.x, player.y - arena.y) > arena.far;
    this.away = outside ? this.away + seconds : 0;
    if (this.away < rules.leaveSeconds) return false;
    notice(`${this.def.name} settles down, and heals`, 'warn');
    EventBus.emit('boss:end');
    this.settle();
    return true;
  }

  nextPhase() {
    const { boss, def } = this;
    this.phase += 1;
    this.nextAdds = 1;
    playSound('roar');
    shake(this.scene, 300, 0.005);
    notice([def.phaseText].flat()[this.phase - 2], 'bad');
    EventBus.emit('fx:number', { x: boss.x, y: boss.y - def.height - 10, text: 'RAGE', tone: 'bad' });
    this.behavior[PHASES[this.phase]](this, def);
  }

  callAdds(seconds) {
    const { adds } = this.def;
    if (!adds) return;
    this.nextAdds -= seconds;
    if (this.nextAdds > 0) return;
    this.nextAdds = adds.every;
    const alive = this.adds().length;
    const count = Math.min(adds.count, adds.most - alive);
    if (count > 0) EventBus.emit('enemy:summon', { from: this.boss, type: adds.type, count });
  }

  adds() {
    return [...this.context.enemies].filter((enemy) => enemy.alive && enemy.type === this.def.adds?.type);
  }

  clearAdds() {
    for (const enemy of this.adds()) enemy.takeHit(enemy.hp, 0, 0);
  }

  onDeath() {
    const { boss } = this;
    boss.enter('dying', rules.dieSeconds);
    this.queue = [];
    this.mirroring = false;
    this.light.radius = 0;
    recordBossKill(this.state, this.id, this.def);
    EventBus.emit('hazard:clear');
    EventBus.emit('boss:end');
    this.lights(true);
    this.clearAdds();
    playSound('beaten');
    shake(this.scene, 500, 0.006);
    notice(this.def.beaten, 'good');
  }

  fade(seconds) {
    const { boss } = this;
    boss.timer -= seconds;
    boss.setAlpha(Math.max(0, Math.min(1, boss.timer / 0.5)));
    if (boss.timer > 0) return;
    this.context.enemies.delete(boss);
    boss.retire();
  }

  runQueue(seconds) {
    for (const entry of [...this.queue]) {
      entry.left -= seconds;
      if (entry.left > 0) continue;
      this.queue.splice(this.queue.indexOf(entry), 1);
      entry.action();
    }
  }

  afterPhysics() {
    if (!this.boss) return;
    this.boss.syncShadow();
    this.showMirrored();
    if (this.light.radius > 0) Object.assign(this.light, { x: this.boss.x + (this.boss.flipX ? -16 : 16), y: this.boss.y - 30 });
  }

  /** The weapon it copies floats above its head, so the player can see what is coming. */
  showMirrored() {
    const { boss, mirrored, copied } = this;
    mirrored.setVisible(this.mirroring && copied.icon !== null);
    if (!mirrored.visible) return;
    mirrored.setFrame(copied.icon).setPosition(boss.x, boss.y - 74 + Math.sin(this.scene.time.now / 300) * 2);
  }

  // What the attacks in entities/bosses use -------------------------------------------

  aim() {
    return Math.atan2(this.player.y - 3 - this.boss.y, this.player.x - this.boss.x);
  }

  gap() {
    return Math.hypot(this.player.x - this.boss.x, this.player.y - this.boss.y);
  }

  add(hazard) {
    EventBus.emit('hazard:add', hazard);
  }

  later(left, action) {
    this.queue.push({ left, action });
  }

  say(sound) {
    playSound(sound);
  }

  random() {
    return Math.random();
  }

  /** Turn the lamps of the lair on or off. In the dark a torch does not help either. */
  lights(on) {
    this.context.snuffed = !on;
    EventBus.emit('lamps:set', { on });
  }

  glow(radius) {
    this.light.radius = radius;
  }

  /** Leave only a part of every lamp. */
  dim(part) {
    EventBus.emit('lamps:set', { on: true, part });
  }

  /** Show and copy the weapon of the player. */
  mirror() {
    this.mirroring = true;
  }

  /** How far the boss can go in a direction. */
  room(angle, most) {
    return roomAhead(this.arena, EDGE, this.boss, angle, most);
  }

  dash(angle, far, seconds) {
    this.boss.faceAngle(angle);
    this.slide = { angle, far, speed: far / seconds };
  }
}
