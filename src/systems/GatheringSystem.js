import balance from '../data/balance.json';
import items from '../data/items.json';
import nodes from '../data/nodes.json';
import { EventBus, listen } from '../core/EventBus.js';
import { giveItem, noticeOnce, session, swapItem } from '../core/session.js';
import { playerStats } from '../core/playerStats.js';
import { playSound } from '../core/sfx.js';
import { zoneMemory } from '../core/state.js';
import { countItem, rollYields } from './inventoryRules.js';
import { restore, spendStamina } from './vitals.js';

const NODE_LAYERS = ['solid', 'detail'];

/**
 * Resource nodes are map tiles with a "node" property that names an entry in nodes.json.
 * A used-up node swaps its tile and remembers when to grow back.
 */
export class GatheringSystem {
  constructor(context) {
    Object.assign(this, context);
    this.memory = zoneMemory(this.state, this.zoneId).nodes;
    this.width = this.map.width;
    this.hits = { key: null, count: 0 };
    this.originals = new Map();
    this.nextCheck = 0;

    this.tileset = this.map.tilesets[0];
    this.tileByName = {};
    for (const [id, properties] of Object.entries(this.tileset.tileProperties)) {
      if (properties.name) this.tileByName[properties.name] = Number(id) + this.tileset.firstgid;
    }

    for (const key of Object.keys(this.memory)) {
      const tile = this.nodeAt(Number(key) % this.width, Math.floor(Number(key) / this.width));
      if (tile) this.deplete(tile);
      else delete this.memory[key]; // the map was edited since this save
    }

    this.providers.push((center) => this.targetsNear(center));
    listen(this.scene, 'interact:node', (target) => this.swing(target));
  }

  nodeAt(x, y) {
    for (const name of NODE_LAYERS) {
      const tile = this.layers[name].getTileAt(x, y);
      if (nodes[tile?.properties?.node]) return tile;
    }
    return null;
  }

  targetsNear(center) {
    const tileX = Math.floor(center.x / 16);
    const tileY = Math.floor(center.y / 16);
    const targets = [];
    for (let y = tileY - 1; y <= tileY + 1; y++) {
      for (let x = tileX - 1; x <= tileX + 1; x++) {
        const tile = this.nodeAt(x, y);
        if (!tile) continue;
        targets.push({
          x: x * 16, y: y * 16, width: 16, height: 16, hold: true,
          label: this.labelOf(nodes[tile.properties.node]), event: 'interact:node', data: { x, y }
        });
      }
    }
    return targets;
  }

  canFill({ fill }) {
    return Boolean(fill) && countItem(this.state.inventory, fill.from) > 0;
  }

  labelOf(node) {
    if (this.lacksTool(node)) return `${node.label} (needs ${items[node.tool].name})`;
    return this.canFill(node) ? node.fill.label : node.label;
  }

  lacksTool({ tool }) {
    return Boolean(tool) && countItem(this.state.inventory, tool) === 0;
  }

  swing({ x, y }) {
    const tile = this.nodeAt(x, y);
    const node = nodes[tile.properties.node];
    const { stats } = this.state.player;
    if (this.lacksTool(node)) {
      noticeOnce(`You need a ${items[node.tool].name}`);
      return;
    }
    if (node.restore && !this.canFill(node) && !restore({ ...stats }, node.restore, playerStats().max)) {
      noticeOnce('You are not thirsty');
      return;
    }
    if (!spendStamina(stats, node.stamina, balance.survival)) {
      noticeOnce('Too tired. Rest a moment.');
      return;
    }
    this.player.face(x * 16 + 8, y * 16 + 8);
    this.player.act('gather', balance.gathering.swingMs, () => this.hit(x, y));
    this.player.action.tool = node.tool; // shown in the hand
  }

  hit(x, y) {
    if (session.dead) return;
    const key = y * this.width + x;
    const tile = this.nodeAt(x, y);
    if (!tile) return;
    const type = tile.properties.node;
    const node = nodes[type];

    if (this.hits.key !== key) this.hits = { key, count: 0 };
    this.hits.count += 1;
    playSound(type === 'water' || type === 'well' ? 'drink' : 'chop');
    EventBus.emit('fx:hit', { x: x * 16 + 8, y: y * 16 + 8 });
    if (this.hits.count < node.hits) return;

    this.hits = { key: null, count: 0 };
    if (this.canFill(node)) {
      swapItem(node.fill.from, node.fill.to);
      return;
    }
    if (node.restore) restore(this.state.player.stats, node.restore, playerStats().max);
    if (node.risk) EventBus.emit('effect:add', node.risk);
    // Skills add to the main yield, which is listed first.
    const extra = node.bonus ? playerStats()[node.bonus] : 0;
    rollYields(node.yields).forEach(({ id, qty }) => giveItem(id, qty + (id === node.yields[0].id ? extra : 0)));
    if (!node.endless) {
      this.memory[key] = Math.round(this.state.world.minutes + node.respawnHours * 60);
      this.deplete(tile);
    }
    EventBus.emit('resource:gathered', { type });
  }

  deplete(tile) {
    const { x, y } = tile;
    const node = nodes[tile.properties.node];
    const layer = tile.layer.name;
    const saved = [{ layer, x, y, index: tile.index }];
    if (node.canopy) {
      for (let j = y - 2; j < y; j++) {
        for (let i = x - 1; i <= x + 1; i++) {
          const leaf = this.layers.above.getTileAt(i, j);
          if (!leaf?.properties.canopy) continue;
          saved.push({ layer: 'above', x: i, y: j, index: leaf.index });
          this.setTile('above', i, j, null);
        }
      }
    }
    this.originals.set(y * this.width + x, saved);
    this.setTile(layer, x, y, node.depleted ? this.tileByName[node.depleted] : null);
  }

  setTile(layerName, x, y, index) {
    const layer = this.layers[layerName];
    if (index === null) {
      layer.removeTileAt(x, y);
      return;
    }
    const tile = layer.putTileAt(index, x, y);
    // Phaser swaps only the picture. The new tile's properties and collision are up to us.
    tile.properties = this.tileset.tileProperties[index - this.tileset.firstgid] ?? {};
    tile.setCollision(Boolean(tile.properties.solid) && layerName === 'solid');
  }

  update() {
    const { minutes } = this.state.world;
    if (minutes < this.nextCheck) return;
    this.nextCheck = minutes + 10;
    for (const [key, regrowAt] of Object.entries(this.memory)) {
      if (minutes < regrowAt) continue;
      const saved = this.originals.get(Number(key));
      const [{ x, y }] = saved;
      // Never grow back on top of the player.
      const { center } = this.player.body;
      if (Math.hypot(center.x - x * 16 - 8, center.y - y * 16 - 8) < 40) continue;
      for (const tile of saved) this.setTile(tile.layer, tile.x, tile.y, tile.index);
      this.originals.delete(Number(key));
      delete this.memory[key];
    }
  }
}
