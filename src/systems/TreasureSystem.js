import items from '../data/items.json';
import treasures from '../data/treasures.json';
import { EventBus, listen } from '../core/EventBus.js';
import { objectsOf } from '../core/mapObjects.js';
import { giveItem, notice, takeItem } from '../core/session.js';
import { playSound } from '../core/sfx.js';
import { zoneMemory } from '../core/state.js';
import { countItem, fits } from './inventoryRules.js';
import { digResult, isDug, spotsOf, wantedSpot } from './treasureRules.js';

const { hunts } = treasures;
const SPOTS = spotsOf(hunts);
const MISSES = {
  close: 'The soil is loose here. You are very close.',
  near: 'Nothing but roots. It must be somewhere near.',
  nothing: 'Nothing but roots.'
};

/** Digging for treasure, and the ways down that it uncovers. Spots are map points of type "dig", named in treasures.json. */
export class TreasureSystem {
  constructor(context) {
    Object.assign(this, context);
    this.opened = zoneMemory(this.state, this.zoneId).opened;
    this.spots = objectsOf(this.map, 'dig').map(({ name, x, y }) => ({ ...SPOTS.find(({ id }) => id === name), x, y }));
    this.spots.filter((spot) => isDug(this.state, spot)).forEach((spot) => this.show(spot));
    this.providers.push((center) => this.targets(center));
    listen(this.scene, 'interact:dig', (spot) => this.dig(spot));
    listen(this.scene, 'interact:descend', ({ leadsTo }) => {
      playSound('creak');
      EventBus.emit('travel:go', { to: leadsTo, at: 'entrance' });
    });
    listen(this.scene, 'cache:opened', ({ name }) => this.finish(name));
  }

  show({ x, y, leadsTo }) {
    const [tileset] = this.map.tilesets;
    const wanted = leadsTo ? 'hatch' : 'dugHole';
    const [id] = Object.entries(tileset.tileProperties).find(([, { name }]) => name === wanted);
    this.layers.detail.putTileAt(Number(id) + tileset.firstgid, Math.floor(x / 16), Math.floor(y / 16));
  }

  targets({ x, y }) {
    const ways = this.spots.filter((spot) => spot.leadsTo && isDug(this.state, spot)).map((spot) => ({
      x: spot.x - 8, y: spot.y - 8, width: 16, height: 16, label: 'Climb down', event: 'interact:descend', data: spot
    }));
    const spot = this.spots.find((one) => wantedSpot(hunts, this.state, one.hunt)?.id === one.id && Math.hypot(one.x - x, one.y - y) <= treasures.near);
    if (!spot) return ways;
    // Trees and water within reach go first, but not close to the X: there, E has to dig.
    const rank = Math.hypot(spot.x - x, spot.y - y) <= treasures.veryClose ? 'first' : 'last';
    return [...ways, { x, y, width: 0, height: 0, label: 'Dig', event: 'interact:dig', data: spot, hidden: true, rank }];
  }

  dig(spot) {
    if (this.player.busy) return;
    playSound('chop');
    this.player.act('gather', treasures.digMs, () => this.uncover(spot));
  }

  uncover(spot) {
    const { center } = this.player.body;
    const result = digResult(Math.hypot(spot.x - center.x, spot.y - center.y), treasures);
    if (result !== 'found') {
      notice(MISSES[result]);
      return;
    }
    const { loot = [], found } = spot;
    if (!fits(this.state.inventory, loot, items)) {
      notice('Something is here. Make some room in your bag first.', 'warn');
      return;
    }
    this.opened.push(spot.id);
    this.show(spot);
    playSound('levelup');
    notice(found, 'good');
    for (const { id, qty } of loot) giveItem(id, qty);
    EventBus.emit('quest:updated');
  }

  /** With the treasure found, the map is of no more use. */
  finish(cache) {
    const hunt = Object.values(hunts).find(({ prize }) => prize === cache);
    if (!hunt) return;
    if (countItem(this.state.inventory, hunt.item) > 0) takeItem(hunt.item, 1);
    const { quickSlots } = this.state;
    if (quickSlots.includes(hunt.item)) quickSlots[quickSlots.indexOf(hunt.item)] = null;
  }
}
