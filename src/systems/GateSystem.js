import caches from '../data/caches.json';
import gates from '../data/gates.json';
import items from '../data/items.json';
import treasures from '../data/treasures.json';
import { DEPTH } from '../config.js';
import { EventBus, listen } from '../core/EventBus.js';
import { objectsOf } from '../core/mapObjects.js';
import { giveItem, notice, takeItem } from '../core/session.js';
import { playSound } from '../core/sfx.js';
import { zoneMemory } from '../core/state.js';
import { isBeaten } from './bossRules.js';
import { canCraft, countItem, fits } from './inventoryRules.js';
import { withoutRepeats } from './treasureRules.js';

const CLOSED = 1; // frames in props.png
const OPENED = 3;

/**
 * Things in the world that open once and stay open: gates (gates.json) and found chests (caches.json).
 * In gates.json `keep` means the item is only shown, `boss` names a boss that must have been beaten and
 * `quest` a quest that must have been accepted. Gates with `lamps` or `room` are opened by DungeonSystem.
 */
export class GateSystem {
  constructor(context) {
    Object.assign(this, context);
    this.opened = zoneMemory(this.state, this.zoneId).opened;
    this.gates = objectsOf(this.map, 'gate');
    this.gates.filter(({ name }) => this.opened.includes(name)).forEach((gate) => this.clear(gate));

    this.caches = objectsOf(this.map, 'cache').map(({ name, x, y }) => {
      const left = Math.floor(x / 16) * 16;
      const bottom = Math.floor(y / 16) * 16 + 16;
      const frame = this.opened.includes(name) ? OPENED : CLOSED;
      const sprite = this.scene.add.image(left, bottom, 'props', frame).setOrigin(0, 1).setDepth(DEPTH.objects);
      return { name, x: left, y: bottom - 16, sprite };
    });

    this.providers.push(() => this.targets());
    listen(this.scene, 'interact:gate', (gate) => this.open(gate));
    listen(this.scene, 'gate:open', ({ name }) => this.unlock(this.gates.find((gate) => gate.name === name)));
    listen(this.scene, 'interact:cache', (cache) => this.loot(cache));
  }

  targets() {
    const closed = ({ name }) => !this.opened.includes(name);
    return [
      ...this.gates.filter(closed).map((gate) => ({
        x: gate.x, y: gate.y, width: gate.width, height: gate.height,
        label: this.labelOf(gates[gate.name]), event: 'interact:gate', data: gate
      })),
      ...this.caches.filter(closed).map((cache) => ({
        x: cache.x, y: cache.y, width: 16, height: 16, label: 'Open chest', event: 'interact:cache', data: cache
      }))
    ];
  }

  labelOf({ label, needs }) {
    if (Object.keys(needs).length === 0) return label;
    const { inventory } = this.state;
    const parts = Object.entries(needs).map(([id, qty]) => `${items[id].name} ${countItem(inventory, id)}/${qty}`);
    return `${label} (${parts.join(', ')})`;
  }

  open(gate) {
    const { needs, missing, keep, boss, quest, lamps, room } = gates[gate.name];
    if (lamps || room || (boss && !isBeaten(this.state, boss)) || (quest && !this.state.quests[quest]) || !canCraft(this.state.inventory, { needs })) {
      notice(missing, 'warn');
      return;
    }
    if (!keep) for (const [id, qty] of Object.entries(needs)) takeItem(id, qty);
    this.unlock(gate);
  }

  unlock(gate) {
    this.opened.push(gate.name);
    this.clear(gate);
    playSound('craft');
    notice(gates[gate.name].done, 'good');
  }

  /** Make the way passable. Some gates leave a floor behind, such as a bridge. */
  clear(gate) {
    const [tileset] = this.map.tilesets;
    const { floor } = gates[gate.name];
    const tile = floor && Object.entries(tileset.tileProperties).find(([, { name }]) => name === floor);
    for (let y = gate.y / 16; y < (gate.y + gate.height) / 16; y++) {
      for (let x = gate.x / 16; x < (gate.x + gate.width) / 16; x++) {
        this.layers.solid.removeTileAt(x, y);
        if (tile) this.layers.ground.putTileAt(Number(tile[0]) + tileset.firstgid, x, y);
      }
    }
  }

  loot(cache) {
    const contents = withoutRepeats(caches[cache.name], this.state, treasures.instead);
    if (!fits(this.state.inventory, contents, items)) {
      notice('Make some room in your bag first', 'warn');
      return;
    }
    this.opened.push(cache.name);
    cache.sprite.setFrame(OPENED);
    playSound('place');
    for (const { id, qty } of contents) giveItem(id, qty);
    EventBus.emit('cache:opened', { name: cache.name });
  }
}
