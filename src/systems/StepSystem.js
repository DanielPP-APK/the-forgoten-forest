import data from '../data/sounds.json';
import { playSound } from '../core/sfx.js';

const { every, tiles } = data.steps;
const SURFACES = Object.entries(tiles);

/** Footsteps. The ground decides how they sound. */
export class StepSystem {
  constructor({ player, layers, map }) {
    Object.assign(this, { player, ground: layers.ground, first: map.tilesets[0].firstgid });
    this.left = every.walk;
  }

  afterPhysics() {
    const { player } = this;
    const moved = player.body.deltaAbsX() + player.body.deltaAbsY();
    if (moved === 0 || moved > 20 || player.knock.left > 0) return; // standing, or put somewhere else
    this.left -= Math.hypot(player.body.deltaX(), player.body.deltaY());
    if (this.left > 0) return;
    this.left = player.running ? every.run : every.walk;
    const tile = this.ground.getTileAtWorldXY(player.x, player.y - 2);
    const index = (tile?.index ?? 0) - this.first;
    const surface = SURFACES.find(([, [from, to]]) => index >= from && index <= to);
    if (surface) playSound(surface[0], player.running ? 1 : 0.7);
  }
}
