import { listen } from '../core/EventBus.js';
import { travel } from '../core/flow.js';
import { objectsOf, property } from '../core/mapObjects.js';
import { session } from '../core/session.js';

const FADE_MS = 300;

/**
 * Walking into a rectangle of type "exit" leads to another zone. Its properties are
 * `to` (a zone in zones.json) and `at` (the name of an "arrival" point on that zone's map).
 */
export class TravelSystem {
  constructor({ scene, map, player }) {
    Object.assign(this, { scene, player });
    this.exits = objectsOf(map, 'exit');
    this.leaving = false;
    listen(scene, 'travel:go', ({ to, at }) => this.go(to, at)); // for ways that are not an exit rectangle
    listen(scene, 'player:died', () => this.scene.cameras.main.resetFX());
  }

  update() {
    if (this.leaving || session.dead) return;
    const { x, y } = this.player.body.center;
    const exit = this.exits.find((area) => x > area.x && y > area.y && x < area.x + area.width && y < area.y + area.height);
    if (exit) this.go(property(exit, 'to'), property(exit, 'at'));
  }

  go(to, at) {
    if (this.leaving || session.dead) return;
    this.leaving = true;
    this.scene.cameras.main.fadeOut(FADE_MS);
    this.scene.time.delayedCall(FADE_MS, () => {
      if (!session.dead) travel(this.scene, to, at);
    });
  }
}
