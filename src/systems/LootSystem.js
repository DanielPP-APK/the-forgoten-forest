import balance from '../data/balance.json';
import items from '../data/items.json';
import loot from '../data/loot.json';
import treasures from '../data/treasures.json';
import { DEPTH } from '../config.js';
import { listen } from '../core/EventBus.js';
import { Pool } from '../core/Pool.js';
import { playSound } from '../core/sfx.js';
import { giveItem, session } from '../core/session.js';
import { addIcon } from '../ui/theme.js';
import { rollYields } from './inventoryRules.js';
import { withoutRepeats } from './treasureRules.js';

/** Drops loot on the ground and picks it up when the player walks over it. */
export class LootSystem {
  constructor({ scene, state, player }) {
    this.player = player;
    this.pool = new Pool(() => addIcon(scene, 0, 0).setDepth(DEPTH.objects + 1));
    listen(scene, 'enemy:died', ({ enemy: { def }, x, y }) => {
      const drops = Array.from({ length: def.lootRolls ?? 1 }, () => rollYields(loot[def.loot])).flat();
      const all = withoutRepeats([...drops, ...rollYields(def.extraLoot ?? [])], state, treasures.instead);
      for (const { id, qty } of all) this.drop(id, qty, x, y, def.boss ? Infinity : balance.loot.lifeSeconds);
    });
    listen(scene, 'loot:collect', () => {
      for (const { drop } of this.pool.active) if (drop.qty > 0) this.collect(drop);
    });
  }

  /** Put it in the bag, or as much as fits. */
  collect(drop) {
    const left = giveItem(drop.id, drop.qty);
    if (left < drop.qty) playSound('pickup');
    drop.qty = left;
    drop.wait = 3; // with a full bag, don't complain every frame
  }

  /** `lasts` is how many seconds it stays. What a boss leaves behind doesn't fade. */
  drop(id, qty, x, y, lasts = balance.loot.lifeSeconds) {
    const sprite = this.pool.take();
    sprite.setFrame(items[id].icon).setVisible(true).setAlpha(1);
    sprite.drop = {
      id, qty, x: x + (Math.random() - 0.5) * 18, y: y - 4 + (Math.random() - 0.5) * 10,
      age: 0, wait: 0.5, lasts
    };
  }

  update(seconds) {
    for (const sprite of [...this.pool.active]) {
      const { drop } = sprite;
      drop.age += seconds;
      drop.wait -= seconds;
      sprite.setPosition(drop.x, drop.y + Math.round(Math.sin(drop.age * 4)));
      const near = Math.hypot(this.player.x - drop.x, this.player.y - drop.y) < balance.loot.pickupRadius;
      if (near && drop.wait <= 0 && !session.dead) this.collect(drop);
      if (drop.qty > 0 && drop.age < drop.lasts) continue;
      sprite.setVisible(false);
      this.pool.release(sprite);
    }
  }
}
