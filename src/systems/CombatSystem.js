import balance from '../data/balance.json';
import { EventBus, listen } from '../core/EventBus.js';
import { heldItem, playerStats } from '../core/playerStats.js';
import { shake } from '../core/settings.js';
import { playSound } from '../core/sfx.js';
import { notice, noticeOnce, session, takeItem } from '../core/session.js';
import { inSwing, rollDamage } from './combatRules.js';
import { countItem } from './inventoryRules.js';
import { soak } from './spellRules.js';
import { spendStamina } from './vitals.js';

const rules = balance.combat;
const SWING_LANDS = 0.1; // seconds between the click and the blow
const POSE_MS = 280;

/** The player's attacks, and the blows the player takes. */
export class CombatSystem {
  constructor(context) {
    this.context = context;
    Object.assign(this, { scene: context.scene, player: context.player, controls: context.controls });
    this.ready = { main: 0, off: 0 };
    this.swing = null;
    this.invulnerable = 0;

    listen(this.scene, 'player:struck', (blow) => this.takeBlow(blow));
    listen(this.scene, 'player:dodge', ({ seconds }) => (this.invulnerable = Math.max(this.invulnerable, seconds)));
    listen(this.scene, 'projectile:hit', ({ enemy, weapon, angle }) =>
      this.strike(enemy, weapon, angle, weapon.magic ? playerStats().magic : playerStats().ranged)
    );
    listen(this.scene, 'spell:hit', ({ enemy, weapon, angle }) => this.strike(enemy, weapon, angle, playerStats().magic));
  }

  get middle() {
    return { x: this.player.x, y: this.player.y - 9 };
  }

  update(seconds) {
    this.ready.main -= seconds;
    this.ready.off -= seconds;
    if (this.invulnerable > 0) {
      this.invulnerable -= seconds;
      const blink = this.invulnerable > 0 && Math.floor(this.invulnerable * 14) % 2 === 1;
      if (!session.dead) this.player.setAlpha(blink ? 0.45 : 1);
    }
    if (session.dead) return;
    if (this.swing) {
      this.swing.left -= seconds;
      if (this.swing.left <= 0) this.land();
    }

    // Read both, so the mouse is noticed as released even while the player is busy.
    const left = this.controls.mouse('left');
    const right = this.controls.mouse('right');
    if (this.player.busy) return;
    if (left && this.ready.main <= 0) this.attack();
    else if (right && this.ready.off <= 0) this.shoot();
  }

  /** Pay stamina, turn to the cursor and strike the pose. Returns the angle, or null. */
  begin(weapon) {
    if (!spendStamina(session.state.player.stats, weapon.stamina, balance.survival)) {
      noticeOnce('Too tired to fight');
      return null;
    }
    const aim = this.controls.aim();
    this.player.face(aim.x, aim.y);
    this.player.act('attack_swing', Math.min(POSE_MS, weapon.cooldownMs), null, rules.attackMoveFactor);
    this.ready[weapon.hand] = weapon.cooldownMs / 1000;
    return Math.atan2(aim.y - this.middle.y, aim.x - this.middle.x);
  }

  attack() {
    const held = heldItem('main');
    const weapon = held?.weapon ?? rules.fists;
    const angle = this.begin(weapon);
    if (angle === null) return;
    this.swing = { weapon, angle, left: SWING_LANDS };
    playSound('swing');
    EventBus.emit('player:swing', { angle, weapon, icon: held?.icon ?? null });
  }

  land() {
    const { weapon, angle } = this.swing;
    this.swing = null;
    const { melee } = playerStats();
    // A copy, because a killed slime adds new enemies that this swing must not hit.
    for (const enemy of [...this.context.enemies]) {
      const target = enemy.alive && { x: enemy.x, y: enemy.middleY };
      if (target && inSwing(this.middle, angle, weapon, target, enemy.def.radius)) {
        this.strike(enemy, weapon, Math.atan2(target.y - this.middle.y, target.x - this.middle.x), melee);
      }
    }
  }

  shoot() {
    const held = heldItem('off');
    if (!held?.weapon) {
      noticeOnce('You have no bow in hand');
      return;
    }
    const { weapon } = held;
    if (countItem(session.state.inventory, weapon.ammo) === 0) {
      noticeOnce('You have no arrows');
      return;
    }
    const angle = this.begin(weapon);
    if (angle === null) return;
    takeItem(weapon.ammo, 1);
    playSound('shoot');
    EventBus.emit('player:swing', { angle, weapon, icon: held.icon });
    EventBus.emit('projectile:fire', { ...this.middle, angle, weapon });
  }

  strike(enemy, weapon, angle, bonus) {
    if (!enemy.alive) return;
    const { crit, critDamage, knockback } = playerStats();
    const blocked = enemy.blocks(angle);
    const multiplier = blocked ? enemy.def.guard.damage : 1;
    const result = rollDamage(
      { damage: weapon.damage, multiplier, bonus, critChance: blocked ? 0 : crit, critDamage, armor: enemy.def.armor }, rules
    );
    EventBus.emit('fx:number', {
      x: enemy.x, y: enemy.y - enemy.def.height, text: blocked ? `${result.amount} blocked` : `${result.amount}${result.crit ? '!' : ''}`,
      tone: result.crit ? 'warn' : 'info'
    });
    EventBus.emit('fx:hit', { x: enemy.x, y: enemy.middleY });
    playSound(blocked ? 'block' : result.crit ? 'crit' : 'hit');
    if (enemy.takeHit(result.amount, angle, weapon.knockback * (1 + knockback) * (blocked ? 0.3 : 1))) playSound('death');
  }

  /** `force` is how hard the blow pushes, if that is not the usual amount. `effect` always comes with a wound. */
  takeBlow({ damage, angle, bleedChance, poisonChance = 0, force = rules.playerKnockback, effect = null }) {
    if (this.invulnerable > 0 || session.dead) return;
    const { player } = session.state;
    const { armor, guard, steady } = playerStats();
    const blow = rollDamage({ damage, multiplier: 1 - guard, critChance: rules.critChance, armor }, rules);
    const { crit } = blow;
    const amount = soak(this.context.ward, blow.amount);
    if (amount === 0) {
      this.absorb();
      return;
    }
    player.stats.health = Math.max(0, player.stats.health - amount);
    this.invulnerable = rules.invulnerableSeconds;
    this.player.stagger(angle, force * (1 - steady));
    shake(this.scene, 110, 0.004);
    playSound('hurt');
    EventBus.emit('fx:number', { x: this.player.x, y: this.player.y - 24, text: `-${amount}`, tone: 'bad' });
    if (crit || Math.random() < bleedChance) this.bleed(player, bleedChance);
    EventBus.emit('effect:add', { effect: 'poisoned', chance: poisonChance });
    if (effect) EventBus.emit('effect:add', { effect });
  }

  /** A ward took the whole blow: no wound, no push. */
  absorb() {
    this.invulnerable = rules.invulnerableSeconds / 2;
    playSound('block');
    EventBus.emit('fx:number', { x: this.player.x, y: this.player.y - 24, text: 'warded', tone: 'info' });
  }

  /** Only enemies with teeth cause bleeding. */
  bleed(player, bleedChance) {
    if (bleedChance === 0) return;
    if (!player.effects.bleeding) notice('You are bleeding. Use a bandage.', 'bad');
    player.effects.bleeding = balance.effects.bleeding.seconds * (1 - playerStats().resist);
  }
}
