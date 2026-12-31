import balance from '../data/balance.json';
import items from '../data/items.json';
import zones from '../data/zones.json';
import { DEPTH } from '../config.js';
import { EventBus, listen } from '../core/EventBus.js';
import { AUTO } from '../core/saves.js';
import { saveTo } from '../core/flow.js';
import { playerStats } from '../core/playerStats.js';
import { playSound } from '../core/sfx.js';
import { giveItem, notice, session } from '../core/session.js';
import { applyDeath } from './deathRules.js';

/** Handles dying, and the graves that hold what was lost. */
export class DeathSystem {
  constructor(context) {
    Object.assign(this, context);
    this.sprites = new Map();
    this.graves().forEach((grave) => {
      const sprite = this.scene.add.image(grave.x, grave.y, 'grave').setOrigin(0.5, 1);
      this.sprites.set(grave, sprite.setDepth(DEPTH.objects));
    });
    this.providers.push(() =>
      this.graves().map((grave) => ({
        x: grave.x - 8, y: grave.y - 14, width: 16, height: 14,
        label: 'Recover your things', event: 'interact:grave', data: grave
      }))
    );
    listen(this.scene, 'interact:grave', (grave) => this.recover(grave));
    listen(this.scene, 'player:died', () => this.die());
  }

  graves() {
    return this.state.world.graves.filter((grave) => grave.zone === this.zoneId);
  }

  die() {
    if (session.dead) return;
    session.dead = true;
    this.player.die();
    playSound('die');
    const { outside } = zones.zones[this.zoneId];
    const result = applyDeath(this.state, items, playerStats().max, balance.death, outside);
    saveTo(AUTO);
    this.scene.time.delayedCall(1500, () => EventBus.emit('menu:open', { panel: 'death', data: { ...result, lair: Boolean(outside) } }));
  }

  recover(grave) {
    grave.items = grave.items
      .map(({ id, qty }) => ({ id, qty: giveItem(id, qty) }))
      .filter(({ qty }) => qty > 0);
    if (grave.items.length > 0) return;
    const { graves } = this.state.world;
    graves.splice(graves.indexOf(grave), 1);
    this.sprites.get(grave).destroy();
    this.sprites.delete(grave);
    notice('You remember a little more', 'good');
  }
}
