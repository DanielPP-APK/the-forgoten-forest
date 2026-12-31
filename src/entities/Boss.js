import { Enemy } from './Enemy.js';

/** A boss is an enemy that BossSystem directs. Weapons, arrows and spells treat it like any other. */
export class Boss extends Enemy {
  /** Stand in the lair, not yet awake. */
  settle(id, def, { x, y }) {
    this.setup(id, def, x, y);
    this.state = 'waiting';
    this.body.enable = false;
    return this;
  }

  /** Bosses can't be stunned or held. */
  get steadfast() {
    return true;
  }
}
