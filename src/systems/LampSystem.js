import zones from '../data/zones.json';
import { objectsOf, property } from '../core/mapObjects.js';
import { notice } from '../core/session.js';

/** Lights that belong to the map: points of type "lamp" with a radius. */
export class LampSystem {
  constructor({ map, state, zoneId, lights }) {
    for (const lamp of objectsOf(map, 'lamp')) {
      lights.add({ x: lamp.x, y: lamp.y, radius: property(lamp, 'radius'), flicker: true, dim: 0.85 });
    }
    this.world = state.world;
    this.wait = zones.zones[zoneId].dark ? 1.5 : 0;
  }

  update(seconds) {
    if (this.wait <= 0) return;
    this.wait -= seconds;
    if (this.wait <= 0 && this.world.torchUntil <= this.world.minutes) {
      notice('It is always dark here. Light a torch.', 'warn');
    }
  }
}
