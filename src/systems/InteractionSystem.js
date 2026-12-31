import balance from '../data/balance.json';
import { DEPTH } from '../config.js';
import { EventBus } from '../core/EventBus.js';
import { session } from '../core/session.js';

const FACING = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };

const RANKS = { first: -1000, last: 1000 };

/**
 * Finds what the player could use and reports it when E is pressed.
 * Other systems add functions to `providers`; each returns nearby targets:
 * { x, y, width, height, label, event, data, hold, rank, hidden }. With rank "first" or "last" it goes before or after
 * everything else in reach, and `hidden` leaves out the marker.
 */
export class InteractionSystem {
  constructor({ scene, player, controls, providers }) {
    Object.assign(this, { player, controls, providers });
    this.marker = scene.add.image(0, 0, 'fx_marker').setDepth(DEPTH.marker).setVisible(false);
    this.label = null;
  }

  update() {
    const pressed = this.controls.justPressed('interact');
    if (this.player.action) return;
    const target = session.dead ? null : this.findTarget();
    this.show(target);
    if (target && (pressed || (target.hold && this.controls.isDown('interact')))) {
      EventBus.emit(target.event, target.data);
    }
  }

  findTarget() {
    const { center } = this.player.body;
    const [faceX, faceY] = FACING[this.player.facing];
    let best = null;
    let bestScore = Infinity;
    for (const target of this.providers.flatMap((provider) => provider(center))) {
      const dx = Math.max(target.x - center.x, 0, center.x - target.x - target.width);
      const dy = Math.max(target.y - center.y, 0, center.y - target.y - target.height);
      const distance = Math.hypot(dx, dy);
      if (distance > balance.gathering.reach) continue;
      // Prefer what the player is looking at.
      const toX = target.x + target.width / 2 - center.x;
      const toY = target.y + target.height / 2 - center.y;
      const ahead = (toX * faceX + toY * faceY) / (Math.hypot(toX, toY) || 1);
      const score = distance - ahead * 12 + (RANKS[target.rank] ?? 0);
      if (score < bestScore) [best, bestScore] = [target, score];
    }
    return best;
  }

  show(target) {
    this.marker.setVisible(Boolean(target) && !target.hidden);
    if (target) this.marker.setPosition(target.x + target.width / 2, target.y - 5);
    const label = target?.label ?? null;
    if (label === this.label) return;
    this.label = label;
    EventBus.emit('interact:label', { label });
  }
}
