import items from '../data/items.json';
import zones from '../data/zones.json';
import { listen } from '../core/EventBus.js';
import { objectsOf, property } from '../core/mapObjects.js';
import { notice } from '../core/session.js';

/** Lights that belong to the map: points of type "lamp" with a radius. */
export class LampSystem {
  constructor({ scene, map, layers, state, zoneId, lights }) {
    this.lamps = objectsOf(map, 'lamp').map((lamp) => {
      const radius = property(lamp, 'radius');
      const light = { x: lamp.x, y: lamp.y, radius, flicker: true, dim: 0.85 };
      lights.add(light);
      return { light, radius, tile: layers.solid.getTileAtWorldXY(lamp.x, lamp.y) };
    });
    const [tileset] = map.tilesets;
    this.tiles = Object.fromEntries(
      Object.entries(tileset.tileProperties).map(([id, { name }]) => [name, Number(id) + tileset.firstgid])
    );
    this.world = state.world;
    this.worn = state.player.equipment;
    this.wait = zones.zones[zoneId].dark ? 1.5 : 0;
    listen(scene, 'lamps:set', ({ on, part }) => this.set(on, part));
  }

  /** `part` is how much of the light stays. A forge fire that goes out also looks cold. */
  set(on, part = 1) {
    const { forgeFire, forgeCold } = this.tiles;
    for (const { light, radius, tile } of this.lamps) {
      light.radius = on ? radius * part : 0;
      if (tile && [forgeFire, forgeCold].includes(tile.index)) tile.index = on ? forgeFire : forgeCold;
    }
  }

  update(seconds) {
    if (this.wait <= 0) return;
    this.wait -= seconds;
    if (this.wait <= 0 && !items[this.worn.off]?.glow && this.world.torchUntil <= this.world.minutes) {
      notice('It is always dark here. Light a torch.', 'warn');
    }
  }
}
