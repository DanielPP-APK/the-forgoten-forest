import items from '../data/items.json';
import placeables from '../data/placeables.json';
import { DEPTH } from '../config.js';
import { EventBus, listen } from '../core/EventBus.js';
import { playSound } from '../core/sfx.js';
import { giveItem, notice, session, takeItem } from '../core/session.js';
import { zoneMemory } from '../core/state.js';

const AHEAD = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
const tileOf = (value) => Math.floor(value / 16);

/** Workbenches, chests and shelters: placing, using and packing them up. */
export class PlaceableSystem {
  constructor(context) {
    Object.assign(this, context);
    this.context = context; // for what later systems fill in, such as the enemies
    this.memory = zoneMemory(this.state, this.zoneId);
    this.placed = this.memory.placed;
    this.sprites = new Map();

    const [tileset] = this.map.tilesets;
    const [id] = Object.entries(tileset.tileProperties).find(([, { name }]) => name === 'blocked');
    this.blockedTile = Number(id) + tileset.firstgid;

    this.placed.forEach((thing) => this.show(thing));
    this.freePlayer();

    this.providers.push(() => this.placed.map((thing) => this.targetFor(thing)));
    this.stations.push(() =>
      this.placed
        .filter(({ type }) => placeables[type].station)
        .map((thing) => ({ station: placeables[thing.type].station, ...this.middle(thing) }))
    );
    listen(this.scene, 'item:place', ({ id: item }) => this.place(item));
    listen(this.scene, 'interact:placed', (thing) => this.open(thing));
    listen(this.scene, 'placed:pack', (thing) => this.pack(thing));
  }

  middle({ type, x, y }) {
    return { x: x * 16 + placeables[type].tiles * 8, y: y * 16 + 8 };
  }

  targetFor(thing) {
    const { tiles, label } = placeables[thing.type];
    return {
      x: thing.x * 16, y: thing.y * 16, width: tiles * 16, height: 16,
      label, event: 'interact:placed', data: thing
    };
  }

  open(thing) {
    const { panel, station } = placeables[thing.type];
    EventBus.emit('menu:open', { panel, data: { thing, tab: station } });
  }

  show(thing) {
    const { frame, tiles } = placeables[thing.type];
    const sprite = this.scene.add.image(thing.x * 16, thing.y * 16 + 16, 'props', frame).setOrigin(0, 1);
    this.sprites.set(thing, sprite.setDepth(DEPTH.objects));
    for (let i = 0; i < tiles; i++) {
      // An invisible solid tile, so walking, arrows and enemies all respect it.
      const tile = this.layers.solid.putTileAt(this.blockedTile, thing.x + i, thing.y);
      tile.properties = { solid: true };
      tile.setCollision(true);
    }
  }

  isFree(x, y) {
    const { ground, solid } = this.layers;
    const middle = { x: x * 16 + 8, y: y * 16 + 8 };
    const near = (thing, gap) => Math.hypot(thing.x - middle.x, thing.y - middle.y) < gap;
    const { left, right, top, bottom } = this.player.body;
    const onPlayer = tileOf(left) <= x && tileOf(right - 0.01) >= x && tileOf(top) <= y && tileOf(bottom - 0.01) >= y;
    return (
      Boolean(ground.getTileAt(x, y)) && !solid.getTileAt(x, y) && !onPlayer &&
      !this.memory.campfires.some((fire) => near(fire, 8)) &&
      !this.state.world.graves.some((grave) => grave.zone === this.zoneId && near(grave, 16)) &&
      ![...this.context.enemies].some((enemy) => enemy.alive && near(enemy, 20))
    );
  }

  place(type) {
    const { tiles, slots, respawn } = placeables[type];
    const { center } = this.player.body;
    const [dx, dy] = AHEAD[this.player.facing];
    const x = tileOf(center.x) + dx - (dx < 0 ? tiles - 1 : 0);
    // Right after turning, the tile ahead can still touch the player. Then use the next one.
    const spot = [1, 2]
      .map((step) => ({ x: x + dx * (step - 1), y: tileOf(center.y) + dy * step }))
      .find((at) => Array.from({ length: tiles }).every((_, i) => this.isFree(at.x + i, at.y)));
    if (!spot) {
      notice(`There is no room for the ${items[type].name.toLowerCase()} here`, 'warn');
      return;
    }
    if (!takeItem(type, 1)) return;
    const thing = { type, ...spot };
    if (slots) thing.items = new Array(slots).fill(null);
    this.placed.push(thing);
    this.show(thing);
    playSound('place');
    if (respawn) {
      this.setRespawn();
      notice('You will wake here if you fall', 'good');
    }
  }

  setRespawn() {
    this.state.world.respawn = { zone: this.zoneId, x: Math.round(this.player.x), y: Math.round(this.player.y) };
  }

  pack(thing) {
    if (thing.items?.some(Boolean)) {
      notice('Empty the chest first', 'warn');
      return;
    }
    if (giveItem(thing.type, 1) > 0) return;
    this.placed.splice(this.placed.indexOf(thing), 1);
    this.sprites.get(thing).destroy();
    this.sprites.delete(thing);
    for (let i = 0; i < placeables[thing.type].tiles; i++) this.layers.solid.removeTileAt(thing.x + i, thing.y);
    playSound('place');

    const { world } = this.state;
    const middle = this.middle(thing);
    const wasHome = placeables[thing.type].respawn && world.respawn?.zone === this.zoneId &&
      Math.hypot(world.respawn.x - middle.x, world.respawn.y - middle.y) < 48;
    if (wasHome) {
      world.respawn = null;
      notice('You have no place to wake now', 'warn');
    }
  }

  /** Something may have been built where the player is about to appear. */
  freePlayer() {
    const { solid } = this.layers;
    const { x, y } = this.player;
    // The body is 10x6 pixels and ends at the player's feet.
    const blocked = (px, py) =>
      [[-5, -6], [5, -6], [-5, -1], [5, -1]].some(([dx, dy]) => solid.getTileAtWorldXY(px + dx, py + dy)?.collides);
    if (!blocked(x, y)) return;
    for (let radius = 8; radius < 160; radius += 8) {
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 8) {
        const px = x + Math.cos(angle) * radius;
        const py = y + Math.sin(angle) * radius;
        if (blocked(px, py) || !this.layers.ground.getTileAtWorldXY(px, py)) continue;
        this.player.body.reset(px, py);
        return;
      }
    }
  }
}
