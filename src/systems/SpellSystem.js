import balance from '../data/balance.json';
import spells from '../data/spells.json';
import { DEPTH } from '../config.js';
import { EventBus } from '../core/EventBus.js';
import { playerStats } from '../core/playerStats.js';
import { notice, noticeOnce, session } from '../core/session.js';
import { playSound } from '../core/sfx.js';
import { color } from '../ui/theme.js';
import { chosenSpell, isSilenced, nextSpell, spellPower, spellWait } from './spellRules.js';
import { spendStamina } from './vitals.js';

const POSE_MS = 260;
const SHOW_ROOTS = 0.5;

/** Casting. F casts the chosen spell toward the cursor, R turns to the next one. */
export class SpellSystem {
  constructor(context) {
    this.context = context;
    Object.assign(this, { scene: context.scene, state: context.state, player: context.player, controls: context.controls });
    session.spellWaits ??= {}; // seconds until each spell is ready; the HUD shows them
    this.art = context.scene.add.graphics().setDepth(DEPTH.glow);
    this.shell = { x: 0, y: 0, radius: 0, dim: 0.5 };
    context.lights.add(this.shell);
    this.marks = []; // roots and steps that are still fading
  }

  update(seconds) {
    const { ward } = this.context;
    const waits = session.spellWaits;
    for (const id of Object.keys(waits)) waits[id] = Math.max(0, waits[id] - seconds);
    ward.seconds -= seconds;
    if (ward.left > 0 && ward.seconds <= 0) ward.left = 0;
    this.marks = this.marks.filter((mark) => (mark.left -= seconds) > 0);

    // Always read both keys, so an early press is not kept for later.
    const cast = this.controls.justPressed('cast');
    const turn = this.controls.justPressed('spell');
    if (session.dead) return;
    if (turn) this.turn();
    if (cast && !this.player.busy) this.cast();
  }

  turn() {
    const id = nextSpell(this.state, spells);
    if (!id) noticeOnce('You know no spells. Intellect wakes the first one.');
    else {
      this.state.player.spell = id;
      notice(`Spell: ${spells[id].name}`);
    }
  }

  cast() {
    const id = chosenSpell(this.state, spells);
    if (!id) {
      noticeOnce('You know no spells. Intellect wakes the first one.');
      return;
    }
    if (isSilenced(this.state, balance.effects)) {
      noticeOnce('You open your mouth, and the words are gone');
      return;
    }
    if ((session.spellWaits[id] ?? 0) > 0) return;
    const spell = spells[id];
    const aim = this.controls.aim();
    const from = { x: this.player.x, y: this.player.y - 9 };
    const target = { ...aim, angle: Math.atan2(aim.y - from.y, aim.x - from.x), gap: Math.hypot(aim.x - from.x, aim.y - from.y), from };
    if (!spendStamina(this.state.player.stats, spell.stamina, balance.survival)) {
      noticeOnce('Too tired for magic');
      return;
    }
    const stats = playerStats();
    this.player.face(aim.x, aim.y);
    this.player.act('attack_swing', POSE_MS, null, balance.combat.attackMoveFactor);
    session.spellWaits[id] = spellWait(spell.cooldown, stats, balance.magic);
    this[id](spell, target, stats);
  }

  ember_bolt({ damage, range, speed, knockback }, { angle, from }) {
    playSound('ember');
    EventBus.emit('projectile:fire', { ...from, angle, weapon: { damage, range, speed, knockback, magic: true } });
  }

  pale_ward({ absorb, seconds }, _target, stats) {
    playSound('ward');
    Object.assign(this.context.ward, { left: spellPower(absorb, stats), seconds });
  }

  root_snare({ damage, radius, range, seconds, bossFactor }, { angle, gap, from }) {
    const far = Math.min(range, gap);
    const x = from.x + Math.cos(angle) * far;
    const y = from.y + 9 + Math.sin(angle) * far;
    playSound('roots');
    this.marks.push({ x, y, radius, left: SHOW_ROOTS, tint: 'moss' });
    // A copy, because a slime that splits must not be caught twice.
    for (const enemy of [...this.context.enemies]) {
      if (!enemy.alive || Math.hypot(enemy.x - x, enemy.y - y) > radius + enemy.def.radius) continue;
      const strength = damage * (enemy.steadfast ? bossFactor : 1);
      EventBus.emit('spell:hit', { enemy, weapon: { damage: strength, knockback: 0, magic: true }, angle });
      if (enemy.alive && !enemy.steadfast) enemy.enter('stunned', seconds);
    }
  }

  veilstep({ range, safeSeconds }, { angle, gap }) {
    const { player } = this;
    const most = Math.min(range, gap);
    let far = 0;
    while (far + 4 <= most && this.isFree(player.x + Math.cos(angle) * (far + 4), player.y + Math.sin(angle) * (far + 4))) far += 4;
    playSound('veil');
    this.marks.push({ x: player.x, y: player.y - 9, radius: 14, left: 0.3, tint: 'orchid' });
    player.body.reset(player.x + Math.cos(angle) * far, player.y + Math.sin(angle) * far);
    this.marks.push({ x: player.x, y: player.y - 9, radius: 14, left: 0.4, tint: 'orchid' });
    EventBus.emit('player:dodge', { seconds: safeSeconds });
  }

  /** The body is 10 by 6 pixels and ends at the player's feet. */
  isFree(x, y) {
    const { solid, ground } = this.context.layers;
    return Boolean(ground.getTileAtWorldXY(x, y - 1)) &&
      [[-6, -7], [5, -7], [-6, 0], [5, 0]].every(([dx, dy]) => !solid.getTileAtWorldXY(x + dx, y + dy)?.collides);
  }

  afterPhysics() {
    const { art, player } = this;
    const { ward } = this.context;
    art.clear();
    const shown = ward.left > 0 && !session.dead;
    Object.assign(this.shell, { x: player.x, y: player.y - 10, radius: shown ? 30 : 0 });
    if (shown) {
      const fading = ward.seconds < 2 && Math.floor(ward.seconds * 6) % 2 === 0;
      art.fillStyle(color('ice'), 0.16).fillCircle(player.x, player.y - 10, 15);
      art.lineStyle(1, color('ice'), fading ? 0.3 : 0.9).strokeCircle(player.x, player.y - 10, 15);
    }
    for (const { x, y, radius, left, tint } of this.marks) {
      art.fillStyle(color(tint), Math.min(0.5, left)).fillCircle(x, y, radius);
      art.lineStyle(2, color(tint), Math.min(1, left * 3)).strokeCircle(x, y, radius);
    }
  }
}
